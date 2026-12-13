import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Hand-written accent word (Rowan's yellow script). Use at most twice per screen. */
export function Script({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-hand text-yellow leading-none", className)}>{children}</span>;
}
