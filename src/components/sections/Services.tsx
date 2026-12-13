"use client";
import { useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/atoms/Icon";
import { Roll } from "@/components/atoms/Roll";
import { Label } from "@/components/atoms/Label";
import { StatusDot } from "@/components/atoms/StatusDot";
import { SectionHead } from "@/components/molecules/SectionHead";
import { ServiceSheet } from "@/components/molecules/ServiceSheet";
import { payVia, services } from "@/content/home";
import { useReveal } from "@/lib/useReveal";

/* D4 · Services: four glass cards; hover lights a card in its own accent (first is
   lit at rest like the design); the arrow opens the D9-02 bottom sheet. */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  useReveal(root);
  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="gutter scroll-mt-24 border-t hairline py-[clamp(4rem,8vw,6rem)]">
      <SectionHead
        id="services-title"
        title="Services"
        sup={String(services.length).padStart(2, "0")}
        sub="Ways to work together"
        aside={<StatusDot>Available for work · Q1 2027</StatusDot>}
      />
      <ul className="group/list mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <li key={s.id} data-reveal style={{ "--accent": s.accent } as CSSProperties}>
            <button
              type="button"
              data-cursor="view"
              data-cursor-label="Details"
              onClick={() => setOpen(i)}
              className={
                "group relative flex h-full min-h-[14.5rem] w-full flex-col rounded-lg border border-line bg-surface/50 p-5 text-left transition-[border-color,box-shadow,background-color] duration-500 ease-out " +
                "hover:border-[color:var(--accent)] hover:bg-surface hover:shadow-[0_0_34px_-10px_var(--accent),inset_0_0_24px_-14px_var(--accent)] focus-visible:border-[color:var(--accent)] " +
                (i === 0 ? "border-[color:var(--accent)] shadow-[0_0_34px_-10px_var(--accent)] group-hover/list:[&:not(:hover)]:border-line group-hover/list:[&:not(:hover)]:shadow-none" : "")
              }
            >
              <Label className="text-bone/80">{String(i + 1).padStart(2, "0")}</Label>
              <Icon name={s.icon} className="mt-3 size-9 text-bone transition-colors duration-500 group-hover:text-[color:var(--accent)]" />
              <h3 className="mt-4 font-serif text-h3">{s.title}</h3>
              <p className="mt-2 max-w-[26ch] text-small text-bone/60">{s.blurb}</p>
              <span className="mt-auto flex items-end justify-between pt-6">
                <Label className="text-bone">{s.price}</Label>
                <span aria-hidden className="flex size-9 items-center justify-center rounded-full border border-bone/30 transition-colors duration-300 group-hover:border-bone group-hover:bg-bone group-hover:text-void">
                  <Roll axis="xy"><Icon name="arrow-up-right" className="size-3.5" /></Roll>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Label as="p" className="mt-8 text-center">
        Pay via <span className="ml-3 text-bone/80">{payVia.join(" · ")}</span>
      </Label>
      <ServiceSheet service={services[open] ?? null} index={open} onClose={() => setOpen(-1)} />
    </section>
  );
}
