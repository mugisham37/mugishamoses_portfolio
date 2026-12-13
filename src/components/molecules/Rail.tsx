import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/* dao rail: one sliver per card, width min(--key, 40vw / n), dark seams instead
   of gaps, frosted glass. The active sliver lights in the current accent. */
export function Rail({
  items,
  active,
  onSelect,
  className,
}: {
  items: { id: string; label: string }[];
  active: number;
  onSelect: (i: number) => void;
  className?: string;
}) {
  return (
    <nav
      aria-label="Projects"
      className={cn("glass flex h-full overflow-hidden rounded-md", className)}
      style={{ "--n": items.length } as CSSProperties}
    >
      {items.map((it, i) => (
        <button
          key={it.id}
          type="button"
          data-cursor="link"
          aria-label={it.label}
          aria-current={i === active ? "true" : undefined}
          onClick={() => onSelect(i)}
          className={cn(
            "relative flex h-full w-[min(clamp(42px,3.6vw,56px),calc(40vw/var(--n)))] items-center justify-center shadow-[var(--seam)] transition-colors duration-500 first:shadow-none",
            i === active ? "bg-[var(--accent)]/10 text-[color:var(--accent)]" : "text-mute hover:bg-bone/[.04] hover:text-bone",
          )}
        >
          <span className="mono-label [writing-mode:vertical-rl] rotate-180">{String(i + 1).padStart(2, "0")}</span>
          {/* lit edges on the active sliver */}
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-y-0 left-0 w-px bg-[var(--accent)] shadow-[0_0_14px_var(--accent)] transition-opacity duration-500",
              i === active ? "opacity-100" : "opacity-0",
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-y-0 right-0 w-px bg-[var(--accent)] shadow-[0_0_14px_var(--accent)] transition-opacity duration-500",
              i === active ? "opacity-100" : "opacity-0",
            )}
          />
        </button>
      ))}
    </nav>
  );
}
