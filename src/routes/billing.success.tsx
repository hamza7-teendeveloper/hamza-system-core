import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBilling } from "@/hooks/useBilling";

export const Route = createFileRoute("/billing/success")({
  component: SuccessPage,
  head: () => ({ meta: [{ title: "Subscription updated — HAMZA.SYS" }] }),
});

function SuccessPage() {
  const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const plan = search?.get("plan") ?? "your new plan";
  const refresh = useBilling((s) => s.refresh);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <div className="glass-strong w-full rounded-3xl p-8 shadow-[var(--shadow-glow)] animate-in fade-in zoom-in-95 duration-500">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15">
          <CheckCircle2 className="h-7 w-7 text-emerald-300" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight">You're on {plan}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your subscription is active. Higher daily limits and unlocked models are ready to use.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/">
            <Button className="rounded-xl bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90">
              Start chatting <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/billing">
            <Button variant="outline" className="rounded-xl">
              View billing
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
