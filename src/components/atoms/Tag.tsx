import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Filter/meta pill (D1 "04"). `tone` tints an outlined tag with a project accent. */
export function Tag({
  children,
  selected = false,
  tone,
  as: As = "span",
  className,
  ...rest
}: {
  children: ReactNode;
  selected?: boolean;
  tone?: string;
  as?: "span" | "button";
  className?: string;
} & Record<string, unknown>) {
  return (
    <As
      {...rest}
      {...(As === "button" && { type: "button", "aria-pressed": selected, "data-cursor": "link" })}
      style={tone ? ({ "--tone": tone } as CSSProperties) : undefined}
      className={cn(
        "inline-flex h-8 items-center rounded-full border px-4 mono-label whitespace-nowrap transition-colors duration-300",
        selected
          ? "border-bone bg-bone text-void"
          : tone
            ? "border-[color:var(--tone)] text-[color:var(--tone)] shadow-[0_0_18px_-6px_var(--tone)]"
            : "border-bone/25 text-bone/80 hover:border-bone/60 hover:text-bone",
        className,
      )}
    >
      {children}
    </As>
  );
}
