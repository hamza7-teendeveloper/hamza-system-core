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

function migrateV1ToV2(data: {
  version: number;
  chats: V1Chat[];
  activeChatId: string | null;
}): PersistedShape {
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

// --- Export / Import -----------------------------------------------------

export type ChatBackup = {
  app: "hamza-sys";
  kind: "chat-history-backup";
  version: number;
  exportedAt: number;
  chatCount: number;
  activeChatId: string | null;
  chats: Chat[];
};

export function buildBackup(chats: Chat[], activeChatId: string | null): ChatBackup {
  return {
    app: "hamza-sys",
    kind: "chat-history-backup",
    version: SCHEMA_VERSION,
    exportedAt: Date.now(),
    chatCount: chats.length,
    activeChatId,
    chats,
  };
}

export function downloadBackup(backup: ChatBackup) {
  if (typeof window === "undefined") return;
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date(backup.exportedAt).toISOString().replace(/[:.]/g, "-").slice(0, 19);
  a.href = url;
  a.download = `hamza-chats-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export type ImportMode = "merge" | "replace";

export type ImportResult = {
  imported: number;
  skipped: number;
  total: number;
  mode: ImportMode;
};

function isValidChat(v: unknown): v is Chat {
  if (!v || typeof v !== "object") return false;
  const c = v as Partial<Chat>;
  return (
    typeof c.id === "string" &&
    typeof c.title === "string" &&
    typeof c.model === "string" &&
    typeof c.createdAt === "number" &&
    typeof c.updatedAt === "number" &&
    Array.isArray(c.messages)
  );
}

export function parseBackup(raw: string): ChatBackup {
  const data = JSON.parse(raw);
  // Accept either a wrapped backup or a bare array of chats.
  const chats: unknown[] = Array.isArray(data) ? data : data?.chats;
  if (!Array.isArray(chats)) {
    throw new Error("Invalid backup: missing 'chats' array");
  }
  const valid = chats.filter(isValidChat);
  if (valid.length === 0) {
    throw new Error("Invalid backup: no valid chats found");
  }
  // Normalize potential v1 records to v2 shape.
  const normalized = valid.map((c) => ({
    ...c,
    assistantType: c.assistantType ?? "general",
    pinned: Boolean(c.pinned),
    messages: c.messages.map((m) => ({
      ...m,
      timestamp: typeof m.timestamp === "number" ? m.timestamp : c.updatedAt,
    })),
  }));
  return {
    app: "hamza-sys",
    kind: "chat-history-backup",
    version: SCHEMA_VERSION,
    exportedAt: typeof data?.exportedAt === "number" ? data.exportedAt : Date.now(),
    chatCount: normalized.length,
    activeChatId: typeof data?.activeChatId === "string" ? data.activeChatId : null,
    chats: normalized,
  };
}

export function mergeChats(
  existing: Chat[],
  incoming: Chat[],
): { chats: Chat[]; imported: number; skipped: number } {
  const byId = new Map(existing.map((c) => [c.id, c]));
  let imported = 0;
  let skipped = 0;
  for (const c of incoming) {
    const prev = byId.get(c.id);
    if (!prev) {
      byId.set(c.id, c);
      imported++;
    } else if (c.updatedAt > prev.updatedAt) {
      // Newer wins; preserve pinned if either side had it pinned.
      byId.set(c.id, { ...c, pinned: prev.pinned || c.pinned });
      imported++;
    } else {
      skipped++;
    }
  }
  return { chats: [...byId.values()], imported, skipped };
}
