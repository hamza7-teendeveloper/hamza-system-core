import { createFileRoute } from "@tanstack/react-router";
import { Activity, MessageSquare, Image as ImageIcon, Code2, Mic, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/usage")({
  component: UsagePage,
  head: () => ({
    meta: [
      { title: "Usage — HAMZA.SYS v5" },
      { name: "description", content: "Track your credit usage across models and assistants." },
    ],
  }),
});

const STATS = [
  { label: "Credits used", value: "6,832", delta: "+12%", icon: Activity },
  { label: "Conversations", value: "284", delta: "+8%", icon: MessageSquare },
  { label: "Images generated", value: "127", delta: "+34%", icon: ImageIcon },
  { label: "Code requests", value: "1,914", delta: "+21%", icon: Code2 },
];

const BREAKDOWN = [
  { name: "GPT-5.4", usage: 42, color: "from-violet-500 to-fuchsia-500" },
  { name: "Gemini 3 Pro", usage: 28, color: "from-cyan-500 to-blue-500" },
  { name: "Claude Opus", usage: 18, color: "from-amber-500 to-orange-500" },
  { name: "Hamza-X", usage: 12, color: "from-emerald-500 to-teal-500" },
];

const ACTIVITY = [
  { type: "Chat", model: "GPT-5.4", cost: 24, time: "2m ago", icon: MessageSquare },
  { type: "Image", model: "Gemini Image", cost: 80, time: "14m ago", icon: ImageIcon },
  { type: "Code review", model: "Claude Opus", cost: 56, time: "1h ago", icon: Code2 },
  { type: "Voice call", model: "Voice Agent", cost: 120, time: "3h ago", icon: Mic },
  { type: "Chat", model: "Hamza-X", cost: 18, time: "Yesterday", icon: MessageSquare },
];

function UsagePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Usage</h1>
          <p className="mt-1 text-sm text-muted-foreground">November 2025 · Pro plan</p>
        </div>
        <div className="glass rounded-xl px-4 py-2.5 text-right">
          <div className="text-[10px] font-mono uppercase text-muted-foreground">Remaining</div>
          <div className="font-display text-lg font-bold text-gradient">3,168 credits</div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/60">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <TrendingUp className="h-3 w-3" /> {s.delta}
              </span>
            </div>
            <div className="mt-4 font-display text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Breakdown */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Usage by model</h2>
            <span className="text-xs text-muted-foreground">Last 30 days</span>
          </div>
          <div className="space-y-4">
            {BREAKDOWN.map((b) => (
              <div key={b.name}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{b.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{b.usage}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${b.color}`}
                    style={{ width: `${b.usage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border bg-secondary/30 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Plan usage</span>
              <span className="font-mono">6,832 / 10,000</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-background/60">
              <div className="h-full w-[68%] rounded-full bg-[var(--gradient-primary)]" />
            </div>
          </div>
        </div>

        {/* Activity */}
        <div className="glass rounded-2xl p-6">
          <h2 className="mb-5 font-display text-lg font-semibold">Recent activity</h2>
          <div className="space-y-3">
            {ACTIVITY.map((a, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.04]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary/60">
                  <a.icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{a.type}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {a.model} · {a.time}
                  </div>
                </div>
                <div className="font-mono text-xs text-muted-foreground">-{a.cost}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
