import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { BillingProvider } from "./provider";
import type { PlanId } from "./types";

/**
 * StripeBillingProvider — placeholder skeleton.
 *
 * NOT WIRED YET. To activate:
 *   1. Add STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET to project secrets.
 *   2. Create Stripe Products/Prices for pro / premium / team.
 *   3. Implement each method below using the `stripe` SDK.
 *   4. Set BILLING_PROVIDER=stripe (env var read by `getBillingProvider`).
 *   5. Mount the webhook route at /api/public/stripe/webhook and call
 *      `verifyWebhook` from the handler.
 *
 * The interface intentionally matches MockBillingProvider so swapping is a
 * one-line config change with no UI/business-logic edits.
 */
export class StripeBillingProvider implements BillingProvider {
  readonly id = "stripe" as const;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(private supabase: SupabaseClient<Database>, private stripeKey: string) {}

  async createCheckout(_args: {
    userId: string; plan: PlanId; successUrl: string; cancelUrl: string;
  }): Promise<never> {
    // TODO: stripe.checkout.sessions.create({ mode: 'subscription', ... })
    throw new Error("[stripe] not implemented yet — using mock provider");
  }

  async cancelSubscription(_args: { userId: string; immediate?: boolean }): Promise<never> {
    // TODO: stripe.subscriptions.update({ cancel_at_period_end: true })
    throw new Error("[stripe] not implemented yet");
  }

  async changePlan(_args: { userId: string; plan: PlanId }): Promise<never> {
    // TODO: stripe.subscriptions.update({ items: [...], proration_behavior })
    throw new Error("[stripe] not implemented yet");
  }

  async syncSubscription(_args: { userId: string }) {
    // TODO: pull customer + subscription from Stripe, write to subscriptions table.
  }

  async verifyWebhook({ rawBody: _rawBody, signature: _signature }: {
    rawBody: string; signature: string | null;
  }) {
    // TODO: stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET)
    return null;
  }
}
