import { create } from "zustand";
import {
  loadPersisted,
  savePersisted,
  buildBackup,
  downloadBackup,
  parseBackup,
  mergeChats,
  SCHEMA_VERSION,
  type ImportMode,
  type ImportResult,
} from "@/lib/chatPersistence";
import {
  computeChatMeta,
  renameChatFromContent,
  ASSISTANT_DEFAULT_MODEL,
  type ChatMeta,
} from "@/lib/chatMetaEngine";
import {
  fetchUserChats,
  upsertChat,
  insertMessage,
  deleteChatRow,
} from "@/lib/cloudSync";

export type AssistantType = "code" | "vision" | "docs" | "voice" | "general";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  model?: string;
  assistantType?: AssistantType;
  timestamp: number;
  systemContext?: string;
};

export type Chat = {
  id: string;
  title: string;
  model: string;
  assistant?: string;
  assistantType: AssistantType;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  systemContext?: string;
};

type State = {
  chats: Chat[];
  activeChatId: string | null;
  searchQuery: string;
  scrollPositions: Record<string, number>;
  hydrated: boolean;
  hydrationError: string | null;
  metaCache: Record<string, ChatMeta>;
  cloudUserId: string | null;
  syncing: boolean;
};

type Actions = {
  hydrateFromStorage: () => void;
  syncFromCloud: (userId: string) => Promise<void>;
  clearForLogout: () => void;
  createChat: (init?: Partial<Pick<Chat, "title" | "model" | "assistant" | "assistantType" | "systemContext">>) => string;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  pinChat: (id: string) => void;
  setActiveChat: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  appendMessage: (id: string, msg: Omit<ChatMessage, "timestamp"> & { timestamp?: number }) => void;
  updateMessages: (id: string, messages: ChatMessage[]) => void;
  setActiveModel: (id: string, model: string) => void;
  updateChatModel: (id: string, model: string) => void;
  setScrollPosition: (id: string, top: number) => void;
  computeChatMeta: (id: string) => ChatMeta | null;
  exportChats: () => void;
  importChatsFromText: (text: string, mode?: ImportMode) => ImportResult;
};

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `c_${Math.random().toString(36).slice(2)}_${Date.now()}`;

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleSave(getState: () => State) {
  if (typeof window === "undefined") return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const s = getState();
    savePersisted({
      version: SCHEMA_VERSION,
      activeChatId: s.activeChatId,
      chats: s.chats,
      scrollPositions: s.scrollPositions,
    });
  }, 200);
}

