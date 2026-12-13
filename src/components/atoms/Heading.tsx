import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const SIZE = { display: "text-display", h1: "text-h1", h2: "text-h2", h3: "text-h3" } as const;

/** Condensed editorial serif with an optional superscript count/year ("Work¹⁴", "Arc²⁰²⁶"). */
export function Heading({
  children,
  sup,
  size = "h1",
  as: As = "h2",
  className,
  ...rest
}: {
  children: ReactNode;
  sup?: ReactNode;
  size?: keyof typeof SIZE;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
} & { id?: string; "data-split"?: boolean }) {
  return (
    <As {...rest} className={cn("font-serif font-normal text-balance", SIZE[size], className)}>
      {children}
      {sup !== undefined && (
        <sup className="relative top-[-0.05em] ml-[0.04em] align-top text-[0.36em] leading-none tracking-normal">
          {sup}
        </sup>
      )}
    </As>
  );
}
