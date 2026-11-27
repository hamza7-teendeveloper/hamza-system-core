import type { PlanDefinition, PlanId, FeatureKey } from "./types";

/**
 * Plan catalog — frontend mirror of the `feature_access` table.
 * The DB is authoritative for enforcement; this is for UI rendering.
 */
export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    monthlyPriceCents: 0,
    dailyMessageLimit: 15,
    features: [],
    tagline: "Try the unified AI workspace.",
    bullets: [
      "15 messages / day",
      "Basic AI providers",
      "Standard response speed",
      "Community support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPriceCents: 1200,
    dailyMessageLimit: 30,
    features: ["premium_generation_speed", "advanced_memory"],
    tagline: "For daily creators and developers.",
    bullets: [
      "30 messages / day",
      "More AI providers",
      "Faster responses",
      "Advanced memory",
      "Priority email support",
    ],
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    monthlyPriceCents: 2500,
    dailyMessageLimit: 100,
    features: [
      "premium_ai_models",
      "priority_routing",
      "advanced_memory",
      "premium_generation_speed",
    ],
    tagline: "Full power. Every model.",
    bullets: [
      "100 messages / day",
      "Every premium AI model",
      "Priority routing",
      "Future premium tools first",
      "Direct support",
    ],
  },
  {
    id: "team",
    name: "Team",
    monthlyPriceCents: 7900,
    dailyMessageLimit: 500,
    features: [
      "premium_ai_models",
      "priority_routing",
      "advanced_memory",
      "premium_generation_speed",
      "team_workspace",
    ],
    tagline: "Collaborate with your team.",
    bullets: [
      "500 shared messages / day",
      "Multi-user workspace",
      "Admin controls",
      "Shared quota pool",
      "Everything in Premium",
    ],
  },
  {
    id: "business",
    name: "Business",
    monthlyPriceCents: 19900,
    dailyMessageLimit: 2500,
    features: [
      "premium_ai_models",
      "priority_routing",
      "advanced_memory",
      "premium_generation_speed",
      "team_workspace",
      "workspace_analytics",
      "api_access",
    ],
    tagline: "Scale across your organization.",
    bullets: [
      "2,500 shared messages / day",
      "Workspace analytics",
      "API access",
      "Priority infrastructure",
      "Everything in Team",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPriceCents: 0,
    dailyMessageLimit: 1000,
    features: [
      "premium_ai_models",
      "priority_routing",
      "advanced_memory",
      "premium_generation_speed",
      "team_workspace",
      "enterprise_tools",
    ],
    tagline: "Custom infrastructure for scale.",
    bullets: [
      "Unlimited seats architecture",
      "SSO / SAML ready",
      "Dedicated routing",
      "Custom contracts",
      "White-glove onboarding",
    ],
    contactSales: true,
  },
];

export const PLAN_BY_ID: Record<PlanId, PlanDefinition> = PLANS.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<PlanId, PlanDefinition>,
);

export function planRank(p: PlanId): number {
  return ["free", "pro", "premium", "team", "business", "enterprise"].indexOf(p);
}

export function hasFeature(features: FeatureKey[], key: FeatureKey): boolean {
  return features.includes(key);
}
