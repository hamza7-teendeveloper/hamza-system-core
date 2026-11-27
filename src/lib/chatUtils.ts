import type { Chat } from "@/hooks/useChatHistoryStore";

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return new Date(ts).toLocaleDateString();
}

export type ChatGroup = { label: string; chats: Chat[] };

export function groupChats(chats: Chat[]): ChatGroup[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;

  const pinned: Chat[] = [];
  const today: Chat[] = [];
  const yesterday: Chat[] = [];
  const older: Chat[] = [];

  for (const c of [...chats].sort((a, b) => b.updatedAt - a.updatedAt)) {
    if (c.pinned) pinned.push(c);
    else if (c.updatedAt >= startOfToday) today.push(c);
    else if (c.updatedAt >= startOfYesterday) yesterday.push(c);
    else older.push(c);
  }

  return [
    { label: "Pinned", chats: pinned },
    { label: "Today", chats: today },
    { label: "Yesterday", chats: yesterday },
    { label: "Older", chats: older },
  ].filter((g) => g.chats.length > 0);
}

export function fuzzyMatch(query: string, text: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return true;
  let i = 0;
  for (const ch of t) {
    if (ch === q[i]) i++;
    if (i === q.length) return true;
  }
  return false;
}

export function filterChats(chats: Chat[], query: string): Chat[] {
  if (!query.trim()) return chats;
  return chats.filter(
    (c) => fuzzyMatch(query, c.title) || c.messages.some((m) => fuzzyMatch(query, m.content)),
  );
}

const HOUR = 3600000;
const DAY = 86400000;

export const seedChats: Chat[] = [
  {
    id: "seed-1",
    title: "Refactor auth provider with hooks",
    model: "Claude Opus",
    assistant: "Code Architect",
    assistantType: "code",
    pinned: true,
    createdAt: Date.now() - 5 * DAY,
    updatedAt: Date.now() - 2 * HOUR,
    messages: [
      {
        role: "user",
        content: "Refactor my AuthProvider to use a custom useAuth hook.",
        timestamp: Date.now() - 5 * DAY,
        assistantType: "code",
      },
      {
        role: "assistant",
        model: "Claude Opus",
        content:
          "Sure — split the context into a provider and a typed hook for cleaner consumption.",
        timestamp: Date.now() - 2 * HOUR,
        assistantType: "code",
      },
    ],
  },
  {
    id: "seed-2",
    title: "Hero image for SaaS launch",
    model: "GPT-5.4",
    assistant: "Vision Studio",
    assistantType: "vision",
    pinned: false,
    createdAt: Date.now() - 4 * HOUR,
    updatedAt: Date.now() - 30 * 60000,
    messages: [
      {
        role: "user",
        content: "Generate a futuristic hero image, deep purple aurora gradient.",
        timestamp: Date.now() - 4 * HOUR,
        assistantType: "vision",
      },
      {
        role: "assistant",
        model: "GPT-5.4",
        content: "Drafted three variants — picking high-contrast composition for the hero.",
        timestamp: Date.now() - 30 * 60000,
        assistantType: "vision",
      },
    ],
  },
  {
    id: "seed-3",
    title: "Summarize Q3 earnings PDF",
    model: "Gemini 3 Pro",
    assistant: "Doc Analyst",
    assistantType: "docs",
    pinned: false,
    createdAt: Date.now() - DAY - 2 * HOUR,
    updatedAt: Date.now() - DAY - HOUR,
    messages: [
      {
        role: "user",
        content: "Summarize the attached earnings report into 5 bullets.",
        timestamp: Date.now() - DAY - 2 * HOUR,
        assistantType: "docs",
      },
      {
        role: "assistant",
        model: "Gemini 3 Pro",
        content: "Revenue up 18% YoY, margin expansion driven by enterprise tier…",
        timestamp: Date.now() - DAY - HOUR,
        assistantType: "docs",
      },
    ],
  },
  {
    id: "seed-4",
    title: "Transformers explained simply",
    model: "Hamza-X",
    assistantType: "general",
    pinned: false,
    createdAt: Date.now() - 8 * DAY,
    updatedAt: Date.now() - 8 * DAY,
    messages: [
      {
        role: "user",
        content: "Explain transformers like I'm five.",
        timestamp: Date.now() - 8 * DAY,
        assistantType: "general",
      },
      {
        role: "assistant",
        model: "Hamza-X",
        content: "Imagine a room of friends each whispering hints about a sentence…",
        timestamp: Date.now() - 8 * DAY,
        assistantType: "general",
      },
    ],
  },
];
