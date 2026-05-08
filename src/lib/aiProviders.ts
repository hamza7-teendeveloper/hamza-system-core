// Scalable AI provider registry. Add new providers/models here — UI is data-driven.
// When a backend is wired, map `apiId` to your gateway's model identifier.

export type ProviderTier = "free" | "pro" | "enterprise";

export type AIProvider = {
  id: string;
  name: string;
  vendor: "Anthropic" | "OpenAI" | "Google" | "Perplexity" | "Hamza";
  /** Short tag shown in pills (e.g. "Opus 4.1"). */
  modelTag: string;
  /** Future API model identifier — keep in one place. */
  apiId: string;
  description: string;
  tier: ProviderTier;
  /** Hex/oklch accent for the avatar gradient. Tokens kept inline so they bundle. */
  accentFrom: string;
  accentTo: string;
  /** Single-letter mark used in the avatar. */
  mark: string;
  /** Optional capability tags. */
  capabilities?: string[];
};

export const AI_PROVIDERS: AIProvider[] = [
  {
    id: "claude-opus",
    name: "Claude",
    vendor: "Anthropic",
    modelTag: "Opus 4.1",
    apiId: "anthropic/claude-opus-4",
    description: "Deep reasoning, long-form writing, nuanced analysis.",
    tier: "free",
    accentFrom: "oklch(0.78 0.16 55)",
    accentTo: "oklch(0.68 0.18 30)",
    mark: "C",
    capabilities: ["Reasoning", "Writing", "Vision"],
  },
  {
    id: "gpt-5",
    name: "GPT",
    vendor: "OpenAI",
    modelTag: "GPT-5.4",
    apiId: "openai/gpt-5.4",
    description: "Versatile all-rounder with multimodal strengths.",
    tier: "free",
    accentFrom: "oklch(0.78 0.15 165)",
    accentTo: "oklch(0.65 0.16 195)",
    mark: "G",
    capabilities: ["Code", "Vision", "Tools"],
  },
  {
    id: "gemini-3",
    name: "Gemini",
    vendor: "Google",
    modelTag: "3 Pro",
    apiId: "google/gemini-3-pro",
    description: "Massive context, fast multimodal reasoning.",
    tier: "free",
    accentFrom: "oklch(0.74 0.18 250)",
    accentTo: "oklch(0.72 0.19 300)",
    mark: "✦",
    capabilities: ["Long Context", "Vision", "Audio"],
  },
  {
    id: "perplexity",
    name: "Perplexity",
    vendor: "Perplexity",
    modelTag: "Sonar Pro",
    apiId: "perplexity/sonar-pro",
    description: "Real-time web search with grounded citations.",
    tier: "pro",
    accentFrom: "oklch(0.74 0.16 200)",
    accentTo: "oklch(0.65 0.15 230)",
    mark: "P",
    capabilities: ["Web Search", "Citations"],
  },
  {
    id: "hamza-x",
    name: "Hamza-X",
    vendor: "Hamza",
    modelTag: "X · Ultra",
    apiId: "hamza/hamza-x-ultra",
    description: "In-house orchestrator routing across all models.",
    tier: "enterprise",
    accentFrom: "oklch(0.7 0.22 295)",
    accentTo: "oklch(0.74 0.19 320)",
    mark: "H",
    capabilities: ["Routing", "Agents", "Memory"],
  },
];

export const PROVIDER_BY_ID: Record<string, AIProvider> = Object.fromEntries(
  AI_PROVIDERS.map((p) => [p.id, p]),
);

/** User's current entitlement tier (mock — wire to billing later). */
export const CURRENT_USER_TIER: ProviderTier = "free";

const TIER_RANK: Record<ProviderTier, number> = { free: 0, pro: 1, enterprise: 2 };

export function isLocked(p: AIProvider, tier: ProviderTier = CURRENT_USER_TIER): boolean {
  return TIER_RANK[p.tier] > TIER_RANK[tier];
}

/** Resolve a provider from a stored chat `model` string (modelTag, name, or id). */
export function resolveProvider(model: string | undefined): AIProvider {
  if (!model) return AI_PROVIDERS[0];
  const m = model.toLowerCase();
  return (
    AI_PROVIDERS.find(
      (p) =>
        p.id === model ||
        p.modelTag.toLowerCase() === m ||
        p.name.toLowerCase() === m ||
        p.apiId.toLowerCase() === m,
    ) ?? AI_PROVIDERS[0]
  );
}
