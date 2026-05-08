import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  Code2,
  Globe,
  PenLine,
  Image as ImageIcon,
  Video,
  Zap,
  Briefcase,
  LayoutGrid,
} from "lucide-react";
import {
  AI_CATEGORIES,
  AI_PROVIDERS,
  searchProviders,
  type AICategory,
  type AICategoryMeta,
} from "@/lib/aiProviders";
import { AIProviderCard } from "@/components/AIProviderCard";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assistants")({
  component: AssistantsPage,
  head: () => ({
    meta: [
      { title: "AI Assistants — HAMZA.SYS v5" },
      {
        name: "description",
        content:
          "Browse 20+ AI assistants across general, coding, research, writing, image, video, productivity and business categories.",
      },
    ],
  }),
});

const ICONS: Record<AICategoryMeta["icon"], React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Code2,
  Globe,
  PenLine,
  Image: ImageIcon,
  Video,
  Zap,
  Briefcase,
};

type Filter = "all" | AICategory;

function AssistantsPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const base =
      filter === "all"
        ? AI_PROVIDERS
        : AI_PROVIDERS.filter((p) => p.category === filter);
    return searchProviders(query, base);
  }, [query, filter]);

  const counts = useMemo(() => {
    const m = new Map<Filter, number>();
    m.set("all", AI_PROVIDERS.length);
    AI_CATEGORIES.forEach((c) =>
      m.set(c.id, AI_PROVIDERS.filter((p) => p.category === c.id).length),
    );
    return m;
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          <Sparkles className="h-3 w-3 text-primary" /> Assistant directory
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight">
          <span className="text-gradient">{AI_PROVIDERS.length}+</span> AI
          assistants, one workspace
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Switch between leading models and specialized agents. Your memory and
          chat history stay synced across every assistant.
        </p>
      </div>

      {/* Search */}
      <div className="glass mb-4 flex items-center gap-2 rounded-xl px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search assistants, vendors, capabilities…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="rounded-md px-2 py-0.5 text-[10px] font-mono text-muted-foreground hover:bg-white/[0.05]"
          >
            clear
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="mb-6 flex flex-wrap gap-1.5">
        <CategoryChip
          icon={LayoutGrid}
          label="All"
          count={counts.get("all") ?? 0}
          active={filter === "all"}
          onClick={() => setFilter("all")}
        />
        {AI_CATEGORIES.map((c) => {
          const Icon = ICONS[c.icon];
          return (
            <CategoryChip
              key={c.id}
              icon={Icon}
              label={c.label}
              count={counts.get(c.id) ?? 0}
              active={filter === c.id}
              onClick={() => setFilter(c.id)}
            />
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">
            No assistants match{" "}
            <span className="font-mono text-foreground">"{query}"</span>.
          </p>
        </div>
      ) : filter === "all" && !query ? (
        // Grouped by category when browsing the full library
        <div className="space-y-10">
          {AI_CATEGORIES.map((c) => {
            const items = AI_PROVIDERS.filter((p) => p.category === c.id);
            if (items.length === 0) return null;
            const Icon = ICONS[c.icon];
            return (
              <section key={c.id}>
                <div className="mb-3 flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-sm font-semibold uppercase tracking-wider">
                    {c.label}
                  </h2>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    · {items.length}
                  </span>
                  <span className="ml-2 truncate text-xs text-muted-foreground">
                    {c.description}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((p) => (
                    <AIProviderCard key={p.id} provider={p} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <AIProviderCard key={p.id} provider={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({
  icon: Icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200",
        active
          ? "border-primary/40 bg-[var(--gradient-primary)]/15 text-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_25%,transparent)]"
          : "border-border bg-white/[0.02] text-muted-foreground hover:border-primary/20 hover:bg-white/[0.05] hover:text-foreground",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
      <span
        className={cn(
          "rounded-full px-1.5 py-px text-[9px] font-mono",
          active ? "bg-primary/20 text-primary" : "bg-white/[0.05] text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );
}
