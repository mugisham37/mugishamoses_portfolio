import type { CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Thumb } from "@/components/library/atoms/Thumb";
import { accentOf } from "@/lib/library/format";
import type { TaskTile } from "@/lib/library/home";

/** D13/D23 treatment A: accent edge, fanned 3-thumb collage, serif title, count. */
export function DoorTile({ t, index }: { t: TaskTile; index: number }) {
  return (
    <Link data-reveal href={`/library/do/${t.slug}`} style={{ "--tone": `var(--color-${t.accent})` } as CSSProperties}
      className="group relative flex h-full flex-col rounded-md border border-bone/10 border-t-2 border-t-[color:var(--tone)] bg-surface p-4 transition-[border-color,box-shadow] duration-300 hover:border-[color:var(--tone)] hover:shadow-[0_0_32px_-12px_var(--tone)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow">
      <span className="mono-label text-[0.65rem] text-bone/65">Task {String(index + 1).padStart(2, "0")}</span>
      <div aria-hidden className="relative mt-3 h-20">
        {t.thumbs.map((th, i) => (
          <div key={th.id} className="absolute top-0 w-[46%] overflow-hidden rounded-xs border border-bone/15 shadow-lg transition-transform duration-500 motion-reduce:transition-none"
            style={{ left: `${i * 26}%`, transform: `rotate(${(i - 1) * 5}deg) translateY(${i === 1 ? -4 : 2}px)`, zIndex: i === 1 ? 2 : 1 }}>
            <Thumb id={th.id} hasImage={th.has_image} title={th.title} accent={accentOf(th.grp)} size="sm" />
          </div>
        ))}
      </div>
      <h3 className="mt-5 font-serif text-[1.7rem] leading-[1.02] text-bone text-balance">{t.title}</h3>
      <p className="mt-auto flex items-center justify-between pt-4 mono-label text-[0.65rem] text-bone/65">
        {t.n} items
        <span className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Open <Icon name="arrow-right" className="size-3" /></span>
      </p>
    </Link>
  );
}
