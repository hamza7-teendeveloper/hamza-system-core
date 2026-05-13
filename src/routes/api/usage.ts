import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/**
 * GET /api/usage
 * Returns the authenticated user's real-time daily usage and plan.
 * Always reads from the server (DB) — never trusts the client.
 *
 * Response: { used, limit, remaining, plan }
 */
export const Route = createFileRoute("/api/usage")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const SUPABASE_URL = process.env.SUPABASE_URL!;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY!;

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

        const { data, error } = await supabase.rpc("get_billing_state");
        if (error) return json({ error: error.message }, 500);
        const row = data as Record<string, unknown>;

        const used = Number(row.used_today ?? 0);
        const limit = Number(row.daily_limit ?? 15);
        const plan = (row.plan as string) ?? "free";

        return json({
          used,
          limit,
          remaining: Math.max(0, limit - used),
          plan,
        });
      },
    },
  },
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
