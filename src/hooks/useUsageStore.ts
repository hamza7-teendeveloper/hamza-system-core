import { create } from "zustand";
import { fetchTodayUsage, fetchSubscription } from "@/lib/cloudSync";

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

export const useUsageStore = create<State & Actions>((set) => ({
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

  // Optimistic UI bump only — actual logging happens server-side inside the
  // `consume_quota` SECURITY DEFINER RPC. Client never writes to usage_logs.
  consume: () => {
    set((s) => ({ used: Math.min(s.limit, s.used + 1) }));
  },
}));

export const remainingMessages = (used: number, limit: number) =>
  Math.max(0, limit - used);
