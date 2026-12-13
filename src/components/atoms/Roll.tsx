import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/* Rowan's "Label Roll" / "Arrow Roll": two copies stacked in a clipped box; on
   hover of the nearest `.group` the pair slides one step with a slight overshoot. */
const AXIS = {
  y: {
    out: "group-hover:-translate-y-[115%] group-focus-visible:-translate-y-[115%]",
    in: "translate-y-[115%] group-hover:translate-y-0 group-focus-visible:translate-y-0",
  },
  x: {
    out: "group-hover:translate-x-[130%] group-focus-visible:translate-x-[130%]",
    in: "-translate-x-[130%] group-hover:translate-x-0 group-focus-visible:translate-x-0",
  },
  xy: {
    out: "group-hover:translate-x-[130%] group-hover:-translate-y-[130%] group-focus-visible:translate-x-[130%] group-focus-visible:-translate-y-[130%]",
    in: "-translate-x-[130%] translate-y-[130%] group-hover:translate-0 group-focus-visible:translate-0",
  },
} as const;

export function Roll({
  children,
  axis = "y",
  className,
}: {
  children: ReactNode;
  axis?: keyof typeof AXIS;
  className?: string;
}) {
  const t = "transition-transform duration-[550ms] ease-back motion-reduce:transition-none";
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <span className={cn("inline-flex", t, AXIS[axis].out)}>{children}</span>
      <span aria-hidden="true" className={cn("absolute inset-0 inline-flex", t, AXIS[axis].in)}>
        {children}
      </span>
    </span>
  );
}
