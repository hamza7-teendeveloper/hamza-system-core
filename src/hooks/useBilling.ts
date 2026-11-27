import { create } from "zustand";
import type { BillingState, FeatureKey, PlanId } from "@/lib/billing";
import { isProviderLockedForPlan } from "@/lib/billing/features";
import { supabase } from "@/integrations/supabase/client";

const DEFAULT: BillingState = {
  plan: "free",
  status: "active",
  dailyLimit: 15,
  usedToday: 0,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  billingProvider: "mock",
  stripeCustomerId: null,
  seats: 1,
  features: [],
};

type Store = {
  state: BillingState;
  loaded: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  reset: () => void;
  /** Optimistic local bump after a successful AI message. */
  noteUsage: () => void;
  setUsage: (used: number) => void;
};

export const useBilling = create<Store>((set, get) => ({
  state: DEFAULT,
  loaded: false,
  loading: false,
  refresh: async () => {
    if (get().loading) return;
    set({ loading: true });
    try {
      const { data, error } = await supabase.rpc("get_billing_state");
      if (error) throw error;
      const row = data as Record<string, unknown>;
      const next: BillingState = {
        plan: (row.plan as PlanId) ?? "free",
        status: (row.status as BillingState["status"]) ?? "active",
        dailyLimit: Number(row.daily_limit ?? 15),
        usedToday: Number(row.used_today ?? 0),
        currentPeriodEnd: (row.current_period_end as string | null) ?? null,
        cancelAtPeriodEnd: !!row.cancel_at_period_end,
        billingProvider: (row.billing_provider as "mock" | "stripe") ?? "mock",
        stripeCustomerId: (row.stripe_customer_id as string | null) ?? null,
        seats: Number(row.seats ?? 1),
        features: (row.features as FeatureKey[]) ?? [],
      };
      set({ state: next, loaded: true });
    } catch (err) {
      console.warn("[useBilling] refresh failed", err);
    } finally {
      set({ loading: false });
    }
  },
  reset: () => set({ state: DEFAULT, loaded: false }),
  noteUsage: () =>
    set((s) => ({
      state: { ...s.state, usedToday: Math.min(s.state.dailyLimit, s.state.usedToday + 1) },
    })),
  setUsage: (used) => set((s) => ({ state: { ...s.state, usedToday: used } })),
}));

// ── Derived selectors ──
export const remaining = (s: BillingState) => Math.max(0, s.dailyLimit - s.usedToday);
export const outOfQuota = (s: BillingState) => s.usedToday >= s.dailyLimit;
export const hasFeatureFlag = (s: BillingState, k: FeatureKey) => s.features.includes(k);
export const isProviderLocked = (providerTier: "free" | "pro" | "enterprise", s: BillingState) =>
  isProviderLockedForPlan(providerTier, s.plan);
