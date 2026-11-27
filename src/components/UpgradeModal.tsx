import { useState } from "react";
import { Sparkles, Check, X, Loader2, Crown } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PLANS, type PlanId } from "@/lib/billing";
import { createCheckout } from "@/lib/billing.functions";
import { useBilling } from "@/hooks/useBilling";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Reason copy: "premium AI", "daily limit", etc. */
  reason?: string;
  defaultPlan?: PlanId;
};

const UPGRADE_PLANS = PLANS.filter((p) => p.id !== "free");

export function UpgradeModal({ open, onOpenChange, reason, defaultPlan = "pro" }: Props) {
  const [selected, setSelected] = useState<PlanId>(defaultPlan);
  const [loading, setLoading] = useState<PlanId | null>(null);
  const checkout = useServerFn(createCheckout);
  const refresh = useBilling((s) => s.refresh);
  const currentPlan = useBilling((s) => s.state.plan);

  const start = async (plan: PlanId) => {
    setLoading(plan);
    try {
      const result = await checkout({ data: { plan, origin: window.location.origin } });
      if (result.kind === "redirect") {
        window.location.href = result.url;
      } else if (result.kind === "contact") {
        window.location.href = "mailto:sales@hamza.sys?subject=Enterprise%20inquiry";
      } else {
        await refresh();
        toast.success(`Upgraded to ${plan}`);
        onOpenChange(false);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upgrade failed");
    } finally {
      setLoading(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl border-border/60 bg-background/95 p-0 backdrop-blur-2xl">
        <div className="relative overflow-hidden rounded-lg">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,color-mix(in_oklab,var(--primary)_15%,transparent),transparent_60%)]" />
          <DialogHeader className="relative px-6 pt-6">
            <div className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-primary">
              <Crown className="h-3 w-3" /> Upgrade
            </div>
            <DialogTitle className="font-display text-2xl">
              {reason ? `Unlock ${reason}` : "Choose your plan"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Switch instantly. Cancel anytime. Mock-billing mode is active — no card needed.
            </DialogDescription>
          </DialogHeader>

          <div className="relative grid grid-cols-1 gap-3 p-6 sm:grid-cols-3">
            {UPGRADE_PLANS.slice(0, 3).map((p) => {
              const active = selected === p.id;
              const isCurrent = currentPlan === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelected(p.id)}
                  className={cn(
                    "group relative rounded-2xl border p-4 text-left transition-all",
                    active
                      ? "border-primary/60 bg-primary/[0.06] shadow-[var(--shadow-glow)]"
                      : "border-border/60 bg-white/[0.02] hover:border-border hover:bg-white/[0.04]",
                  )}
                >
                  {p.highlight && (
                    <span className="absolute -top-2 right-3 rounded-full bg-[var(--gradient-primary)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary-foreground">
                      Popular
                    </span>
                  )}
                  <div className="font-display text-base font-semibold">{p.name}</div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-display text-2xl font-bold">
                      ${(p.monthlyPriceCents / 100).toFixed(0)}
                    </span>
                    <span className="text-[10px] text-muted-foreground">/ mo</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{p.tagline}</p>
                  <ul className="mt-3 space-y-1.5">
                    {p.bullets.slice(0, 4).map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-1.5 text-[11px] text-foreground/80"
                      >
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {isCurrent && (
                    <div className="mt-3 inline-flex items-center gap-1 rounded-md bg-emerald-400/15 px-2 py-0.5 text-[9px] font-mono uppercase text-emerald-300">
                      Current
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="relative flex flex-col-reverse items-stretch gap-2 border-t border-border/50 px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="mr-1 h-4 w-4" /> Maybe later
            </Button>
            <Button
              onClick={() => start(selected)}
              disabled={loading !== null || currentPlan === selected}
              className="bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90"
            >
              {loading === selected ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-1.5 h-4 w-4" />
              )}
              {currentPlan === selected ? "Already on this plan" : `Upgrade to ${selected}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
