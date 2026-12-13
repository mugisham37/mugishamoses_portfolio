"use client";
import { useRef, type ComponentPropsWithoutRef } from "react";
import { useReveal } from "@/lib/useReveal";

/** Server-friendly wrapper: runs the scroll reveals ([data-split], [data-reveal]) inside it. */
export function Reveal(props: ComponentPropsWithoutRef<"div">) {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return <div ref={root} {...props} />;
}
