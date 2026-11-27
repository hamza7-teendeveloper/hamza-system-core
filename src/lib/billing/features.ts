import type { FeatureKey, PlanId } from "./types";
import { PLAN_BY_ID } from "./plans";

/** Centralized feature gating. Frontend mirror — server enforces too. */
export function planHasFeature(plan: PlanId, feature: FeatureKey): boolean {
  return PLAN_BY_ID[plan]?.features.includes(feature) ?? false;
}

/** Map a provider tier ("free" | "pro" | "enterprise") to the minimum plan that unlocks it. */
const TIER_TO_MIN_PLAN: Record<"free" | "pro" | "enterprise", PlanId> = {
  free: "free",
  pro: "pro",
  enterprise: "premium",
};

const PLAN_RANK: Record<PlanId, number> = {
  free: 0,
  pro: 1,
  premium: 2,
  team: 3,
  business: 4,
  enterprise: 5,
};

export function isProviderLockedForPlan(
  providerTier: "free" | "pro" | "enterprise",
  userPlan: PlanId,
): boolean {
  return PLAN_RANK[userPlan] < PLAN_RANK[TIER_TO_MIN_PLAN[providerTier]];
}
