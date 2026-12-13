"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, ViewTransition, type CSSProperties, type PointerEvent } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { Label } from "@/components/atoms/Label";
import { Roll } from "@/components/atoms/Roll";
import { Tag } from "@/components/atoms/Tag";
import { SectionHead } from "@/components/molecules/SectionHead";
import { CATEGORY_LABEL, projects, type Category, type Project } from "@/content/projects";
import { cn } from "@/lib/cn";
import { Flip } from "gsap/Flip";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";

// Flip is only needed here — registered locally so other pages don't ship it
gsap.registerPlugin(Flip);
import { useReveal } from "@/lib/useReveal";

const FILTERS: (Category | "all")[] = ["all", "web", "mobile", "design", "open-source"];
const PAGE = 8;
const pad = (n: number) => String(n).padStart(2, "0");
const accent = (p: Project) => ({ "--accent": `var(--color-${p.accent})` }) as CSSProperties;
const years = projects.map((p) => p.year);

/** Cover in colour: grey sources get their accent laid back in. */
function Colour({ p, sizes }: { p: Project; sizes: string }) {
  return (
    <>
      <Image src={p.cover.src} alt="" fill sizes={sizes} className="object-cover" />
      {p.tint && <div className="absolute inset-0 bg-[var(--accent)] opacity-80 mix-blend-color" />}
    </>
  );
}

/* D7 — catalogue of everything. List (DAO rows + floating colour preview) or grid
   (grey cards, colour lens on hover). Filters re-flow with FLIP; 8 per page. */
