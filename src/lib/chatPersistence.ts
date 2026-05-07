import type { Chat } from "@/hooks/useChatHistoryStore";
import { seedChats } from "@/lib/chatUtils";

/**
 * Versioned persistence layer for chat history.
 * Bump SCHEMA_VERSION when the Chat shape changes and add a migration step.
 */

export const STORAGE_KEY = "hamza-chat-history";
export const SCHEMA_VERSION = 2;

export type PersistedShape = {
  version: number;
  activeChatId: string | null;
  chats: Chat[];
  scrollPositions?: Record<string, number>;
};

type V1Chat = Omit<Chat, "messages"> & {
  messages: Array<{ role: "user" | "assistant"; content: string; model?: string }>;
};

function migrateV1ToV2(data: { version: number; chats: V1Chat[]; activeChatId: string | null }): PersistedShape {
  return {
    version: 2,
    activeChatId: data.activeChatId,
    chats: data.chats.map((c) => ({
      ...c,
      assistantType: c.assistant ? guessAssistantType(c.assistant) : "general",
      messages: c.messages.map((m) => ({
        ...m,
        timestamp: c.updatedAt,
        model: m.model ?? c.model,
        assistantType: c.assistant ? guessAssistantType(c.assistant) : undefined,
      })),
    })),
    scrollPositions: {},
  };
}

function guessAssistantType(label: string): Chat["assistantType"] {
  const l = label.toLowerCase();
  if (l.includes("code")) return "code";
  if (l.includes("vision") || l.includes("image")) return "vision";
  if (l.includes("doc")) return "docs";
  if (l.includes("voice")) return "voice";
  return "general";
}

export function loadPersisted(): PersistedShape {
  if (typeof window === "undefined") {
    return { version: SCHEMA_VERSION, activeChatId: null, chats: seedChats, scrollPositions: {} };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { version: SCHEMA_VERSION, activeChatId: null, chats: seedChats, scrollPositions: {} };
    }
    const parsed = JSON.parse(raw);
    let data: PersistedShape = parsed;
    if (!parsed.version || parsed.version === 1) {
      data = migrateV1ToV2(parsed);
    }
    if (data.version !== SCHEMA_VERSION) {
      // Forward-compat fallback: keep what we can, reset on unknown future versions.
      data = { version: SCHEMA_VERSION, activeChatId: null, chats: seedChats, scrollPositions: {} };
    }
    if (!data.scrollPositions) data.scrollPositions = {};
    return data;
  } catch (err) {
    console.warn("[chatPersistence] hydration failed, using seed", err);
    return { version: SCHEMA_VERSION, activeChatId: null, chats: seedChats, scrollPositions: {} };
  }
}

export function savePersisted(data: PersistedShape) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: SCHEMA_VERSION }));
  } catch (err) {
    console.warn("[chatPersistence] save failed", err);
  }
}
