import { createFileRoute } from "@tanstack/react-router";
import { Check, Sparkles, Zap, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => ({
    meta: [
      { title: "Pricing — HAMZA.SYS v5" },
      { name: "description", content: "Simple, transparent pricing for the unified AI workspace." },
    ],
  }),
});

const PLANS = [
  {
    name: "Starter",
    price: 0,
    icon: Sparkles,
    desc: "For exploring the workspace.",
    features: ["500 credits / month", "Access to fast models", "3 assistants", "Community support"],
    cta: "Current plan",
    highlight: false,
  },
  {
    name: "Pro",
    price: 24,
    icon: Zap,
    desc: "For daily power users.",
    features: ["10,000 credits / month", "All frontier models", "Unlimited assistants", "Priority routing", "File & vision uploads"],
    cta: "Upgrade to Pro",
    highlight: true,
  },
  {
    name: "Team",
    price: 79,
    icon: Rocket,
    desc: "For collaborative teams.",
    features: ["Everything in Pro", "Shared workspaces", "Role-based access", "SSO & audit logs", "Dedicated support"],
    cta: "Contact sales",
    highlight: false,
  },
];

function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-12 text-center">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          Pricing
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          One subscription. <span className="text-gradient">Every AI.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
          Stop juggling subscriptions. HAMZA.SYS gives you every leading model under one roof, billed by usage.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.name}
            className={`relative rounded-2xl p-6 ${
              p.highlight
                ? "glass-strong shadow-[var(--shadow-glow)] ring-1 ring-primary/40"
                : "glass"
            }`}
          >
            {p.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--gradient-primary)] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                Most popular
              </div>
            )}
            <div className="mb-5 flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${p.highlight ? "bg-[var(--gradient-primary)]" : "bg-secondary"}`}>
                <p.icon className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
              </div>
            </div>
            <div className="mb-5 flex items-baseline gap-1">
              <span className="font-display text-4xl font-bold">${p.price}</span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <Button
              className={`w-full rounded-xl ${
                p.highlight
                  ? "bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90"
                  : "bg-secondary text-foreground hover:bg-secondary/80"
              }`}
            >
              {p.cta}
            </Button>
            <ul className="mt-6 space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-foreground/85">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