export function WorkIndex() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [view, setView] = useState<"list" | "grid">("list");
  const [shown, setShown] = useState(PAGE);
  const [hover, setHover] = useState<Project | null>(null);
  useReveal(root);

  const list = projects.filter((p) => filter === "all" || p.category === filter);
  const visible = list.slice(0, shown);

  // capture positions before the re-render, animate from them after it
  const change = (fn: () => void) => {
    flipState.current = reducedMotion() ? null : Flip.getState(root.current!.querySelectorAll("[data-flip]"));
    fn();
  };
  useGSAP(
    () => {
      if (!flipState.current) return;
      Flip.from(flipState.current, {
        duration: 0.7,
        ease: "expo.out",
        absolute: true,
        nested: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.04 }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.3 }),
      });
      flipState.current = null;
    },
    { dependencies: [filter, view, shown], scope: root },
  );

  function trail(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const box = root.current!.getBoundingClientRect();
    gsap.to(preview.current, { x: e.clientX - box.left, y: e.clientY - box.top, duration: 0.7, ease: "expo.out" });
  }
  function show(p: Project | null) {
    if (p) setHover(p);
    gsap.to(preview.current, { autoAlpha: p ? 1 : 0, scale: p ? 1 : 0.85, rotate: p ? -4 : 0, duration: 0.45, ease: "expo.out" });
  }
  function lens(e: PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--lx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--ly", `${e.clientY - r.top}px`);
  }

  return (
    <section ref={root} aria-labelledby="all-title" onPointerMove={trail} className="relative gutter pt-28 pb-20 md:pt-32">
      <SectionHead
        as="h1"
        id="all-title"
        title="All Work"
        sup={pad(projects.length)}
        sub={`Everything I've designed & built · ${Math.min(...years)} — ${Math.max(...years)}`}
        aside={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <Tag key={f} as="button" selected={filter === f} onClick={() => change(() => { setFilter(f); setShown(PAGE); })}>
                  {f === "all" ? "All" : CATEGORY_LABEL[f]}
                </Tag>
              ))}
            </div>
            <div role="group" aria-label="Layout" className="flex rounded-full border border-bone/25 p-0.5">
              {(["list", "grid"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  data-cursor="link"
                  onClick={() => view !== v && change(() => setView(v))}
                  className={cn("h-8 rounded-full px-4 mono-label transition-colors duration-300", view === v ? "bg-bone text-void" : "text-bone/70 hover:text-bone")}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {view === "list" ? (
        <ul className="mt-10 border-t hairline" onPointerLeave={() => show(null)}>
          {visible.map((p) => (
            <li key={p.slug} data-flip data-flip-id={p.slug} style={accent(p)}>
              <Link
                href={`/work/${p.slug}`}
                data-cursor="view"
                onPointerEnter={() => show(p)}
                onFocus={() => show(p)}
                onBlur={() => show(null)}
                className="group relative grid grid-cols-[2.5rem_5.5rem_1fr_auto] items-center gap-x-4 border-b hairline py-3 outline-none transition-[background-color,border-color] duration-500 hover:bg-[color-mix(in_oklab,var(--accent)_6%,transparent)] focus-visible:bg-surface md:grid-cols-[4rem_7.5rem_1.4fr_1fr_5rem_auto] md:gap-x-6 md:px-3"
              >
                <span className="flex items-center gap-2 font-sans text-[1.05rem] tabular-nums text-bone/80">
                  <span className="h-0.5 w-0 bg-[var(--accent)] transition-[width] duration-500 ease-out group-hover:w-3 group-focus-visible:w-3" />
                  {pad(projects.indexOf(p) + 1)}
                </span>
                <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
                  <span className="relative block aspect-[16/9] overflow-hidden rounded-xs border border-line">
                    <Image src={p.cover.src} alt="" fill sizes="120px" className="grey-work !brightness-[.8] object-cover transition-[filter] duration-500 group-hover:!brightness-100 group-hover:filter-none" />
                  </span>
                </ViewTransition>
                <span className="min-w-0">
                  <span className="block truncate text-small text-bone/60">{p.blurb}</span>
                  <span className="block text-[1.2rem] text-bone">{p.title}</span>
                </span>
                <span className="hidden mono-label text-bone/80 md:block">
                  {CATEGORY_LABEL[p.category]} · {p.stack[0]}
                </span>
                <span className="hidden mono-label text-bone/80 md:block">{p.year}</span>
                <span className="flex size-9 items-center justify-center rounded-full border border-bone/30 transition-colors duration-300 group-hover:border-bone group-hover:bg-bone group-hover:text-void">
                  <Roll axis="xy"><Icon name="arrow-up-right" className="size-3.5" /></Roll>
                </span>
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xs border border-[color:var(--accent)] opacity-0 shadow-[0_0_30px_-12px_var(--accent)] transition-opacity duration-500 group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.slug} data-flip data-flip-id={p.slug} style={accent(p)}>
              <Link
                href={`/work/${p.slug}`}
                data-cursor="view"
                onPointerMove={lens}
                onPointerEnter={lens}
                className="group relative block overflow-hidden rounded-md border border-line bg-surface outline-none transition-[border-color,box-shadow] duration-500 [--lit:0px] hover:border-[color:var(--accent)] hover:shadow-[0_0_50px_-16px_var(--accent)] hover:[--lit:260px] focus-visible:border-[color:var(--accent)] focus-visible:[--lit:2400px]"
              >
                <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
                  <span className="relative block aspect-[4/3]">
                    <Image src={p.cover.src} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="grey-work object-cover" />
                    <span aria-hidden className="lens absolute inset-0 opacity-0 transition-[opacity,--lit] duration-[400ms,1150ms] group-hover:opacity-100 group-focus-visible:opacity-100">
                      <Colour p={p} sizes="(min-width:1024px) 33vw, 50vw" />
                    </span>
                  </span>
                </ViewTransition>
                <span className="absolute top-3 left-3 translate-y-1 opacity-0 transition-[opacity,translate] duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Tag tone="var(--accent)" className="bg-void/70">{CATEGORY_LABEL[p.category]} · {p.stack[0]}</Tag>
                </span>
                <span className="flex items-baseline justify-between gap-4 px-3 py-2.5">
                  <span className="text-bone">{p.title}</span>
                  <span className="mono-label text-bone/70">{p.year}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {list.length === 0 && <p className="py-16 text-center text-mute">Nothing here yet.</p>}

      <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Label aria-live="polite">
          Showing {visible.length} of {list.length}
        </Label>
        {shown < list.length && (
          <Button variant="outline" size="sm" arrow="arrow-down" arrowStyle="inline" onClick={() => change(() => setShown((n) => n + PAGE))}>
            Load more
          </Button>
        )}
      </div>

      {/* list view: colour preview trailing the pointer (D7 top) */}
      <div
        ref={preview}
        aria-hidden
        style={hover ? accent(hover) : undefined}
        className={cn(
          "pointer-events-none invisible absolute top-0 left-0 z-20 -mt-24 ml-10 hidden aspect-[4/3] w-[clamp(12rem,18vw,16rem)] overflow-hidden rounded-md border border-[color:var(--accent)]/60 opacity-0 shadow-[0_0_60px_-10px_var(--accent)]",
          view === "list" && "md:block",
        )}
      >
        {hover && <Colour p={hover} sizes="260px" />}
      </div>
    </section>
  );
}
