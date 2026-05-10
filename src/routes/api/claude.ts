import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const MAX_TOKENS = 1024;
const MAX_HISTORY = 20;
const MAX_CONTENT = 8000;
const ANTHROPIC_MODEL = "claude-sonnet-4-5-20250929";

// Simple in-memory rate limit (per worker instance): 20 req / 60s per user
const rl = new Map<string, number[]>();
function rateLimited(userId: string) {
  const now = Date.now();
  const arr = (rl.get(userId) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  rl.set(userId, arr);
  return arr.length > 20;
}

type Msg = { role: "user" | "assistant"; content: string };

export const Route = createFileRoute("/api/claude")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const SUPABASE_URL = process.env.SUPABASE_URL!;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY!;
        const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

        if (!ANTHROPIC_API_KEY) {
          return json({ error: "Server missing ANTHROPIC_API_KEY" }, 500);
        }

        const auth = request.headers.get("authorization");
        if (!auth?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
        const token = auth.slice(7);

        const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        });

        const claims = await supabase.auth.getClaims(token);
        const userId = claims.data?.claims?.sub;
        if (!userId) return json({ error: "Unauthorized" }, 401);

        if (rateLimited(userId)) return json({ error: "Too many requests" }, 429);

        let body: { messages?: Msg[]; system?: string; chatId?: string };
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }

        const messages = (body.messages ?? [])
          .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .slice(-MAX_HISTORY)
          .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CONTENT) }));

        if (!messages.length) return json({ error: "No messages" }, 400);

        // Enforce daily quota server-side
        const [{ data: sub }, { data: usage }] = await Promise.all([
          supabase.from("subscriptions").select("daily_limit").eq("user_id", userId).maybeSingle(),
          supabase.rpc("get_today_usage", { _user_id: userId }),
        ]);
        const limit = sub?.daily_limit ?? 50;
        const used = (usage as unknown as number) ?? 0;
        if (used >= limit) {
          return json({ error: "Daily limit reached", code: "quota" }, 429);
        }

        // Log usage immediately
        await supabase.from("usage_logs").insert({
          user_id: userId,
          chat_id: body.chatId ?? null,
          model: ANTHROPIC_MODEL,
          assistant_type: "general",
          message_count: 1,
        });

        let upstream: Response;
        try {
          upstream = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-api-key": ANTHROPIC_API_KEY,
              "anthropic-version": "2023-06-01",
            },
            body: JSON.stringify({
              model: ANTHROPIC_MODEL,
              max_tokens: MAX_TOKENS,
              stream: true,
              system: body.system?.slice(0, 2000),
              messages,
            }),
            signal: AbortSignal.timeout(45_000),
          });
        } catch (e) {
          return json({ error: "Upstream timeout" }, 504);
        }

        if (!upstream.ok || !upstream.body) {
          const text = await upstream.text().catch(() => "");
          return json({ error: `Anthropic ${upstream.status}`, detail: text.slice(0, 500) }, upstream.status);
        }

        // Parse SSE → emit plain text deltas as a stream
        const stream = new ReadableStream({
          async start(controller) {
            const reader = upstream.body!.getReader();
            const decoder = new TextDecoder();
            const encoder = new TextEncoder();
            let buffer = "";
            try {
              while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";
                for (const line of lines) {
                  if (!line.startsWith("data:")) continue;
                  const data = line.slice(5).trim();
                  if (!data || data === "[DONE]") continue;
                  try {
                    const evt = JSON.parse(data);
                    if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
                      controller.enqueue(encoder.encode(evt.delta.text));
                    }
                  } catch {
                    /* ignore parse errors */
                  }
                }
              }
            } catch (err) {
              controller.error(err);
              return;
            }
            controller.close();
          },
        });

        return new Response(stream, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "no-store",
            "x-accel-buffering": "no",
          },
        });
      },
    },
  },
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}
