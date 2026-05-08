import { Lock, Check, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { AIAvatar } from "./AIAvatar";
import { isLocked, resolveProvider, type AIProvider } from "@/lib/aiProviders";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";
import { cn } from "@/lib/utils";

/** Reusable card used in the assistants directory grid. */
export function AIProviderCard({ provider }: { provider: AIProvider }) {
  const activeChatId = useChatHistoryStore((s) => s.activeChatId);
  const chats = useChatHistoryStore((s) => s.chats);
  const setActiveModel = useChatHistoryStore((s) => s.setActiveModel);
  const createChat = useChatHistoryStore((s) => s.createChat);

  const active = chats.find((c) => c.id === activeChatId) ?? null;
  const current = resolveProvider(active?.model);
  const isActive = current.id === provider.id;
  const locked = isLocked(provider);

  const select = () => {
    if (locked) return;
    if (activeChatId) setActiveModel(activeChatId, provider.modelTag);
    else createChat({ model: provider.modelTag });
  };

  return (
    <div
      className={cn(
        "glass group relative overflow-hidden rounded-2xl p-4 transition-[transform,box-shadow,border-color] duration-200",
        "hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)] hover:border-primary/30",
        isActive && "ring-1 ring-primary/40",
      )}
    >
      {/* Accent glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40"
        style={{
          backgroundImage: `linear-gradient(135deg, ${provider.accentFrom}, ${provider.accentTo})`,
        }}
      />

      <div className="flex items-start gap-3">
        <AIAvatar provider={provider} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-display text-sm font-semibold">
              {provider.name}
            </h3>
            {provider.tier !== "free" && (
              <span
                className={cn(
                  "rounded-sm px-1 py-px text-[8px] font-mono uppercase tracking-wider",
                  provider.tier === "pro"
                    ? "bg-primary/15 text-primary"
                    : "bg-amber-400/15 text-amber-300",
                )}
              >
                {provider.tier}
              </span>
            )}
          </div>
          <p className="truncate text-[10px] font-mono text-muted-foreground">
            {provider.vendor} · {provider.modelTag}
          </p>
        </div>
        {locked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
        {!locked && isActive && <Check className="h-3.5 w-3.5 text-primary" />}
      </div>

      <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">
        {provider.description}
      </p>

      {provider.capabilities && provider.capabilities.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {provider.capabilities.slice(0, 3).map((c) => (
            <span
              key={c}
              className="rounded-md bg-white/[0.04] px-1.5 py-px text-[9px] font-medium text-muted-foreground"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        {locked ? (
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--gradient-primary)] px-2.5 py-1 text-[11px] font-medium text-primary-foreground"
          >
            <Sparkles className="h-3 w-3" /> Unlock
          </Link>
        ) : (
          <button
            onClick={select}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border border-border bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium transition-colors",
              "hover:bg-white/[0.07]",
              isActive && "border-primary/40 text-primary",
            )}
          >
            {isActive ? "Active" : "Use"}
            {!isActive && <ArrowRight className="h-3 w-3" />}
          </button>
        )}
        <Link
          to="/"
          className="text-[10px] font-mono text-muted-foreground hover:text-foreground"
        >
          open chat →
        </Link>
      </div>
    </div>
  );
}
