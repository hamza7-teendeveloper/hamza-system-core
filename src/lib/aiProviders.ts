// Scalable AI provider registry. Add new providers/models here — UI is data-driven.
// When a backend is wired, map `apiId` to your gateway's model identifier.

export type ProviderTier = "free" | "pro" | "enterprise";

export type AICategory =
  | "general"
  | "coding"
  | "research"
  | "writing"
  | "image"
  | "video"
  | "productivity"
  | "business";

export type AICategoryMeta = {
  id: AICategory;
  label: string;
  description: string;
  /** Lucide icon name — resolved in UI to keep this file framework-free. */
  icon: "Sparkles" | "Code2" | "Globe" | "PenLine" | "Image" | "Video" | "Zap" | "Briefcase";
};

export const AI_CATEGORIES: AICategoryMeta[] = [
  {
    id: "general",
    label: "General AI",
    description: "All-round chat & reasoning models.",
    icon: "Sparkles",
  },
  {
    id: "coding",
    label: "Coding AI",
    description: "Pair programmers and code agents.",
    icon: "Code2",
  },
  {
    id: "research",
    label: "Research AI",
    description: "Web search, citations, deep research.",
    icon: "Globe",
  },
  {
    id: "writing",
    label: "Writing AI",
    description: "Long-form, marketing & copy.",
    icon: "PenLine",
  },
  {
    id: "image",
    label: "Image AI",
    description: "Generate, edit and design images.",
    icon: "Image",
  },
  {
    id: "video",
    label: "Video AI",
    description: "Generative video & motion tools.",
    icon: "Video",
  },
  {
    id: "productivity",
    label: "Productivity AI",
    description: "Notes, meetings, automation.",
    icon: "Zap",
  },
  {
    id: "business",
    label: "Business AI",
    description: "Spreadsheets, ops & growth.",
    icon: "Briefcase",
  },
];

export type AIProvider = {
  id: string;
  name: string;
  vendor: string;
  category: AICategory;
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
  /** Featured = surfaced in compact sidebar selector. */
  featured?: boolean;
};