export const useChatHistoryStore = create<State & Actions>((set, get) => {
  const persistAfter = () => scheduleSave(get);
  const cloudUser = () => get().cloudUserId;

  return {
    chats: [],
    activeChatId: null,
    searchQuery: "",
    scrollPositions: {},
    hydrated: false,
    hydrationError: null,
    metaCache: {},
    cloudUserId: null,
    syncing: false,

    hydrateFromStorage: () => {
      try {
        const data = loadPersisted();
        set({
          chats: data.chats,
          activeChatId: data.activeChatId,
          scrollPositions: data.scrollPositions ?? {},
          hydrated: true,
          hydrationError: null,
          metaCache: {},
        });
      } catch (err) {
        set({ hydrated: true, hydrationError: err instanceof Error ? err.message : String(err) });
      }
    },

    syncFromCloud: async (userId) => {
      set({ syncing: true, cloudUserId: userId });
      try {
        const cloudChats = await fetchUserChats(userId);
        set({
          chats: cloudChats,
          activeChatId: cloudChats[0]?.id ?? null,
          metaCache: {},
          hydrated: true,
          syncing: false,
        });
        persistAfter();
      } catch (err) {
        console.warn("[chatStore] cloud sync failed", err);
        set({ syncing: false, hydrationError: err instanceof Error ? err.message : String(err) });
      }
    },

    clearForLogout: () => {
      set({
        chats: [],
        activeChatId: null,
        cloudUserId: null,
        metaCache: {},
        scrollPositions: {},
      });
    },

    createChat: (init) => {
      const id = newId();
      const now = Date.now();
      const assistantType: AssistantType = init?.assistantType ?? "general";
      const chat: Chat = {
        id,
        title: init?.title ?? "New chat",
        model: init?.model ?? ASSISTANT_DEFAULT_MODEL[assistantType],
        assistant: init?.assistant,
        assistantType,
        pinned: false,
        createdAt: now,
        updatedAt: now,
        messages: [],
        systemContext: init?.systemContext,
      };
      set((s) => ({ chats: [chat, ...s.chats], activeChatId: id }));
      persistAfter();
      const uid = cloudUser();
      if (uid) void upsertChat(uid, chat);
      return id;
    },

    deleteChat: (id) => {
      set((s) => {
        const { [id]: _omit, ...meta } = s.metaCache;
        const { [id]: _scroll, ...scroll } = s.scrollPositions;
        return {
          chats: s.chats.filter((c) => c.id !== id),
          activeChatId: s.activeChatId === id ? null : s.activeChatId,
          metaCache: meta,
          scrollPositions: scroll,
        };
      });
      persistAfter();
      if (cloudUser()) void deleteChatRow(id);
    },

    renameChat: (id, title) => {
      set((s) => ({
        chats: s.chats.map((c) =>
          c.id === id ? { ...c, title: title.trim() || c.title, updatedAt: Date.now() } : c,
        ),
      }));
      persistAfter();
      const uid = cloudUser();
      const chat = get().chats.find((c) => c.id === id);
      if (uid && chat) void upsertChat(uid, chat);
    },

    pinChat: (id) => {
      set((s) => ({
        chats: s.chats.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)),
      }));
      persistAfter();
      const uid = cloudUser();
      const chat = get().chats.find((c) => c.id === id);
      if (uid && chat) void upsertChat(uid, chat);
    },

    setActiveChat: (id) => {
      set({ activeChatId: id });
      persistAfter();
    },

    setSearchQuery: (q) => set({ searchQuery: q }),

    appendMessage: (id, msg) => {
      const timestamp = msg.timestamp ?? Date.now();
      let updatedChat: Chat | undefined;
      let appendedMsg: ChatMessage | undefined;
      set((s) => {
        const { [id]: _drop, ...meta } = s.metaCache;
        return {
          chats: s.chats.map((c) => {
            if (c.id !== id) return c;
            const message: ChatMessage = {
              ...msg,
              timestamp,
              assistantType: msg.assistantType ?? c.assistantType,
              model: msg.model ?? c.model,
            };
            const messages = [...c.messages, message];
            const title =
              c.title === "New chat" && msg.role === "user"
                ? renameChatFromContent(msg.content)
                : c.title;
            const model = msg.role === "assistant" && msg.model ? msg.model : c.model;
            updatedChat = { ...c, messages, title, model, updatedAt: timestamp };
            appendedMsg = message;
            return updatedChat;
          }),
          metaCache: meta,
        };
      });
      persistAfter();
      const uid = cloudUser();
      if (uid && updatedChat && appendedMsg) {
        void insertMessage(uid, id, appendedMsg);
        void upsertChat(uid, updatedChat);
      }
    },

    updateMessages: (id, messages) => {
      set((s) => {
        const { [id]: _drop, ...meta } = s.metaCache;
        return {
          chats: s.chats.map((c) =>
            c.id === id ? { ...c, messages, updatedAt: Date.now() } : c,
          ),
          metaCache: meta,
        };
      });
      persistAfter();
    },

    setActiveModel: (id, model) => {
      set((s) => ({
        chats: s.chats.map((c) => (c.id === id ? { ...c, model } : c)),
      }));
      persistAfter();
      const uid = cloudUser();
      const chat = get().chats.find((c) => c.id === id);
      if (uid && chat) void upsertChat(uid, chat);
    },

    updateChatModel: (id, model) => get().setActiveModel(id, model),

    setScrollPosition: (id, top) => {
      set((s) => ({ scrollPositions: { ...s.scrollPositions, [id]: top } }));
      persistAfter();
    },

    computeChatMeta: (id) => {
      const { chats, metaCache } = get();
      if (metaCache[id]) return metaCache[id];
      const chat = chats.find((c) => c.id === id);
      if (!chat) return null;
      const meta = computeChatMeta(chat);
      set((s) => ({ metaCache: { ...s.metaCache, [id]: meta } }));
      return meta;
    },

    exportChats: () => {
      const { chats, activeChatId } = get();
      downloadBackup(buildBackup(chats, activeChatId));
    },

    importChatsFromText: (text, mode = "merge") => {
      const backup = parseBackup(text);
      const incoming = backup.chats;
      let result: ImportResult;
      if (mode === "replace") {
        set({
          chats: incoming,
          activeChatId: backup.activeChatId ?? incoming[0]?.id ?? null,
          metaCache: {},
          scrollPositions: {},
        });
        result = { imported: incoming.length, skipped: 0, total: incoming.length, mode };
      } else {
        const { chats, imported, skipped } = mergeChats(get().chats, incoming);
        set({ chats, metaCache: {} });
        result = { imported, skipped, total: incoming.length, mode };
      }
      persistAfter();
      return result;
    },
  };
});

if (typeof window !== "undefined") {
  queueMicrotask(() => {
    const s = useChatHistoryStore.getState();
    if (!s.hydrated) s.hydrateFromStorage();
  });
}
