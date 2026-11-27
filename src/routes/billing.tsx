import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  CreditCard,
  Calendar,
  Zap,
  AlertTriangle,
  RotateCcw,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAN_BY_ID } from "@/lib/billing";
import { cancelSubscription } from "@/lib/billing.functions";
import { useBilling, remaining } from "@/hooks/useBilling";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/billing")({
  component: BillingDashboard,
  head: () => ({
    meta: [
      { title: "Billing — HAMZA.SYS v5" },
      {
        name: "description",
        content: "Manage your HAMZA.SYS subscription, usage, and billing details.",
      },
    ],
  }),
});

function BillingDashboard() {
  const user = useAuth((s) => s.user);
  const state = useBilling((s) => s.state);
  const loaded = useBilling((s) => s.loaded);
  const refresh = useBilling((s) => s.refresh);
  const cancel = useServerFn(cancelSubscription);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) void refresh();
  }, [user, refresh]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">Sign in to view billing.</p>
      </div>
    );
  }

  const def = PLAN_BY_ID[state.plan];
  const used = state.usedToday;
  const limit = state.dailyLimit;
  const left = remaining(state);
  const pct = Math.min(100, (used / Math.max(limit, 1)) * 100);
  const renewal = state.currentPeriodEnd ? new Date(state.currentPeriodEnd) : null;

  const onCancel = async (immediate: boolean) => {
    setBusy(true);
    try {
      await cancel({ data: { immediate } });
      await refresh();
      toast.success(immediate ? "Subscription canceled" : "Will cancel at period end");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          <CreditCard className="h-3 w-3" /> Billing
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Your subscription</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage plan, view usage and access billing history.
        </p>
      </div>

      {!loaded ? (
        <div className="glass flex items-center justify-center rounded-2xl p-12">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Current plan */}
          <div className="glass-strong relative col-span-1 overflow-hidden rounded-2xl p-6 lg:col-span-2">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--gradient-primary)] opacity-20 blur-3xl" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-2xl font-bold capitalize">{def.name}</span>
                  <PlanBadge status={state.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{def.tagline}</p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold">
                    {def.contactSales ? "Custom" : `$${(def.monthlyPriceCents / 100).toFixed(0)}`}
                  </span>
                  {!def.contactSales && (
                    <span className="text-xs text-muted-foreground">/ month</span>
                  )}
                </div>
                {state.cancelAtPeriodEnd && (
                  <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                    <AlertTriangle className="h-3 w-3" />
                    Cancels at period end{renewal ? ` (${renewal.toLocaleDateString()})` : ""}.
                  </div>
                )}
              </div>
              <Link to="/pricing">
                <Button
                  size="sm"
                  className="bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90"
                >
                  Change plan <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {renewal && (
              <div className="mt-5 flex items-center gap-2 border-t border-border/50 pt-4 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {state.cancelAtPeriodEnd ? "Ends" : "Renews"} on{" "}
                  <span className="text-foreground">{renewal.toLocaleDateString()}</span>
                </span>
              </div>
            )}
          </div>

          {/* Usage */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h3 className="font-display text-sm font-semibold">Daily usage</h3>
            </div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-display text-3xl font-bold">{used}</span>
              <span className="text-sm text-muted-foreground">/ {limit}</span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-500",
                  pct > 90
                    ? "bg-rose-400"
                    : pct > 70
                      ? "bg-amber-400"
                      : "bg-[var(--gradient-primary)]",
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              {left} message{left === 1 ? "" : "s"} left today · resets at midnight UTC
            </p>
          </div>

          {/* Features */}
          <div className="glass col-span-1 rounded-2xl p-6 lg:col-span-2">
            <h3 className="font-display text-sm font-semibold">Plan features</h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {def.bullets.map((b) => (
                <div key={b} className="flex items-start gap-1.5 text-xs">
                  <span className="mt-1.5 h-1 w-1 rounded-full bg-primary" />
                  <span className="text-foreground/85">{b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="glass rounded-2xl p-6">
            <h3 className="font-display text-sm font-semibold">Manage</h3>
            <div className="mt-3 space-y-2">
              <Link to="/pricing">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start rounded-xl text-xs"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Change plan
                </Button>
              </Link>
              {state.plan !== "free" && !state.cancelAtPeriodEnd && (
                <Button
                  onClick={() => onCancel(false)}
                  disabled={busy}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start rounded-xl text-xs text-rose-300 hover:text-rose-200"
                >
                  Cancel subscription
                </Button>
              )}
              {state.cancelAtPeriodEnd && (
                <p className="text-[11px] text-muted-foreground">
                  Renew by switching to a paid plan from{" "}
                  <Link to="/pricing" className="text-primary underline-offset-4 hover:underline">
                    pricing
                  </Link>
                  .
                </p>
              )}
            </div>

            <div className="mt-4 border-t border-border/50 pt-4 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Provider: {state.billingProvider}
              {state.stripeCustomerId && (
                <div className="mt-1 truncate normal-case">{state.stripeCustomerId}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlanBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-400/15 text-emerald-300",
    trialing: "bg-cyan-400/15 text-cyan-300",
    past_due: "bg-amber-400/15 text-amber-300",
    canceled: "bg-rose-400/15 text-rose-300",
    incomplete: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider",
        map[status] ?? "bg-muted text-muted-foreground",
      )}
    >
      {status}
    </span>
  );
}
