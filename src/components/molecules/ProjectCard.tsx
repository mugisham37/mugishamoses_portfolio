"use client";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties, type PointerEvent } from "react";
import { Tag } from "@/components/atoms/Tag";
import { CATEGORY_LABEL, type Project } from "@/content/projects";
import { cn } from "@/lib/cn";

/* height (share of the strip) and aspect per silhouette — measured from D3 */
const SHAPE = {
  tall: { h: 0.96, ar: 0.6 },
  portrait: { h: 0.88, ar: 0.66 },
  square: { h: 0.74, ar: 0.86 },
  landscape: { h: 0.82, ar: 1.18 },
} as const;

/* D3 card: rounded art on a shared baseline, grey at rest. The focused card is
   in full colour with its accent glow; elsewhere a colour lens follows the
   pointer (dao card__lit). Title + year underneath. */
export function ProjectCard({
  project: p,
  active,
  priority,
  onFocus,
}: {
  project: Project;
  active: boolean;
  priority?: boolean;
  onFocus?: () => void;
}) {
  const s = SHAPE[p.shape];
  const track = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--lx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--ly", `${e.clientY - r.top}px`);
  };

  return (
    <li
      className="relative flex h-full shrink-0 flex-col justify-end max-md:h-auto max-md:snap-center"
      style={{ "--accent": `var(--color-${p.accent})` } as CSSProperties}
    >
      <Link
        href={`/work/${p.slug}`}
        data-cursor="view"
        onFocus={onFocus}
        className="group block outline-none"
      >
        {/* tag floats above the focused card (D3) */}
        <span
          className={cn(
            "absolute -top-11 left-0 transition-[opacity,translate] duration-500 ease-out max-md:hidden",
            active
              ? "opacity-100"
              : "pointer-events-none translate-y-2 opacity-0",
          )}
        >
          <Tag tone="var(--accent)">
            {CATEGORY_LABEL[p.category]} · {p.stack[0]}
          </Tag>
        </span>

        <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
          <div
            onPointerMove={track}
            onPointerEnter={track}
            className={cn(
              "relative overflow-hidden rounded-md border bg-surface transition-[scale,box-shadow,border-color] duration-700 ease-out",
              "[--lit:0px] group-hover:[--lit:190px] group-focus-visible:[--lit:2400px]",
              "max-md:aspect-[4/5] max-md:!h-auto max-md:w-[78vw] max-md:max-w-[420px]",
              active
                ? "scale-[1.04] border-[color:var(--accent)]/60 shadow-[0_0_80px_-18px_var(--accent)] [--lit:2400px]"
                : "border-line",
            )}
            style={{
              height: `calc((100cqh - 2.75rem) * ${s.h})`,
              aspectRatio: s.ar,
            }}
          >
            <Image
              src={p.cover.src}
              alt=""
              fill
              priority={priority}
              sizes="(max-width: 768px) 80vw, 40vw"
              className="grey-work scale-[1.06] object-cover"
            />
            <div
              aria-hidden="true"
              className={cn(
                "lens absolute inset-0 transition-[opacity,--lit] duration-[400ms,1150ms]",
                active
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
              )}
            >
              <Image
                src={p.cover.src}
                alt=""
                fill
                sizes="(max-width: 768px) 80vw, 40vw"
                className="scale-[1.06] object-cover"
              />
              {p.tint && (
                <div className="absolute inset-0 bg-[var(--accent)] opacity-80 mix-blend-color" />
              )}
            </div>
          </div>
        </ViewTransition>

        <div className="mt-4 flex items-baseline justify-between gap-6">
          <span
            className={cn(
              "text-body transition-colors duration-500",
              active ? "text-bone" : "text-mute group-hover:text-bone",
            )}
          >
            {p.title}
          </span>
          <span className="mono-label text-mute">{p.year}</span>
          <span className="sr-only">— {p.blurb}</span>
        </div>
      </Link>
    </li>
  );
}
