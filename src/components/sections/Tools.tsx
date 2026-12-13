"use client";
import { useRef } from "react";
import { Label } from "@/components/atoms/Label";
import { SectionHead } from "@/components/molecules/SectionHead";
import { toolGroups } from "@/content/home";
import { useReveal } from "@/lib/useReveal";

const count = toolGroups.reduce((n, g) => n + g.tools.length, 0);

/* D5 · Tools: keycaps in four labelled clusters around a centred title. Hover/focus
   lights a key cyan and pops its tool name in a tag above it. */
export function Tools() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  const group = (side: "left" | "right") => (
    <div className="flex flex-col gap-8">
      {toolGroups.filter((g) => g.side === side).map((g, gi) => (
        <div key={g.label} className={gi % 2 ? "md:translate-x-[1.5rem]" : ""}>
          <Label className="mb-3 inline-block rounded-full border border-bone/30 px-2.5 py-1 !text-[0.62rem] text-bone">{g.label}</Label>
          <ul className="grid w-max grid-cols-3 gap-3">
            {g.tools.map((t) => (
              <li key={t.name} data-reveal>
                <span
                  tabIndex={0}
                  aria-label={t.name}
                  className="group relative flex size-10 items-center md:size-11 justify-center rounded-sm border border-bone/30 font-mono text-[1.05rem] text-bone outline-none transition-[border-color,box-shadow,color,transform] duration-300 hover:-translate-y-0.5 hover:border-cyan hover:text-cyan hover:shadow-[0_0_22px_-4px_var(--color-cyan)] focus-visible:border-cyan focus-visible:text-cyan"
                >
                  {t.key}
                  <span className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 translate-y-1 rounded-full border border-cyan bg-void px-2.5 py-1 mono-label !text-[0.6rem] whitespace-nowrap text-cyan opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    {t.name}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
  return (
    <section ref={root} aria-labelledby="tools-title" className="stars gutter border-t hairline py-[clamp(4rem,8vw,6rem)]">
      <div className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-12 md:grid-cols-[1fr_auto_1fr]">
        <div className="order-2 md:order-1 md:justify-self-start">{group("left")}</div>
        <SectionHead id="tools-title" title="Tools" sup={count} sub="What I build with" className="order-1 col-span-2 text-center md:order-2 md:col-span-1 [&_span]:text-center" />
        <div className="order-3 md:justify-self-end">{group("right")}</div>
      </div>
    </section>
  );
}
