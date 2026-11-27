import { createFileRoute, Link } from "@tanstack/react-router";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/billing/cancel")({
  component: CancelPage,
  head: () => ({ meta: [{ title: "Checkout canceled — HAMZA.SYS" }] }),
});

function CancelPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <div className="glass w-full rounded-3xl p-8 animate-in fade-in zoom-in-95 duration-300">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted/40">
          <XCircle className="h-7 w-7 text-muted-foreground" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight">Checkout canceled</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No charges were made. You can revisit pricing whenever you're ready.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/pricing">
            <Button className="rounded-xl bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90">
              Back to pricing
            </Button>
          </Link>
          <Link to="/">
            <Button variant="outline" className="rounded-xl">
              Continue free
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
