"use client";
import { useEffect, useRef, useState } from "react";
import { Heading } from "@/components/atoms/Heading";
import { Label } from "@/components/atoms/Label";
import { experience } from "@/content/home";
import { cn } from "@/lib/cn";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useReveal } from "@/lib/useReveal";

/* D8 Journey: sticky title + the big year of the row in view; a lilac line fills
   down the timeline as you scroll, the dot rides its tip. */
export function Journey() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useReveal(root);

  useEffect(() => {
    const rows = root.current!.querySelectorAll<HTMLElement>("[data-row]");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.row))),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.fromTo("[data-fill]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-line]", start: "top 60%", end: "bottom 50%", scrub: 0.6 } });
    },
    { scope: root },
  );

  const year = experience[active].years.split(" – ")[0];

  return (
    <section ref={root} aria-labelledby="journey-title" className="gutter grid gap-10 border-t hairline py-[clamp(4rem,8vw,6rem)] md:grid-cols-[minmax(14rem,0.6fr)_2fr]">
      <div className="top-28 self-start md:sticky">
        <Heading id="journey-title" sup={String(experience.length).padStart(2, "0")} data-split>Journey</Heading>
        <Label className="mt-3 block text-bone/80">Work &amp; education</Label>
        <p aria-hidden className="mt-10 overflow-hidden font-serif text-[clamp(4rem,8vw,6.5rem)] leading-none max-md:hidden">
          <span key={year} className="block animate-[fade-up_.6s_var(--ease-out)]">{year}</span>
        </p>
      </div>
      <div data-line className="relative pl-8">
        <span aria-hidden className="absolute top-2 bottom-2 left-1 w-px bg-line" />
        <span aria-hidden data-fill className="absolute top-2 bottom-2 left-1 w-px origin-top bg-lilac">
          <span className="absolute -bottom-1.5 -left-[5px] size-[11px] rounded-full bg-lilac shadow-[0_0_14px_var(--color-lilac)]" />
        </span>
        <ol>
          {experience.map((r, i) => {
            const edu = r.kind.includes("education");
            return (
              <li
                key={r.role}
                data-row={i}
                data-reveal
                className={cn(
                  "grid gap-x-8 gap-y-2 border-b hairline py-5 [&_h3]:transition-colors [&_h3]:duration-500 last:border-0 md:grid-cols-[1.1fr_1fr_auto] md:items-center",
                  i === active && "[&_h3]:text-lilac",
                )}
              >
                <div>
                  <Label className="text-bone/80">{r.years}</Label>
                  <h3 className="mt-1 text-[1.15rem] text-bone">{r.role}</h3>
                  <p className="text-small text-mute">{r.org}</p>
                </div>
                <p className="text-small text-bone/75 md:border-l md:hairline md:pl-8">{r.note || "Graduated with honours."}</p>
                <span className="w-max rounded-full border border-bone/50 px-2.5 py-0.5 mono-label !text-[0.65rem] text-bone">{edu ? "Edu" : "Work"}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
