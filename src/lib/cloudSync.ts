import { supabase } from "@/integrations/supabase/client";
import type { Chat, ChatMessage } from "@/hooks/useChatHistoryStore";

export type DbChatRow = {
  id: string;
  title: string;
  model: string;
  assistant_type: string;
  pinned: boolean;
  system_context: string | null;
  provider_id: string | null;
  created_at: string;
  updated_at: string;
};

export type DbMessageRow = {
  id: string;
  chat_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  model: string | null;
  assistant_type: string | null;
  system_context: string | null;
  created_at: string;
};

const ts = (iso: string) => new Date(iso).getTime();

export async function fetchUserChats(userId: string): Promise<Chat[]> {
  const { data: chatRows, error: chatErr } = await supabase
    .from("chats")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (chatErr) throw chatErr;
  if (!chatRows || chatRows.length === 0) return [];

  const ids = chatRows.map((c) => c.id);
  const { data: msgRows, error: msgErr } = await supabase
    .from("messages")
    .select("*")
    .in("chat_id", ids)
    .order("created_at", { ascending: true });
  if (msgErr) throw msgErr;

  const grouped = new Map<string, ChatMessage[]>();
  for (const m of (msgRows ?? []) as DbMessageRow[]) {
    const list = grouped.get(m.chat_id) ?? [];
    list.push({
      role: m.role === "system" ? "assistant" : m.role,
      content: m.content,
      model: m.model ?? undefined,
      assistantType: (m.assistant_type as Chat["assistantType"]) ?? undefined,
      timestamp: ts(m.created_at),
      systemContext: m.system_context ?? undefined,
    });
    grouped.set(m.chat_id, list);
  }

  return (chatRows as DbChatRow[]).map((c) => ({
    id: c.id,
    title: c.title,
    model: c.model,
    assistantType: (c.assistant_type as Chat["assistantType"]) ?? "general",
    pinned: c.pinned,
    systemContext: c.system_context ?? undefined,
    createdAt: ts(c.created_at),
    updatedAt: ts(c.updated_at),
    messages: grouped.get(c.id) ?? [],
  }));
}

export async function upsertChat(userId: string, chat: Chat) {
  const { error } = await supabase.from("chats").upsert({
    id: chat.id,
    user_id: userId,
    title: chat.title,
    model: chat.model,
    assistant_type: chat.assistantType,
    pinned: chat.pinned,
    system_context: chat.systemContext ?? null,
    provider_id: chat.model,
    updated_at: new Date(chat.updatedAt).toISOString(),
  });
  if (error) console.warn("[cloudSync] upsertChat failed", error);
}

export async function insertMessage(userId: string, chatId: string, msg: ChatMessage) {
  const { error } = await supabase.from("messages").insert({
    chat_id: chatId,
    user_id: userId,
    role: msg.role,
    content: msg.content,
    model: msg.model ?? null,
    assistant_type: msg.assistantType ?? null,
    system_context: msg.systemContext ?? null,
    created_at: new Date(msg.timestamp).toISOString(),
  });
  if (error) console.warn("[cloudSync] insertMessage failed", error);
}

export async function deleteChatRow(chatId: string) {
  const { error } = await supabase.from("chats").delete().eq("id", chatId);
  if (error) console.warn("[cloudSync] deleteChat failed", error);
}

export async function logUsage(
  userId: string,
  chatId: string | null,
  model: string,
  assistantType: string,
) {
  const { error } = await supabase.from("usage_logs").insert({
    user_id: userId,
    chat_id: chatId,
    model,
    assistant_type: assistantType,
    message_count: 1,
  });
  if (error) console.warn("[cloudSync] logUsage failed", error);
}

export async function fetchTodayUsage(userId: string): Promise<number> {
  const { data, error } = await supabase.rpc("get_today_usage", { _user_id: userId });
  if (error) {
    console.warn("[cloudSync] fetchTodayUsage failed", error);
    return 0;
  }
  return data ?? 0;
}

export async function fetchSubscription(userId: string) {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("plan, status, daily_limit")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.warn("[cloudSync] fetchSubscription failed", error);
    return null;
  }
  return data;
}
