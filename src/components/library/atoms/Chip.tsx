"use client";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/cn";

/** Filter chip (D12-03): off outline, on = filled bone with ×. */
export function Chip({ on, children, onClick, className }: { on?: boolean; children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full border px-3.5 mono-label text-[0.7rem] whitespace-nowrap transition-colors",
        on ? "border-bone bg-bone text-void" : "border-bone/30 text-bone/85 hover:border-bone/70",
        className,
      )}
    >
      {children}
      {on && <Icon name="close" className="size-3" />}
    </button>
  );
}

/** Segmented control: GRID/LIST/TABLE etc. */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex gap-1.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={o === value}
          onClick={() => onChange(o)}
          className={cn(
            "h-8 rounded-full border px-4 mono-label text-[0.7rem] transition-colors",
            o === value ? "border-bone bg-bone text-void" : "border-bone/25 text-bone/80 hover:border-bone/60",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
