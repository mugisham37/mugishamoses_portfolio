"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { Tag } from "@/components/atoms/Tag";
import { SectionHead } from "@/components/molecules/SectionHead";
import { experience, type ExpKind } from "@/content/home";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReveal } from "@/lib/useReveal";

const FILTERS = ["all", "engineering", "design", "leadership"] as const;

/* D4 · Experience: catalogue rows (DAO). Hovered row gets a lilac underline and a
   floating preview that trails the pointer; education carries an EDU chip. */
export function Experience() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  useReveal(root);

  useGSAP(() => () => gsap.killTweensOf(preview.current), { scope: root });
  // handlers only: refs are read on pointer events, never during render
  function move(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const box = root.current!.getBoundingClientRect();
    gsap.to(preview.current, { x: e.clientX - box.left, y: e.clientY - box.top, duration: 0.6, ease: "expo.out" });
  }
  function show(on: boolean) {
    gsap.to(preview.current, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.85, duration: 0.4, ease: "expo.out" });
  }

  const visible = (k: ExpKind[]) => filter === "all" || k.includes(filter) || k.includes("education");

  return (
    <section ref={root} aria-labelledby="exp-title" onPointerMove={move} className="relative gutter border-t hairline py-[clamp(4rem,8vw,6rem)]">
      <SectionHead
        id="exp-title"
        title="Experience"
        sup={String(experience.length + 1).padStart(2, "0")}
        aside={
          <div role="group" aria-label="Filter experience" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Tag key={f} as="button" selected={filter === f} onClick={() => setFilter(f)}>
                {f}
              </Tag>
            ))}
          </div>
        }
      />
      <ul className="mt-8 border-t hairline" onPointerLeave={() => show(false)}>
        {experience.map((r) => {
          const on = visible(r.kind);
          const edu = r.kind.includes("education");
          return (
            <li
              key={r.role}
              data-reveal
              onPointerEnter={() => show(!edu)}
              className={`group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b hairline py-3.5 [&>*]:transition-opacity [&>*]:duration-500 md:grid-cols-[8.5rem_1.5fr_0.8fr_1.6fr_auto] md:py-3 ${on ? "" : "[&>*]:opacity-25"}`}
            >
              <span className="mono-label text-bone/80">{r.years}</span>
              <span className="col-start-1 flex items-center md:col-start-auto gap-2.5 font-serif text-[1.35rem] leading-tight">
                {edu && <span className="rounded-full border border-bone/50 px-2 py-0.5 mono-label !text-[0.62rem]">Edu</span>}
                {r.role}
              </span>
              <span className="col-start-1 text-small text-bone/60 md:col-start-auto">{r.org}</span>
              <span className="hidden text-small text-bone/70 md:block">{r.note}</span>
              <span className="col-start-2 row-span-3 row-start-1 flex size-9 items-center justify-center rounded-full border border-bone/30 transition-colors duration-300 group-hover:border-bone group-hover:bg-bone group-hover:text-void md:col-start-auto md:row-span-1 md:row-start-auto">
                <Icon name="arrow-up-right" className="size-3.5" />
              </span>
              <span aria-hidden className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-lilac transition-transform duration-700 ease-out group-hover:scale-x-100" />
            </li>
          );
        })}
      </ul>
      <div
        ref={preview}
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 z-10 -mt-14 ml-6 hidden w-44 overflow-hidden rounded-sm opacity-0 shadow-[0_10px_40px_-10px_var(--color-lilac)] ring-1 ring-lilac/40 md:block"
      >
        {/* shortcut: one shared preview image; give each role its own when real projects exist */}
        <Image src="/home/exp-preview.webp" alt="" width={234} height={144} className="w-full" />
      </div>
      <div data-reveal className="mt-10 flex justify-center">
        {/* shortcut: /cv.pdf not provided yet — drop the file into public/ */}
        <Button href="/cv.pdf" variant="outline" size="sm" arrow="arrow-down" arrowStyle="inline" download>
          Download CV
        </Button>
      </div>
    </section>
  );
}
