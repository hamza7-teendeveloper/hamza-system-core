import { Lock, Check, Sparkles, LayoutGrid } from "lucide-react";
import { AI_PROVIDERS, isLocked, resolveProvider, type AIProvider } from "@/lib/aiProviders";
import { AIAvatar } from "./AIAvatar";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";

/** Compact AI provider switcher — surfaces featured models, links to full directory. */
export function AISelector() {
  const activeChatId = useChatHistoryStore((s) => s.activeChatId);
  const chats = useChatHistoryStore((s) => s.chats);
  const setActiveModel = useChatHistoryStore((s) => s.setActiveModel);
  const createChat = useChatHistoryStore((s) => s.createChat);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const current = resolveProvider(activeChat?.model);

  const select = (modelTag: string) => {
    if (activeChatId) setActiveModel(activeChatId, modelTag);
    else createChat({ model: modelTag });
  };

  // Featured + always include the currently active model so users see selection state.
  const featured: AIProvider[] = AI_PROVIDERS.filter(
    (p) => p.featured || p.id === current.id,
  );

  return (
    <div className="space-y-1 px-1 group-data-[collapsible=icon]:hidden">
      {featured.map((p) => {
        const locked = isLocked(p);
        const active = current.id === p.id;
        return (
          <button
            key={p.id}
            onClick={() => !locked && select(p.modelTag)}
            disabled={locked}
            className={cn(
              "group/ai relative flex w-full items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 text-left transition-all duration-200",
              "hover:border-border hover:bg-white/[0.04]",
              active && "border-border bg-white/[0.05] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_30%,transparent)]",
              locked && "cursor-not-allowed opacity-60 hover:bg-transparent",
            )}
          >
            <AIAvatar provider={p} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-semibold text-foreground/95">
                  {p.name}
                </span>
                {p.tier !== "free" && (
                  <span
                    className={cn(
                      "rounded-sm px-1 py-px text-[8px] font-mono uppercase tracking-wider",
                      p.tier === "pro"
                        ? "bg-primary/15 text-primary"
                        : "bg-amber-400/15 text-amber-300",
                    )}
                  >
                    {p.tier}
                  </span>
                )}
              </div>
              <p className="truncate text-[10px] text-muted-foreground">{p.modelTag}</p>
            </div>
            {locked ? (
              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
            ) : active ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : null}
          </button>
        );
      })}

      <Link
        to="/assistants"
        className="mt-1 flex items-center justify-center gap-1.5 rounded-xl border border-border bg-white/[0.02] px-2 py-2 text-[11px] font-medium text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
      >
        <LayoutGrid className="h-3 w-3" />
        Browse all AI ({AI_PROVIDERS.length})
      </Link>

      <Link
        to="/pricing"
        className="flex items-center justify-center gap-1.5 rounded-xl border border-primary/30 bg-[var(--gradient-primary)]/10 px-2 py-2 text-[11px] font-medium text-primary hover:bg-[var(--gradient-primary)]/20"
      >
        <Sparkles className="h-3 w-3" />
        Unlock all models
      </Link>
    </div>
  );
}
