import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small mono uppercase label — the "data" voice. */
export function Label({ children, className, as: As = "span" }: { children: ReactNode; className?: string; as?: "span" | "p" | "div" }) {
  return <As className={cn("mono-label text-mute", className)}>{children}</As>;
}
