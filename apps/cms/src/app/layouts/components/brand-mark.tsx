import { cn } from "@/lib/utils";

/** Logo: a half sun on the horizon. */
export function BrandMark({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill={dark ? "#0E3B36" : "#185a51"} />
        <path d="M6 22h20" stroke="#FFB547" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M10 22a6 6 0 0 1 12 0" fill="#FFB547" />
      </svg>
      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-tight",
          dark ? "text-foreground" : "text-white",
        )}
      >
        StandUp
      </span>
    </span>
  );
}
