"use client";
import Image from "next/image";
import { useRef } from "react";
import { Icon } from "@/components/atoms/Icon";
import { Label } from "@/components/atoms/Label";
import { SectionHead } from "@/components/molecules/SectionHead";
import { steps } from "@/content/home";
import { useReveal } from "@/lib/useReveal";

/* D4 · How I Work: three photo cards, grey at rest; the hovered (or middle, at rest)
   card wakes to colour with a lilac rim, like the DAO colour pool. */
export function HowIWork() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} aria-labelledby="how-title" className="gutter border-t hairline py-[clamp(4rem,8vw,6rem)]">
      <SectionHead id="how-title" title="How I Work" sup={String(steps.length).padStart(2, "0")} sub="A simple process from brief to launch" />
      <ol className="group/list mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => {
          const lit = i === 1 ? "group-[:not(:hover)]/list:border-lilac group-[:not(:hover)]/list:shadow-[0_0_36px_-12px_var(--color-lilac)] [&_img]:group-[:not(:hover)]/list:filter-none" : "";
          return (
            <li
              key={s.n}
              data-reveal
              className={`group relative aspect-[4/3] overflow-hidden rounded-lg border border-line transition-[border-color,box-shadow] duration-500 hover:border-lilac hover:shadow-[0_0_36px_-12px_var(--color-lilac)] md:aspect-[5/4] ${lit}`}
            >
              <Image
                src={s.img}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover grey-work !brightness-[.6] transition-[filter,scale] duration-700 ease-out group-hover:scale-[1.04] group-hover:filter-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />
              <Label className="absolute top-4 left-4 text-bone">Step {s.n}</Label>
              <div className="absolute inset-x-4 bottom-4">
                <span className="flex size-10 items-center justify-center rounded-full bg-void/80 text-bone ring-1 ring-bone/15">
                  <Icon name={s.icon} className="size-[1.1rem]" />
                </span>
                <h3 className="mt-3 font-serif text-h3">{s.title}</h3>
                <p className="mt-1 text-small text-bone/70">{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
