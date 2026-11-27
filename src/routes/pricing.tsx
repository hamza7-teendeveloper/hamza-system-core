import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Sparkles, Crown, Users, Building2, Zap, Loader2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLANS, type PlanId } from "@/lib/billing";
import { createCheckout } from "@/lib/billing.functions";
import { useBilling } from "@/hooks/useBilling";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => ({
    meta: [
      { title: "Pricing — HAMZA.SYS v5" },
      {
        name: "description",
        content:
          "Simple, transparent pricing for the unified AI workspace. Free, Pro, Premium, Team, Enterprise.",
      },
    ],
  }),
});

const PLAN_ICONS: Record<PlanId, React.ComponentType<{ className?: string }>> = {
  free: Sparkles,
  pro: Zap,
  premium: Crown,
  team: Users,
  business: Building2,
  enterprise: Building2,
};

const FAQ = [
  {
    q: "Is this real billing?",
    a: "Mock-billing mode is active right now — plan changes apply instantly with no card required. Stripe wiring is ready to switch on with a single config flag.",
  },
  {
    q: "Can I downgrade anytime?",
    a: "Yes. You can switch plans up or down from the billing dashboard. Limits update immediately.",
  },
  {
    q: "What happens when I hit my daily limit?",
    a: "Sending is paused until midnight UTC. You'll see an upgrade prompt to bump your daily quota straight from the chat.",
  },
  {
    q: "How does the team plan pool quota?",
    a: "Team workspaces share a pooled daily limit across all members. Owners and admins manage roles and seats.",
  },
  {
    q: "Can I get a custom enterprise contract?",
    a: "Yes — contact sales for SSO/SAML, dedicated routing, and custom quotas.",
  },
];

function PricingPage() {
  const user = useAuth((s) => s.user);
  const currentPlan = useBilling((s) => s.state.plan);
  const refresh = useBilling((s) => s.refresh);
  const checkout = useServerFn(createCheckout);
  const [loading, setLoading] = useState<PlanId | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handle = async (plan: PlanId) => {
    if (!user) {
      toast.error("Sign in to upgrade");
      return;
    }
    if (plan === currentPlan) return;
    if (plan === "enterprise") {
      window.location.href = "mailto:sales@hamza.sys?subject=Enterprise%20inquiry";
      return;
    }
    setLoading(plan);
    try {
      const r = await checkout({ data: { plan, origin: window.location.origin } });
      if (r.kind === "redirect") window.location.href = r.url;
      else {
        await refresh();
        toast.success(`Switched to ${plan}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero */}
      <div className="mb-12 text-center">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          Pricing
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          One subscription. <span className="text-gradient">Every AI.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
          Stop juggling subscriptions. HAMZA.SYS gives you every leading model under one roof.
        </p>
      </div>

      {/* Plan grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {PLANS.map((p) => {
          const Icon = PLAN_ICONS[p.id];
          const isCurrent = currentPlan === p.id;
          return (
            <div
              key={p.id}
              className={cn(
                "relative flex flex-col rounded-2xl p-5 transition-all duration-300",
                p.highlight
                  ? "glass-strong shadow-[var(--shadow-glow)] ring-1 ring-primary/40 lg:scale-[1.02]"
                  : "glass hover:-translate-y-0.5",
              )}
            >
              {p.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--gradient-primary)] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  Most popular
                </div>
              )}
              {isCurrent && (
                <div className="absolute -top-3 right-3 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Current
                </div>
              )}

              <div className="mb-4 flex items-center gap-2.5">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl",
                    p.highlight ? "bg-[var(--gradient-primary)]" : "bg-secondary",
                  )}
                >
                  <Icon className="h-4 w-4 text-foreground" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold">{p.name}</h3>
                  <p className="text-[11px] text-muted-foreground">{p.tagline}</p>
                </div>
              </div>

              <div className="mb-4 flex items-baseline gap-1">
                {p.contactSales ? (
                  <span className="font-display text-2xl font-bold">Custom</span>
                ) : (
                  <>
                    <span className="font-display text-3xl font-bold">
                      ${(p.monthlyPriceCents / 100).toFixed(0)}
                    </span>
                    <span className="text-xs text-muted-foreground">/ mo</span>
                  </>
                )}
              </div>

              <Button
                onClick={() => handle(p.id)}
                disabled={loading !== null || isCurrent}
                size="sm"
                className={cn(
                  "w-full rounded-xl",
                  p.highlight
                    ? "bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90"
                    : isCurrent
                      ? "bg-secondary text-muted-foreground"
                      : "bg-secondary text-foreground hover:bg-secondary/80",
                )}
              >
                {loading === p.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isCurrent ? (
                  "Current plan"
                ) : p.contactSales ? (
                  "Contact sales"
                ) : p.id === "free" ? (
                  "Downgrade"
                ) : (
                  `Choose ${p.name}`
                )}
              </Button>

              <ul className="mt-4 space-y-2">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-1.5 text-xs">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                    <span className="text-foreground/85">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Team + Enterprise CTA */}
      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <Users className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold">Team workspaces</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Pool messages, share chats, manage roles. Built for product, design and engineering
            teams.
          </p>
          <Button
            onClick={() => handle("team")}
            variant="outline"
            size="sm"
            className="mt-4 rounded-xl"
          >
            Try the Team plan
          </Button>
        </div>
        <div className="glass rounded-2xl p-6">
          <Building2 className="h-5 w-5 text-amber-300" />
          <h3 className="mt-3 font-display text-lg font-semibold">Enterprise</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            SSO/SAML, custom quotas, dedicated routing, white-glove onboarding. Designed for orgs.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4 rounded-xl">
            <a href="mailto:sales@hamza.sys?subject=Enterprise%20inquiry">Contact sales</a>
          </Button>
        </div>
      </div>

      {/* Manage billing */}
      {user && (
        <div className="mt-8 flex justify-center">
          <Link
            to="/billing"
            className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Manage your billing →
          </Link>
        </div>
      )}

      {/* FAQ */}
      <div className="mt-16">
        <h2 className="font-display text-2xl font-bold tracking-tight text-center">Questions?</h2>
        <div className="mx-auto mt-6 max-w-2xl space-y-2">
          {FAQ.map((item, i) => {
            const open = openFaq === i;
            return (
              <button
                key={item.q}
                onClick={() => setOpenFaq(open ? null : i)}
                className="glass w-full rounded-xl p-4 text-left transition-colors hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-foreground">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                      open && "rotate-180",
                    )}
                  />
                </div>
                {open && (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-top-1 duration-200">
                    {item.a}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
