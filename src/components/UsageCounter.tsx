import { Link } from "@tanstack/react-router";
import { Zap } from "lucide-react";
import { useUsageStore, remainingMessages } from "@/hooks/useUsageStore";

export function UsageCounter() {
  const used = useUsageStore((s) => s.used);
  const limit = useUsageStore((s) => s.limit);
  const remaining = remainingMessages(used, limit);
  const pct = Math.min(100, (used / limit) * 100);
  const low = remaining <= Math.max(3, limit * 0.1);

  return (
    <div className="glass rounded-xl p-3 group-data-[collapsible=icon]:hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Zap className="h-3 w-3 text-primary" />
          <span className="text-[11px] font-medium text-foreground/90">Daily messages</span>
        </div>
        <span
          className={`text-[10px] font-mono ${low ? "text-amber-300" : "text-muted-foreground"}`}
        >
          {remaining}/{limit}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-[var(--gradient-primary)] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      {low ? (
        <Link
          to="/pricing"
          className="mt-2 block w-full rounded-lg bg-[var(--gradient-primary)] px-2 py-1.5 text-center text-[10px] font-medium text-primary-foreground hover:opacity-90"
        >
          Upgrade for unlimited
        </Link>
      ) : (
        <p className="mt-1.5 text-[10px] text-muted-foreground">Resets at midnight</p>
      )}
    </div>
  );
}
