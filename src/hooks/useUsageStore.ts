import { create } from "zustand";

// Mock daily usage tracker. Replace with backend-driven values later.
const DAILY_LIMIT = 50;

type State = {
  used: number;
  limit: number;
  resetAt: number;
};

type Actions = {
  consume: (n?: number) => void;
  reset: () => void;
};

const todayMidnight = () => {
  const d = new Date();
  d.setHours(24, 0, 0, 0);
  return d.getTime();
};

export const useUsageStore = create<State & Actions>((set, get) => ({
  used: 12,
  limit: DAILY_LIMIT,
  resetAt: todayMidnight(),
  consume: (n = 1) => {
    if (Date.now() > get().resetAt) {
      set({ used: n, resetAt: todayMidnight() });
      return;
    }
    set((s) => ({ used: Math.min(s.limit, s.used + n) }));
  },
  reset: () => set({ used: 0, resetAt: todayMidnight() }),
}));

export const remainingMessages = (used: number, limit: number) =>
  Math.max(0, limit - used);
