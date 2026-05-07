import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seedChats } from "@/lib/chatUtils";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  model?: string;
};

export type Chat = {
  id: string;
  title: string;
  model: string;
  assistant?: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
};

type State = {
  chats: Chat[];
  activeChatId: string | null;
  searchQuery: string;
};

type Actions = {
  createChat: (init?: Partial<Pick<Chat, "title" | "model" | "assistant">>) => string;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  pinChat: (id: string) => void;
  setActiveChat: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  appendMessage: (id: string, msg: ChatMessage) => void;
  updateChatModel: (id: string, model: string) => void;
};

const newId = () =>
  (typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `c_${Math.random().toString(36).slice(2)}_${Date.now()}`);

export const useChatHistoryStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      chats: seedChats,
      activeChatId: null,
      searchQuery: "",

      createChat: (init) => {
        const id = newId();
        const now = Date.now();
        const chat: Chat = {
          id,
          title: init?.title ?? "New chat",
          model: init?.model ?? "GPT-5.4",
          assistant: init?.assistant,
          pinned: false,
          createdAt: now,
          updatedAt: now,
          messages: [],
        };
        set((s) => ({ chats: [chat, ...s.chats], activeChatId: id }));
        return id;
      },

      deleteChat: (id) =>
        set((s) => ({
          chats: s.chats.filter((c) => c.id !== id),
          activeChatId: s.activeChatId === id ? null : s.activeChatId,
        })),

      renameChat: (id, title) =>
        set((s) => ({
          chats: s.chats.map((c) =>
            c.id === id ? { ...c, title: title.trim() || c.title, updatedAt: Date.now() } : c,
          ),
        })),

      pinChat: (id) =>
        set((s) => ({
          chats: s.chats.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)),
        })),

      setActiveChat: (id) => set({ activeChatId: id }),

      setSearchQuery: (q) => set({ searchQuery: q }),

      appendMessage: (id, msg) =>
        set((s) => ({
          chats: s.chats.map((c) => {
            if (c.id !== id) return c;
            const messages = [...c.messages, msg];
            // Auto-title from first user message
            const title =
              c.title === "New chat" && msg.role === "user"
                ? msg.content.slice(0, 48) + (msg.content.length > 48 ? "…" : "")
                : c.title;
            return { ...c, messages, title, updatedAt: Date.now() };
          }),
        })),

      updateChatModel: (id, model) =>
        set((s) => ({
          chats: s.chats.map((c) => (c.id === id ? { ...c, model } : c)),
        })),
    }),
    {
      name: "hamza-chat-history",
      partialize: (s) => ({ chats: s.chats, activeChatId: s.activeChatId }),
    },
  ),
);
