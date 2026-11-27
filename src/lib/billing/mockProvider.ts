import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { BillingProvider } from "./provider";
import type { PlanId } from "./types";
import { PLAN_BY_ID } from "./plans";

/**
 * MockBillingProvider — applies plan changes directly to the `subscriptions` table.
 * No real money moves. Designed so the surface area exactly matches the future Stripe impl.
 */
export class MockBillingProvider implements BillingProvider {
  readonly id = "mock" as const;
  constructor(private supabase: SupabaseClient<Database>) {}

  async createCheckout({
    userId,
    plan,
    successUrl,
  }: {
    userId: string;
    plan: PlanId;
    successUrl: string;
    cancelUrl: string;
  }) {
    const def = PLAN_BY_ID[plan];
    if (!def) throw new Error(`Unknown plan: ${plan}`);
    if (def.contactSales) {
      return { kind: "contact" as const, plan };
    }
    await this.applyPlan(userId, plan);
    // In real Stripe, we'd return the hosted checkout URL. In mock mode we
    // jump straight to the success page so the UI flow is identical.
    const url = new URL(successUrl);
    url.searchParams.set("plan", plan);
    url.searchParams.set("mock", "1");
    return { kind: "redirect" as const, url: url.toString() };
  }

  async cancelSubscription({ userId, immediate }: { userId: string; immediate?: boolean }) {
    const now = new Date().toISOString();
    if (immediate) {
      await this.applyPlan(userId, "free");
      const { error } = await this.supabase
        .from("subscriptions")
        .update({ status: "canceled", cancel_at_period_end: false })
        .eq("user_id", userId);
      if (error) throw error;
    } else {
      const { error } = await this.supabase
        .from("subscriptions")
        .update({ cancel_at_period_end: true })
        .eq("user_id", userId);
      if (error) throw error;
    }
    return { canceledAt: now, immediate: !!immediate };
  }

  async changePlan({ userId, plan }: { userId: string; plan: PlanId }) {
    await this.applyPlan(userId, plan);
    return { plan };
  }

  async syncSubscription() {
    // No-op in mock mode — the DB is the source of truth.
  }

  async verifyWebhook() {
    // Mock provider has no webhooks.
    return null;
  }

  // ── internals ──
  private async applyPlan(userId: string, plan: PlanId) {
    const def = PLAN_BY_ID[plan];
    const renewal = new Date();
    renewal.setMonth(renewal.getMonth() + 1);

    const { error } = await this.supabase
      .from("subscriptions")
      .update({
        plan,
        status: "active",
        daily_limit: def.dailyMessageLimit,
        cancel_at_period_end: false,
        current_period_start: new Date().toISOString(),
        current_period_end: renewal.toISOString(),
        billing_provider: "mock",
        // Fake a stable customer id so the UI can render a "billing account" badge.
        stripe_customer_id: `mock_cus_${userId.slice(0, 8)}`,
      })
      .eq("user_id", userId);
    if (error) throw error;
  }
}
