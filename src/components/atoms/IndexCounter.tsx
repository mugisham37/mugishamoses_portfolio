import { cn } from "@/lib/cn";

/** Big index "03 / 14" (DAO card index, D1 panel 06). */
export function IndexCounter({ current, total, className }: { current: number; total: number; className?: string }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className={cn("inline-flex items-baseline gap-2 font-sans tabular-nums", className)}>
      <span className="text-[clamp(2.5rem,4.4vw,4rem)] leading-none font-semibold tracking-[-0.03em]">{pad(current)}</span>
      <span className="text-[clamp(1.1rem,1.8vw,1.6rem)] text-mute">/ {pad(total)}</span>
    </span>
  );
}
