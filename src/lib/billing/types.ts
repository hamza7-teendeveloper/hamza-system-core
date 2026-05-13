// Shared billing types — single source of truth for plan/feature shapes.
// Stripe-ready: every field maps cleanly onto Stripe customer/subscription objects.

export type PlanId = "free" | "pro" | "premium" | "team" | "business" | "enterprise";

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete";

export type FeatureKey =
  | "premium_ai_models"
  | "priority_routing"
  | "advanced_memory"
  | "team_workspace"
  | "workspace_analytics"
  | "api_access"
  | "enterprise_tools"
  | "premium_generation_speed";

export type PlanDefinition = {
  id: PlanId;
  name: string;
  /** Cents per month. 0 = free or contact-sales. */
  monthlyPriceCents: number;
  dailyMessageLimit: number;
  features: FeatureKey[];
  /** UI copy. */
  tagline: string;
  bullets: string[];
  /** "contact" plans skip checkout and route to a sales form. */
  contactSales?: boolean;
  /** Highlighted in pricing page. */
  highlight?: boolean;
};

export type BillingState = {
  plan: PlanId;
  status: SubscriptionStatus;
  dailyLimit: number;
  usedToday: number;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  billingProvider: "mock" | "stripe";
  stripeCustomerId: string | null;
  seats: number;
  features: FeatureKey[];
};

export type CheckoutResult =
  | { kind: "redirect"; url: string }
  | { kind: "applied"; plan: PlanId }
  | { kind: "contact"; plan: PlanId };
