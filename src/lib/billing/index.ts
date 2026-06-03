import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { BillingProvider } from "./provider";
import { MockBillingProvider } from "./mockProvider";
import { StripeBillingProvider } from "./stripeProvider";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type { BillingProvider } from "./provider";
export type {
  PlanId,
  PlanDefinition,
  FeatureKey,
  BillingState,
  SubscriptionStatus,
  CheckoutResult,
} from "./types";
export { PLANS, PLAN_BY_ID, planRank, hasFeature } from "./plans";

/**
 * Factory — returns the active billing provider.
 * Always uses the service-role admin client for billing writes, because the
 * `subscriptions` table has no user-facing UPDATE policy (RLS blocks self-upgrade).
 * The `_userScopedSupabase` arg is kept for API symmetry but not used for writes.
 */
export function getBillingProvider(
  _userScopedSupabase: SupabaseClient<Database>,
): BillingProvider {
  const mode = process.env.BILLING_PROVIDER ?? "mock";
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (mode === "stripe" && stripeKey) {
    return new StripeBillingProvider(supabaseAdmin, stripeKey);
  }
  return new MockBillingProvider(supabaseAdmin);
}
