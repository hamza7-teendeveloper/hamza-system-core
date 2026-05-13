import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getBillingProvider } from "@/lib/billing";
import type { BillingState, PlanId } from "@/lib/billing";

const PlanSchema = z.enum(["free", "pro", "premium", "team", "business", "enterprise"]);

/** Returns the caller's full billing state (plan, limit, usage, features). */
export const getBillingState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase.rpc("get_billing_state");
    if (error) throw new Error(error.message);
    const row = data as unknown as {
      plan: PlanId;
      status: BillingState["status"];
      daily_limit: number;
      used_today: number;
      current_period_end: string | null;
      cancel_at_period_end: boolean;
      billing_provider: "mock" | "stripe";
      stripe_customer_id: string | null;
      seats: number;
      features: BillingState["features"];
    };
    const state: BillingState = {
      plan: row.plan,
      status: row.status,
      dailyLimit: row.daily_limit,
      usedToday: row.used_today,
      currentPeriodEnd: row.current_period_end,
      cancelAtPeriodEnd: row.cancel_at_period_end ?? false,
      billingProvider: row.billing_provider ?? "mock",
      stripeCustomerId: row.stripe_customer_id ?? null,
      seats: row.seats ?? 1,
      features: row.features ?? [],
    };
    return state;
  });

/** Start a (mock) checkout flow. Returns either an applied plan or a redirect URL. */
export const createCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { plan: PlanId; origin: string }) =>
    z.object({ plan: PlanSchema, origin: z.string().url() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const provider = getBillingProvider(supabase);
    return provider.createCheckout({
      userId,
      plan: data.plan,
      successUrl: `${data.origin}/billing/success`,
      cancelUrl: `${data.origin}/billing/cancel`,
    });
  });

/** Switch plan (mock-applied immediately). */
export const changePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { plan: PlanId }) =>
    z.object({ plan: PlanSchema }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const provider = getBillingProvider(context.supabase);
    return provider.changePlan({ userId: context.userId, plan: data.plan });
  });

/** Cancel subscription (default = at period end). */
export const cancelSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { immediate?: boolean }) =>
    z.object({ immediate: z.boolean().optional() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const provider = getBillingProvider(context.supabase);
    return provider.cancelSubscription({
      userId: context.userId,
      immediate: data.immediate,
    });
  });
