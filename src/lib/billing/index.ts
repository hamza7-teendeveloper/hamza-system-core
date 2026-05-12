import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { BillingProvider } from "./provider";
import { MockBillingProvider } from "./mockProvider";
import { StripeBillingProvider } from "./stripeProvider";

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
 * Switch to Stripe by setting `BILLING_PROVIDER=stripe` and providing `STRIPE_SECRET_KEY`.
 */
export function getBillingProvider(supabase: SupabaseClient<Database>): BillingProvider {
  const mode = process.env.BILLING_PROVIDER ?? "mock";
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (mode === "stripe" && stripeKey) {
    return new StripeBillingProvider(supabase, stripeKey);
  }
  return new MockBillingProvider(supabase);
}
