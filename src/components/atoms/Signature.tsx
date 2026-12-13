import { cn } from "@/lib/cn";

// shortcut: wordmark set in Herr Von Muellerhoff (OFL), swap for Moses' scanned signature as an SVG path when provided
/** The handwritten "Moses" wordmark. */
export function Signature({ className }: { className?: string }) {
  return (
    <span aria-label="Moses" role="img" className={cn("font-signature leading-none", className)}>
      Moses
    </span>
  );
}
