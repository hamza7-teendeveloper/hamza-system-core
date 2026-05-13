import { cn } from "@/lib/utils";

/** Compact animated waveform used during voice recording / speaking. */
export function VoiceWave({ active, className }: { active: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-[2px]", className)} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={cn(
            "block w-[2px] rounded-full bg-current transition-[height,opacity] duration-200",
            active ? "opacity-90" : "opacity-30",
          )}
          style={{
            height: active ? `${6 + ((i * 5) % 10)}px` : "4px",
            animation: active ? `voiceBar 900ms ${i * 90}ms ease-in-out infinite` : undefined,
          }}
        />
      ))}
      <style>{`
        @keyframes voiceBar {
          0%, 100% { transform: scaleY(0.4); }
          50%      { transform: scaleY(1.4); }
        }
      `}</style>
    </div>
  );
}
