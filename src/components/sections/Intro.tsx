"use client";
import { useRef } from "react";
import { Button } from "@/components/atoms/Button";
import { Label } from "@/components/atoms/Label";
import { Script } from "@/components/atoms/Script";
import { useReveal } from "@/lib/useReveal";

/* D4 top: one centred serif statement over faint star dust, a yellow script word,
   and the single pink CTA of the page. */
export function Intro() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} aria-labelledby="intro-title" className="stars relative gutter py-[clamp(5rem,12vw,9rem)]">
      <Label className="absolute top-8 left-[var(--spacing-gutter)] text-bone/80">02 — About</Label>
      <h2 id="intro-title" className="mx-auto max-w-[24ch] text-center font-serif text-h1 text-balance">
        <span data-split className="block">I turn rough ideas into products that are fast, clear</span>
        <span data-reveal className="block">
          and <span className="whitespace-nowrap"><Script className="mx-[0.12em] inline-block -rotate-6 text-[1.25em]">a pleasure</Script> to use.</span>
        </span>
      </h2>
      <div data-reveal className="mt-10 flex justify-center">
        <Button href="/about" variant="accent" size="sm">
          Read about me
        </Button>
      </div>
    </section>
  );
}
