import { cn } from "@/lib/cn";

/** Green "available" dot with a slow pulse + mono label. */
export function StatusDot({ children = "Available for work", className }: { children?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 mono-label text-bone", className)}>
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-ok/60 [animation-duration:2.4s]" />
        <span className="relative size-2 rounded-full bg-ok" />
      </span>
      {children}
    </span>
  );
}
