"use client";
import { useRef, useState } from "react";
import { IconButton } from "@/components/atoms/IconButton";
import { Label } from "@/components/atoms/Label";
import { testimonials } from "@/content/home";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useReveal } from "@/lib/useReveal";

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

/* D5 · Kind words: a giant yellow quote mark, one quote at a time; arrows/keys swap
   it with a short masked rise. */
export function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useReveal(root);
  const t = testimonials[i];

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.from(body.current!.children, { yPercent: 30, autoAlpha: 0, duration: 0.8, stagger: 0.06 });
    },
    { dependencies: [i], scope: root },
  );

  const go = (d: number) => setI((v) => (v + d + testimonials.length) % testimonials.length);

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Kind words"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="gutter border-t hairline py-[clamp(3.5rem,7vw,5rem)]"
    >
      <Label className="text-bone">Kind words</Label>
      <div className="mt-6 grid gap-6 md:grid-cols-[auto_1fr_auto] md:items-end">
        <span aria-hidden data-reveal className="self-start font-serif text-[clamp(5rem,9vw,8rem)] leading-[0.8] text-yellow">“</span>
        <div ref={body} aria-live="polite" className="min-h-[11rem]">
          <blockquote className="max-w-[34ch] font-serif text-[clamp(1.7rem,3.2vw,2.6rem)] leading-[1.08] text-balance">{t.quote}</blockquote>
          <p className="mt-6 flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-surface-2 mono-label !text-[0.62rem] text-bone">{initials(t.name)}</span>
            <Label className="text-bone/80">
              {t.name} · {t.role}
            </Label>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Label className="mr-2 tabular-nums text-bone">
            {String(i + 1).padStart(2, "0")} <span className="text-mute">/ {String(testimonials.length).padStart(2, "0")}</span>
          </Label>
          <IconButton icon="arrow-left" label="Previous testimonial" size="sm" onClick={() => go(-1)} />
          <IconButton icon="arrow-right" label="Next testimonial" size="sm" onClick={() => go(1)} />
        </div>
      </div>
    </section>
  );
}
