import type { Chat, ChatMessage, AssistantType } from "@/hooks/useChatHistoryStore";

const TOPIC_KEYWORDS: Record<string, string[]> = {
  coding: [
    "code",
    "function",
    "react",
    "typescript",
    "bug",
    "refactor",
    "api",
    "component",
    "hook",
    "build",
    "deploy",
    "git",
    "npm",
    "install",
    "error",
    "compile",
    "syntax",
  ],
  design: [
    "design",
    "ui",
    "ux",
    "color",
    "layout",
    "figma",
    "logo",
    "brand",
    "css",
    "tailwind",
    "theme",
    "gradient",
    "image",
    "hero",
  ],
  study: [
    "explain",
    "what is",
    "how does",
    "learn",
    "understand",
    "definition",
    "history",
    "concept",
    "theory",
    "summarize",
  ],
  writing: [
    "write",
    "draft",
    "essay",
    "blog",
    "article",
    "email",
    "copy",
    "rewrite",
    "proofread",
    "translate",
  ],
  data: ["data", "csv", "spreadsheet", "chart", "graph", "analysis", "sql", "query", "database"],
  ai: [
    "model",
    "llm",
    "prompt",
    "embedding",
    "transformer",
    "openai",
    "anthropic",
    "claude",
    "gpt",
    "gemini",
  ],
  voice: ["voice", "audio", "speech", "transcribe", "listen", "speak"],
};

export type Complexity = "low" | "medium" | "high";

export type ChatMeta = {
  topicTag: string;
  complexity: Complexity;
  lastModelUsed: string | null;
  messageCount: number;
  approxTokens: number;
  keywords: string[];
};

const STOP = new Set([
  "the",
  "a",
  "an",
  "is",
  "are",
  "was",
  "were",
  "be",
  "to",
  "of",
  "and",
  "or",
  "in",
  "on",
  "for",
  "with",
  "this",
  "that",
  "it",
  "i",
  "you",
  "we",
  "they",
  "my",
  "your",
  "our",
  "their",
  "me",
  "us",
  "him",
  "her",
  "them",
  "as",
  "at",
  "by",
  "do",
  "does",
  "did",
  "have",
  "has",
  "had",
  "but",
  "not",
  "if",
  "so",
  "can",
  "could",
  "would",
  "should",
  "will",
  "just",
  "from",
  "what",
  "how",
  "why",
  "when",
  "where",
  "which",
  "about",
  "into",
  "than",
  "then",
  "there",
  "here",
  "some",
  "any",
  "all",
  "more",
  "most",
  "very",
  "also",
  "make",
]);

export function extractKeywords(text: string, max = 8): string[] {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (!raw || raw.length < 3 || STOP.has(raw)) continue;
    counts.set(raw, (counts.get(raw) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([w]) => w);
}

export function detectTopic(text: string): string {
  const lower = text.toLowerCase();
  let best = "general";
  let bestScore = 0;
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    let score = 0;
    for (const w of words) {
      if (lower.includes(w)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return bestScore === 0 ? "general" : best;
}

// Rough token estimate: ~4 chars per token.
export function approxTokenCount(text: string): number {
  return Math.ceil(text.length / 4);
}

export function scoreComplexity(messages: ChatMessage[]): Complexity {
  const totalChars = messages.reduce((n, m) => n + m.content.length, 0);
  const tokens = Math.ceil(totalChars / 4);
  if (tokens > 2000 || messages.length > 14) return "high";
  if (tokens > 500 || messages.length > 4) return "medium";
  return "low";
}

export function computeChatMeta(chat: Chat): ChatMeta {
  const allText = chat.messages.map((m) => m.content).join(" ");
  const keywords = extractKeywords(allText);
  const lastModel = [...chat.messages].reverse().find((m) => m.model)?.model ?? chat.model ?? null;

  return {
    topicTag: detectTopic(allText || chat.title),
    complexity: scoreComplexity(chat.messages),
    lastModelUsed: lastModel,
    messageCount: chat.messages.length,
    approxTokens: approxTokenCount(allText),
    keywords,
  };
}

// --- Auto-naming ---------------------------------------------------------

const VERB_RULES: Array<{ test: RegExp; format: (m: string) => string }> = [
  {
    test: /^(build|create|make|generate)\b/i,
    format: (m) => `Build: ${stripVerb(m, /^(build|create|make|generate)\s+/i)}`,
  },
  {
    test: /^(help|assist)\b/i,
    format: (m) => `Help with ${stripVerb(m, /^(help|assist)\s+(me\s+)?(with\s+)?/i)}`,
  },
  {
    test: /^(explain|describe|what\s+is|how\s+does)\b/i,
    format: (m) => `Explain ${stripVerb(m, /^(explain|describe|what\s+is|how\s+does)\s+/i)}`,
  },
  { test: /^(refactor|fix|debug|optimize)\b/i, format: (m) => capitalize(m) },
  {
    test: /^(write|draft|compose)\b/i,
    format: (m) => `Write ${stripVerb(m, /^(write|draft|compose)\s+/i)}`,
  },
  {
    test: /^(summarize|summarise)\b/i,
    format: (m) => `Summary: ${stripVerb(m, /^(summarize|summarise)\s+/i)}`,
  },
];

function stripVerb(s: string, re: RegExp): string {
  return s.replace(re, "").trim();
}
function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function renameChatFromContent(message: string): string {
  const clean = message.trim().replace(/\s+/g, " ");
  if (!clean) return "New chat";
  for (const r of VERB_RULES) {
    if (r.test.test(clean)) return truncate(r.format(clean), 56);
  }
  // Fallback: first sentence / clause, capitalized.
  const first = clean.split(/[.?!\n]/)[0];
  return truncate(capitalize(first), 56);
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : s.slice(0, max - 1).trimEnd() + "…";
}

// --- Cross-chat similarity (foundation) ----------------------------------

export function similarityScore(a: ChatMeta, b: ChatMeta): number {
  if (!a.keywords.length || !b.keywords.length) return 0;
  const setB = new Set(b.keywords);
  const overlap = a.keywords.filter((k) => setB.has(k)).length;
  const topicBoost = a.topicTag === b.topicTag && a.topicTag !== "general" ? 0.2 : 0;
  return overlap / Math.max(a.keywords.length, b.keywords.length) + topicBoost;
}

export function findRelatedChats(
  target: Chat,
  pool: Chat[],
  limit = 3,
): Array<{ chat: Chat; score: number }> {
  const targetMeta = computeChatMeta(target);
  return pool
    .filter((c) => c.id !== target.id)
    .map((c) => ({ chat: c, score: similarityScore(targetMeta, computeChatMeta(c)) }))
    .filter((r) => r.score > 0.05)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const ASSISTANT_DEFAULT_MODEL: Record<AssistantType, string> = {
  code: "Claude Opus",
  vision: "GPT-5.4",
  docs: "Gemini 3 Pro",
  voice: "Hamza-X",
  general: "GPT-5.4",
};