export const AI_PROVIDERS: AIProvider[] = [
  // ─── General ────────────────────────────────────────────────
  {
    id: "claude-opus",
    name: "Claude",
    vendor: "Anthropic",
    category: "general",
    modelTag: "Opus 4.1",
    apiId: "anthropic/claude-opus-4",
    description: "Deep reasoning, long-form writing, nuanced analysis.",
    tier: "free",
    accentFrom: "oklch(0.78 0.16 55)",
    accentTo: "oklch(0.68 0.18 30)",
    mark: "C",
    capabilities: ["Reasoning", "Writing", "Vision"],
    featured: true,
  },
  {
    id: "gpt-5",
    name: "GPT",
    vendor: "OpenAI",
    category: "general",
    modelTag: "GPT-5.4",
    apiId: "openai/gpt-5.4",
    description: "Versatile all-rounder with multimodal strengths.",
    tier: "free",
    accentFrom: "oklch(0.78 0.15 165)",
    accentTo: "oklch(0.65 0.16 195)",
    mark: "G",
    capabilities: ["Code", "Vision", "Tools"],
    featured: true,
  },
  {
    id: "gemini-3",
    name: "Gemini",
    vendor: "Google",
    category: "general",
    modelTag: "3 Pro",
    apiId: "google/gemini-3-pro",
    description: "Massive context, fast multimodal reasoning.",
    tier: "free",
    accentFrom: "oklch(0.74 0.18 250)",
    accentTo: "oklch(0.72 0.19 300)",
    mark: "✦",
    capabilities: ["Long Context", "Vision", "Audio"],
    featured: true,
  },
  {
    id: "grok",
    name: "Grok",
    vendor: "xAI",
    category: "general",
    modelTag: "Grok 4",
    apiId: "xai/grok-4",
    description: "Real-time, irreverent assistant tied to live signals.",
    tier: "pro",
    accentFrom: "oklch(0.72 0.04 270)",
    accentTo: "oklch(0.45 0.03 270)",
    mark: "𝕏",
    capabilities: ["Realtime", "Reasoning"],
  },
  {
    id: "meta-ai",
    name: "Meta AI",
    vendor: "Meta",
    category: "general",
    modelTag: "Llama 4",
    apiId: "meta/llama-4",
    description: "Open-weights flagship with strong multilingual chat.",
    tier: "free",
    accentFrom: "oklch(0.72 0.16 240)",
    accentTo: "oklch(0.6 0.18 265)",
    mark: "M",
    capabilities: ["Open", "Multilingual"],
  },
  {
    id: "mistral",
    name: "Mistral",
    vendor: "Mistral",
    category: "general",
    modelTag: "Large 3",
    apiId: "mistral/large-3",
    description: "Fast, efficient European frontier model.",
    tier: "free",
    accentFrom: "oklch(0.78 0.17 60)",
    accentTo: "oklch(0.7 0.18 30)",
    mark: "≋",
    capabilities: ["Fast", "Tools"],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    vendor: "DeepSeek",
    category: "general",
    modelTag: "V3.5",
    apiId: "deepseek/v3.5",
    description: "Open reasoning model with strong math performance.",
    tier: "free",
    accentFrom: "oklch(0.7 0.16 220)",
    accentTo: "oklch(0.55 0.15 250)",
    mark: "D",
    capabilities: ["Math", "Open"],
  },

  // ─── Coding ─────────────────────────────────────────────────
  {
    id: "cursor",
    name: "Cursor",
    vendor: "Cursor",
    category: "coding",
    modelTag: "Composer",
    apiId: "cursor/composer",
    description: "Agentic IDE companion for multi-file edits.",
    tier: "pro",
    accentFrom: "oklch(0.78 0.02 270)",
    accentTo: "oklch(0.55 0.03 270)",
    mark: "⌘",
    capabilities: ["Agent", "IDE"],
    featured: true,
  },
  {
    id: "copilot",
    name: "Copilot",
    vendor: "GitHub",
    category: "coding",
    modelTag: "Workspace",
    apiId: "github/copilot",
    description: "Inline completions and PR-level reasoning.",
    tier: "pro",
    accentFrom: "oklch(0.75 0.05 220)",
    accentTo: "oklch(0.55 0.05 250)",
    mark: "©",
    capabilities: ["Completions", "PRs"],
  },
  {
    id: "hamza-x",
    name: "Hamza-X",
    vendor: "Hamza",
    category: "coding",
    modelTag: "X · Ultra",
    apiId: "hamza/hamza-x-ultra",
    description: "In-house orchestrator routing across all models.",
    tier: "enterprise",
    accentFrom: "oklch(0.7 0.22 295)",
    accentTo: "oklch(0.74 0.19 320)",
    mark: "H",
    capabilities: ["Routing", "Agents", "Memory"],
    featured: true,
  },

  // ─── Research ───────────────────────────────────────────────
  {
    id: "perplexity",
    name: "Perplexity",
    vendor: "Perplexity",
    category: "research",
    modelTag: "Sonar Pro",
    apiId: "perplexity/sonar-pro",
    description: "Real-time web search with grounded citations.",
    tier: "pro",
    accentFrom: "oklch(0.74 0.16 200)",
    accentTo: "oklch(0.65 0.15 230)",
    mark: "P",
    capabilities: ["Web Search", "Citations"],
    featured: true,
  },
  {
    id: "deep-research",
    name: "Deep Research",
    vendor: "HAMZA",
    category: "research",
    modelTag: "DR-1",
    apiId: "hamza/deep-research",
    description: "Multi-step research agent with source tracing.",
    tier: "enterprise",
    accentFrom: "oklch(0.72 0.18 160)",
    accentTo: "oklch(0.6 0.17 195)",
    mark: "R",
    capabilities: ["Multi-step", "Citations"],
  },

  // ─── Writing ────────────────────────────────────────────────
  {
    id: "jasper",
    name: "Jasper",
    vendor: "Jasper",
    category: "writing",
    modelTag: "Brand Voice",
    apiId: "jasper/brand-voice",
    description: "Marketing copy aligned to your brand voice.",
    tier: "pro",
    accentFrom: "oklch(0.82 0.16 80)",
    accentTo: "oklch(0.7 0.17 50)",
    mark: "J",
    capabilities: ["Marketing", "SEO"],
  },
  {
    id: "notion-ai",
    name: "Notion AI",
    vendor: "Notion",
    category: "writing",
    modelTag: "Q&A",
    apiId: "notion/ai",
    description: "Writes, summarizes and answers from your docs.",
    tier: "pro",
    accentFrom: "oklch(0.92 0.01 270)",
    accentTo: "oklch(0.6 0.02 270)",
    mark: "N",
    capabilities: ["Docs", "Summary"],
  },

  // ─── Image ──────────────────────────────────────────────────
  {
    id: "midjourney",
    name: "Midjourney",
    vendor: "Midjourney",
    category: "image",
    modelTag: "v7",
    apiId: "midjourney/v7",
    description: "Cinematic, art-directed image generation.",
    tier: "pro",
    accentFrom: "oklch(0.72 0.18 320)",
    accentTo: "oklch(0.6 0.2 350)",
    mark: "✺",
    capabilities: ["Image Gen", "Style"],
    featured: true,
  },
  {
    id: "figma-ai",
    name: "Figma AI",
    vendor: "Figma",
    category: "image",
    modelTag: "Make",
    apiId: "figma/make",
    description: "Design generation and edits inside Figma.",
    tier: "pro",
    accentFrom: "oklch(0.74 0.18 25)",
    accentTo: "oklch(0.7 0.18 320)",
    mark: "F",
    capabilities: ["UI", "Design"],
  },

  // ─── Video ──────────────────────────────────────────────────
  {
    id: "runway",
    name: "Runway",
    vendor: "Runway",
    category: "video",
    modelTag: "Gen-4",
    apiId: "runway/gen-4",
    description: "Text & image to high-fidelity video.",
    tier: "pro",
    accentFrom: "oklch(0.75 0.18 140)",
    accentTo: "oklch(0.6 0.2 170)",
    mark: "R",
    capabilities: ["Video Gen", "Motion"],
  },
  {
    id: "suno",
    name: "Suno",
    vendor: "Suno",
    category: "video",
    modelTag: "v5",
    apiId: "suno/v5",
    description: "Generate full songs from a prompt.",
    tier: "pro",
    accentFrom: "oklch(0.78 0.15 60)",
    accentTo: "oklch(0.65 0.18 25)",
    mark: "♪",
    capabilities: ["Music", "Audio"],
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    vendor: "ElevenLabs",
    category: "video",
    modelTag: "v3",
    apiId: "elevenlabs/v3",
    description: "Ultra-realistic voice synthesis & cloning.",
    tier: "pro",
    accentFrom: "oklch(0.78 0.02 270)",
    accentTo: "oklch(0.5 0.02 270)",
    mark: "11",
    capabilities: ["TTS", "Voice"],
  },

  // ─── Productivity ───────────────────────────────────────────
  {
    id: "motion",
    name: "Motion",
    vendor: "Motion",
    category: "productivity",
    modelTag: "Planner",
    apiId: "motion/planner",
    description: "AI calendar that auto-plans your day.",
    tier: "pro",
    accentFrom: "oklch(0.74 0.18 30)",
    accentTo: "oklch(0.65 0.2 10)",
    mark: "→",
    capabilities: ["Calendar", "Tasks"],
  },
  {
    id: "fireflies",
    name: "Fireflies",
    vendor: "Fireflies",
    category: "productivity",
    modelTag: "Notetaker",
    apiId: "fireflies/notetaker",
    description: "Records, transcribes and summarizes meetings.",
    tier: "pro",
    accentFrom: "oklch(0.78 0.16 60)",
    accentTo: "oklch(0.65 0.2 30)",
    mark: "✦",
    capabilities: ["Meetings", "Transcribe"],
  },
  {
    id: "gamma",
    name: "Gamma",
    vendor: "Gamma",
    category: "productivity",
    modelTag: "Decks",
    apiId: "gamma/decks",
    description: "Generate beautiful decks and docs from a prompt.",
    tier: "pro",
    accentFrom: "oklch(0.78 0.16 300)",
    accentTo: "oklch(0.65 0.2 270)",
    mark: "Γ",
    capabilities: ["Slides", "Docs"],
  },

  // ─── Business ───────────────────────────────────────────────
  {
    id: "rows-ai",
    name: "Rows AI",
    vendor: "Rows",
    category: "business",
    modelTag: "Sheets",
    apiId: "rows/ai",
    description: "AI-native spreadsheet for analysis & ops.",
    tier: "pro",
    accentFrom: "oklch(0.78 0.18 150)",
    accentTo: "oklch(0.6 0.18 180)",
    mark: "R",
    capabilities: ["Sheets", "Data"],
  },
];

export const PROVIDER_BY_ID: Record<string, AIProvider> = Object.fromEntries(
  AI_PROVIDERS.map((p) => [p.id, p]),
);

export const PROVIDERS_BY_CATEGORY: Record<AICategory, AIProvider[]> = AI_CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = AI_PROVIDERS.filter((p) => p.category === c.id);
    return acc;
  },
  {} as Record<AICategory, AIProvider[]>,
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

/** Lightweight client-side search across name, vendor, tag and capabilities. */
export function searchProviders(query: string, list: AIProvider[] = AI_PROVIDERS): AIProvider[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((p) =>
    [p.name, p.vendor, p.modelTag, p.description, ...(p.capabilities ?? [])]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}
