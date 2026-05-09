import { create } from "zustand";
import { fetchTodayUsage, fetchSubscription, logUsage } from "@/lib/cloudSync";

const DEFAULT_LIMIT = 50;

type State = {
  used: number;
  limit: number;
  plan: string;
  loaded: boolean;
};

type Actions = {
  loadForUser: (userId: string) => Promise<void>;
  resetForGuest: () => void;
  consume: (userId: string | null, chatId: string | null, model: string, assistantType: string) => void;
};

export const useUsageStore = create<State & Actions>((set, get) => ({
  used: 0,
  limit: DEFAULT_LIMIT,
  plan: "free",
  loaded: false,

  loadForUser: async (userId) => {
    const [count, sub] = await Promise.all([
      fetchTodayUsage(userId),
      fetchSubscription(userId),
    ]);
    set({
      used: count,
      limit: sub?.daily_limit ?? DEFAULT_LIMIT,
      plan: sub?.plan ?? "free",
      loaded: true,
    });
  },

  resetForGuest: () => set({ used: 0, limit: DEFAULT_LIMIT, plan: "free", loaded: false }),

  consume: (userId, chatId, model, assistantType) => {
    set((s) => ({ used: Math.min(s.limit, s.used + 1) }));
    if (userId) void logUsage(userId, chatId, model, assistantType);
  },
}));

export const remainingMessages = (used: number, limit: number) =>
  Math.max(0, limit - used);
