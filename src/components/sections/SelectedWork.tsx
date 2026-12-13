"use client";
import { useCallback, useMemo, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { IndexCounter } from "@/components/atoms/IndexCounter";
import { Label } from "@/components/atoms/Label";
import { Roll } from "@/components/atoms/Roll";
import { Tag } from "@/components/atoms/Tag";
import { ProjectCard } from "@/components/molecules/ProjectCard";
import { Rail } from "@/components/molecules/Rail";
import { CATEGORY_LABEL, projects, type Category } from "@/content/projects";
import { cn } from "@/lib/cn";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";
import Link from "next/link";

const FILTERS: (Category | "all")[] = ["all", "web", "mobile", "design", "open-source"];
const pad = (n: number) => String(n).padStart(2, "0");

/* D3 · the must-have: vertical scroll drives the strip sideways while the section
   is pinned (desktop). Phones and reduced motion get a native swipe carousel with
   snap. The card nearest the centre is "in focus": colour, accent, rail, info bar. */
export function SelectedWork() {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const pinned = useMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)", false);

  const list = useMemo(() => (filter === "all" ? projects : projects.filter((p) => p.category === filter)), [filter]);
  const current = list[Math.min(active, list.length - 1)];
  const years = projects.map((p) => p.year);

  /** where the strip must be (px of travel) to centre card i */
  const offsetFor = useCallback((i: number) => {
    const card = track.current?.children[i] as HTMLElement | undefined;
    const vp = viewport.current;
    if (!card || !vp) return 0;
    return card.offsetLeft + card.offsetWidth / 2 - vp.clientWidth / 2;
  }, []);

  /** focus = the card whose centre is nearest the viewport centre */
  const focusFrom = useCallback((travel: number) => {
    const vp = viewport.current;
    const cards = track.current?.children;
    if (!vp || !cards) return;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i] as HTMLElement;
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - travel - vp.clientWidth / 2);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    setActive(best);
  }, []);

  useGSAP(
    () => {
      setActive(0);
      const vp = viewport.current!;
      const tr = track.current!;
      if (!pinned) {
        // native carousel: focus from scrollLeft
        const onScroll = () => {
          focusFrom(vp.scrollLeft);
          setProgress(vp.scrollLeft / Math.max(1, vp.scrollWidth - vp.clientWidth));
        };
        vp.scrollLeft = 0;
        onScroll();
        vp.addEventListener("scroll", onScroll, { passive: true });
        return () => vp.removeEventListener("scroll", onScroll);
      }

      const distance = () => Math.max(0, tr.scrollWidth - vp.clientWidth);
      const tween = gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setProgress(self.progress);
            focusFrom(self.progress * distance());
          },
        },
      });
      st.current = tween.scrollTrigger ?? null;

      // drag with the mouse: dragging left = scrolling forward (1px of travel = 1px of scroll)
      let drag: { x: number; y: number } | null = null;
      const down = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag = { x: e.clientX, y: scrollY };
      };
      const move = (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 4) vp.dataset.dragging = "true";
        scrollTo({ top: drag.y - dx * 1.4 });
      };
      const up = () => {
        drag = null;
        requestAnimationFrame(() => delete vp.dataset.dragging);
      };
      // a drag must not also count as a click on the card under it
      const click = (e: MouseEvent) => {
        if (vp.dataset.dragging) e.preventDefault();
      };
      vp.addEventListener("pointerdown", down);
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      vp.addEventListener("click", click, true);
      return () => {
        vp.removeEventListener("pointerdown", down);
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        vp.removeEventListener("click", click, true);
        st.current = null;
      };
    },
    { scope: root, dependencies: [pinned, list], revertOnUpdate: true },
  );

  /** bring card i to the centre — rail clicks, keyboard focus */
  const goTo = useCallback(
    (i: number) => {
      const smooth = matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto";
      const t = st.current;
      if (pinned && t) {
        const distance = t.end - t.start;
        const travel = Math.min(Math.max(offsetFor(i), 0), distance);
        scrollTo({ top: t.start + travel, behavior: smooth });
      } else viewport.current?.scrollTo({ left: offsetFor(i), behavior: smooth });
    },
    [pinned, offsetFor],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = Math.min(Math.max(active + (e.key === "ArrowRight" ? 1 : -1), 0), list.length - 1);
    (track.current?.children[next]?.querySelector("a") as HTMLElement | null)?.focus({ preventScroll: true });
    goTo(next);
  };

  return (
    <section
      ref={root}
      id="work"
      aria-labelledby="work-title"
      className="relative bg-void"
      style={{ "--accent": `var(--color-${current.accent})` } as CSSProperties}
    >
      <div className="flex h-svh min-h-[680px] flex-col pt-28 pb-6 max-md:h-auto max-md:min-h-0 max-md:py-24">
        {/* title + filters (D3) */}
        <div className="gutter flex flex-wrap items-end justify-between gap-6">
          <div>
            <Heading as="h2" size="h1" sup={pad(list.length)} className="leading-[0.85]">
              <span id="work-title">Work</span>
            </Heading>
            <Label className="mt-4 block !text-[0.8125rem] text-bone/70">
              Selected projects · {Math.min(...years)} — {Math.max(...years)}
            </Label>
          </div>
          <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2.5 max-md:-mx-1 max-md:flex-nowrap max-md:overflow-x-auto max-md:px-1 max-md:pb-1">
            {FILTERS.map((f) => (
              <Tag key={f} as="button" selected={filter === f} onClick={() => { setFilter(f); setActive(0); }}>
                {f === "all" ? "All" : CATEGORY_LABEL[f]}
              </Tag>
            ))}
          </div>
        </div>

        {/* the strip */}
        <div
          ref={viewport}
          data-cursor="drag"
          onKeyDown={onKey}
          className={cn(
            "relative mt-16 min-h-0 flex-1 select-none max-md:mt-12 md:[container-type:size]",
            !pinned && "snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}
        >
          <ul
            ref={track}
            key={filter}
            className="flex h-full w-max items-end gap-6 px-[var(--spacing-gutter)] will-change-transform max-md:gap-4 [&>li]:animate-[fade-up_.6s_var(--ease-out)_both]"
          >
            {list.map((p, i) => (
              <ProjectCard key={p.slug} project={p} active={i === active} priority={i < 3} onFocus={() => goTo(i)} />
            ))}
            {/* last card: the whole archive (Daylight Dial "All projects") */}
            <li className="flex h-full shrink-0 items-center max-md:h-auto max-md:snap-center">
              <Link
                href="/work"
                data-cursor="link"
                className="group flex aspect-[3/4] h-[60%] flex-col justify-between rounded-md border border-dashed border-bone/20 p-6 transition-colors hover:border-bone/60 max-md:h-auto max-md:w-[60vw]"
              >
                <Label>All projects</Label>
                <span className="flex items-end justify-between">
                  <span className="font-serif text-h2 leading-none">
                    Every
                    <br />
                    thing
                  </span>
                  <Roll axis="xy">
                    <Icon name="arrow-up-right" className="size-6" />
                  </Roll>
                </span>
              </Link>
            </li>
          </ul>
        </div>

        {/* hint + travel line (D3) */}
        {!pinned && (
          /* phone pager (D10 · 02): one dot per project, focused one stretches in its accent */
          <div className="mt-6 flex items-center justify-center gap-1">
            {list.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                aria-label={`Go to ${p.title}`}
                aria-current={i === active || undefined}
                onClick={() => goTo(i)}
                className="flex h-8 min-w-6 items-center justify-center"
              >
                <span className={cn("block h-1.5 rounded-full transition-[width,background-color] duration-500 ease-out", i === active ? "w-6 bg-[var(--accent)]" : "w-1.5 bg-bone/30")} />
              </button>
            ))}
          </div>
        )}
        <div aria-hidden="true" className="mt-7 flex items-center justify-center gap-4 max-md:mt-2">
          <Label>{pinned ? "Scroll to move" : "Swipe"}</Label>
          {!pinned && <Icon name="arrow-left" className="size-3.5 text-mute" />}
          <Icon name="arrow-right" className="size-3.5 text-mute" />
          {pinned && (
            <span className="relative h-px w-40 bg-bone/15">
              <span className="absolute inset-0 origin-left bg-bone" style={{ scale: `${Math.max(progress, 0.02)} 1` }} />
            </span>
          )}
        </div>

        {/* bottom info bar: index · title · meta · rail (D3 / dao D10) */}
        <div className="gutter mt-5">
          <div className="glass flex h-[7.5rem] items-stretch overflow-hidden rounded-lg border border-line max-md:h-auto">
            <div className="flex items-center border-r border-line px-8 max-md:px-5">
              <IndexCounter current={active + 1} total={list.length} />
            </div>
            <div key={current.slug} className="flex min-w-0 flex-1 animate-[fade-up_.5s_var(--ease-out)_both] items-center gap-10 px-8 max-md:px-5 max-md:py-4">
              <div className="min-w-0">
                <p className="truncate text-h3 leading-tight">{current.title}</p>
                <p className="truncate text-small text-mute max-md:hidden">{current.blurb}</p>
                <Link href={`/work/${current.slug}`} data-cursor="link" className="group mt-2 inline-flex items-center gap-2 mono-label text-bone">
                  <Roll>Open project</Roll>
                  <Roll axis="xy">
                    <Icon name="arrow-up-right" className="size-3.5" />
                  </Roll>
                </Link>
              </div>
              <dl className="ml-auto hidden grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-l border-line pl-8 lg:grid">
                <dt className="mono-label text-mute">Role</dt>
                <dd className="text-small">{current.role}</dd>
                <dt className="mono-label text-mute">Stack</dt>
                <dd className="text-small">{current.stack.join(" · ")}</dd>
                <dt className="mono-label text-mute">Year</dt>
                <dd className="text-small">{current.year}</dd>
              </dl>
            </div>
            <Rail
              className="rounded-none border-l border-line max-md:hidden"
              items={list.map((p) => ({ id: p.slug, label: `${p.title}, ${p.year}` }))}
              active={active}
              onSelect={goTo}
            />
          </div>
          <div className="mt-6 md:hidden">
            <Button href={`/work/${current.slug}`} className="w-full justify-between">
              Open project
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
