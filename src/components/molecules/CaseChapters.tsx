"use client";
import { useEffect, useState } from "react";
import type { Chapter } from "@/content/cases";
import { cn } from "@/lib/cn";

/* D6 chapters: sticky numbered index on the left (active one gets the accent dash),
   chapter text on the right; the highlight phrase gets a hand-drawn yellow underline. */
export function CaseChapters({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(chapters[0].id);

  // keep the active phone tab in view as chapters change
  useEffect(() => {
    document.querySelector(`[data-tab="${active}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as Chapter["id"])),
      { rootMargin: "-45% 0px -50% 0px" }, // a thin band at mid-screen decides the active chapter
    );
    chapters.forEach((c) => io.observe(document.getElementById(c.id)!));
    return () => io.disconnect();
  }, [chapters]);

  return (
    <div className="grid gap-10 md:grid-cols-[12rem_1fr] lg:gap-16">
      {/* phone (D10 · 03): sticky, swipeable tab row under the header */}
      <nav aria-label="Chapters" className="sticky top-[4.5rem] z-10 -mx-[var(--spacing-gutter)] bg-void/90 backdrop-blur-md md:hidden">
        <ol className="flex gap-6 overflow-x-auto border-b hairline px-[var(--spacing-gutter)] [scrollbar-width:none]">
          {chapters.map((c, i) => (
            <li key={c.id} className="shrink-0">
              <a
                href={`#${c.id}`}
                data-tab={c.id}
                aria-current={active === c.id ? "step" : undefined}
                className={cn("block border-b-2 py-3 font-mono text-[0.8rem] uppercase tracking-[0.06em] transition-colors duration-300", active === c.id ? "border-[var(--accent)] text-bone" : "border-transparent text-mute")}
              >
                <span className={active === c.id ? "text-[var(--accent)]" : ""}>{String(i + 1).padStart(2, "0")}</span> {c.id}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <nav aria-label="Chapters" className="top-28 self-start max-md:hidden md:sticky">
        <ol className="border-r hairline pr-6">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                data-cursor="link"
                aria-current={active === c.id ? "step" : undefined}
                className={cn("group flex items-center gap-3 py-1.5 font-mono text-[0.9rem] uppercase tracking-[0.06em] transition-colors duration-300", active === c.id ? "text-bone" : "text-mute hover:text-bone")}
              >
                <span className={cn("h-0.5 bg-[var(--accent)] transition-[width] duration-500 ease-out", active === c.id ? "w-6" : "w-0")} />
                <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {c.id}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="flex flex-col gap-[clamp(3rem,8vw,6rem)]">
        {chapters.map((c) => {
          const [before, after] = c.highlight ? c.body.split(c.highlight) : [c.body, undefined];
          return (
            <article key={c.id} id={c.id} className="scroll-mt-40 md:scroll-mt-28">
              <h2 data-split className="mt-2 font-serif text-h2 md:mt-0">{c.title}</h2>
              <p data-reveal className="mt-4 max-w-[60ch] text-body text-bone/80">
                {before}
                {c.highlight && (
                  <>
                    <mark className="scribble bg-transparent text-bone">{c.highlight}</mark>
                    {after}
                  </>
                )}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
