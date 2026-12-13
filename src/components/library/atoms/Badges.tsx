import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/cn";
import { accentOf, compact, freshness, groupOf, isoDate, pricingLabel } from "@/lib/library/format";

const tone = (accent: string) => ({ "--tone": `var(--color-${accent})` }) as CSSProperties;
const pill = "inline-flex h-6 items-center rounded-full border px-2.5 mono-label text-[0.68rem] whitespace-nowrap";

export function CategoryDot({ group, className }: { group: string | null; className?: string }) {
  return <span aria-hidden style={tone(accentOf(group))} className={cn("inline-block size-2 shrink-0 rounded-full bg-[color:var(--tone)]", className)} />;
}

export function CategoryChip({ group }: { group: string | null }) {
  const g = groupOf(group);
  if (!g) return null;
  return <span style={tone(g.accent)} className={cn(pill, "border-[color:var(--tone)] text-[color:var(--tone)]")}>{g.short}</span>;
}

export function PricingPill({ pricing }: { pricing: string | null }) {
  const l = pricingLabel(pricing);
  return l ? <span className={cn(pill, "border-bone/35 text-bone/90")}>{l}</span> : null;
}

const STATUS: Record<string, string> = { active: "ok", beta: "bone", waitlist: "bone", research: "bone", deprecated: "orange", dead: "orange" };
export function StatusPill({ status }: { status: string | null }) {
  if (!status || status === "unknown") return null;
  const a = STATUS[status] ?? "bone";
  return <span style={tone(a)} className={cn(pill, a === "bone" ? "border-bone/30 text-bone/80" : "border-[color:var(--tone)] text-[color:var(--tone)]")}>{status.toUpperCase()}</span>;
}

export function FreshDot({ verified, withLabel = false, state }: { verified: string | Date | null; withLabel?: boolean; state?: "fresh" | "aging" | "stale" }) {
  const f = state ?? freshness(verified);
  const d = isoDate(verified);
  const label = d ? `Verified ${d}` : "Unverified";
  return (
    <span className="inline-flex items-center gap-2 mono-label text-[0.68rem] text-bone/80" title={label}>
      <span aria-hidden className={cn("size-2 rounded-full", f === "fresh" ? "bg-ok" : f === "aging" ? "bg-orange" : "bg-mute")} />
      {withLabel ? label.toUpperCase() : <span className="sr-only">{label}</span>}
    </span>
  );
}

export function Stars({ n }: { n: number | string | null | undefined }) {
  const c = compact(n);
  return c ? (
    <span className="inline-flex items-center gap-1 mono-label text-[0.68rem] text-bone/85">
      <Icon name="star" className="size-3.5" />
      {c}
      <span className="sr-only">GitHub stars</span>
    </span>
  ) : null;
}

export function WarningStrip({ children, label = "Avoid" }: { children?: ReactNode; label?: string }) {
  return (
    <p role="note" className="flex items-start gap-3 border-l-2 border-orange bg-orange/[.06] px-3 py-2 text-sm text-bone/85">
      <span className="inline-flex shrink-0 items-center gap-1.5 mono-label text-[0.68rem] text-orange">
        <Icon name="warn" className="size-3.5" />
        {label}
      </span>
      {children && <span>{children}</span>}
    </p>
  );
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn("inline-flex h-6 min-w-6 items-center justify-center rounded-xs border border-bone/25 px-1.5 font-mono text-[0.7rem] text-bone/80", className)}>{children}</kbd>;
}

export function KindLabel({ children }: { children: ReactNode }) {
  return <span className="mono-label text-[0.68rem] text-bone/60">{children}</span>;
}
