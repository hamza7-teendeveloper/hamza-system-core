import { cn } from "@/lib/utils";
import type { AIProvider } from "@/lib/aiProviders";

type Size = "xs" | "sm" | "md" | "lg";

const SIZES: Record<Size, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-12 w-12 text-base",
};

export function AIAvatar({
  provider,
  size = "sm",
  className,
  pulse = false,
}: {
  provider: AIProvider;
  size?: Size;
  className?: string;
  pulse?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-xl font-display font-bold text-white shadow-[var(--shadow-soft)]",
        SIZES[size],
        className,
      )}
      style={{
        backgroundImage: `linear-gradient(135deg, ${provider.accentFrom}, ${provider.accentTo})`,
      }}
      aria-label={provider.name}
    >
      <span className="drop-shadow-sm">{provider.mark}</span>
      {pulse && (
        <span
          className="absolute inset-0 rounded-xl opacity-60 animate-ping"
          style={{ backgroundColor: provider.accentTo }}
        />
      )}
    </div>
  );
}
