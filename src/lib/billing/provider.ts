import type { CheckoutResult, PlanId } from "./types";

/**
 * BillingProvider — abstraction over the payment backend.
 * Both `MockBillingProvider` and the future `StripeBillingProvider` implement this.
 *
 * All methods are server-callable (invoked from `createServerFn` handlers).
 */
export interface BillingProvider {
  readonly id: "mock" | "stripe";

  /** Start a checkout flow for `plan`. Returns a redirect URL or applies it directly (mock). */
  createCheckout(args: {
    userId: string;
    plan: PlanId;
    successUrl: string;
    cancelUrl: string;
  }): Promise<CheckoutResult>;

  /** Cancel at period end (default) or immediately. */
  cancelSubscription(args: {
    userId: string;
    immediate?: boolean;
  }): Promise<{ canceledAt: string; immediate: boolean }>;

  /** Upgrade or downgrade to a new plan. */
  changePlan(args: { userId: string; plan: PlanId }): Promise<{ plan: PlanId }>;

  /** Re-pull subscription state from the upstream provider into our DB. */
  syncSubscription(args: { userId: string }): Promise<void>;

  /** Verify an inbound webhook signature. Returns the parsed event or null. */
  verifyWebhook(args: {
    rawBody: string;
    signature: string | null;
  }): Promise<{ type: string; data: unknown } | null>;
}
