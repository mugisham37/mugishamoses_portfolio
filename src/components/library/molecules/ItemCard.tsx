import type { CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { CategoryDot, FreshDot, PricingPill, Stars, WarningStrip } from "@/components/library/atoms/Badges";
import { Thumb } from "@/components/library/atoms/Thumb";
import { groupOf, accentOf } from "@/lib/library/format";
import { cn } from "@/lib/cn";
import type { Card } from "@/lib/library/queries";

const crumb = (c: Card) => [groupOf(c.grp)?.label, c.subcategory].filter(Boolean).join(" › ");

/** D12-04 card: accent edge, image/cover, crumb, title, recall, badges. `compact` drops the image. */
export function ItemCard({ c, eyebrow, compact = false, className }: { c: Card; eyebrow?: string; compact?: boolean; className?: string }) {
  const accent = accentOf(c.grp);
  return (
    <Link
      href={`/library/t/${c.slug}`}
      data-reveal
      style={{ "--tone": `var(--color-${accent})` } as CSSProperties}
      className={cn(
        "group flex flex-col overflow-hidden rounded-md border border-bone/10 border-t-2 border-t-[color:var(--tone)] bg-surface transition-colors hover:border-bone/25 hover:border-t-[color:var(--tone)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow",
        className,
      )}
    >
      {!compact && (
        <div className="overflow-hidden">
          <Thumb id={c.id} hasImage={c.has_image} title={c.title} label={crumb(c)} accent={accent} size="sm"
            author={c.kind === "book" ? String(c.meta?.author ?? "") : undefined} book={c.kind === "book"}
            className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="truncate mono-label text-[0.65rem] text-bone/60">{eyebrow ?? (crumb(c) || c.kind)}</p>
        <h3 className="text-xl leading-tight text-bone">{c.title}</h3>
        {c.recall && <p className="line-clamp-2 text-sm text-bone/70">{c.recall}</p>}
        {c.warn && <WarningStrip />}
        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
          <PricingPill pricing={c.pricing} />
          <Stars n={c.stars} />
          {c.kind !== "film" && c.kind !== "book" && <FreshDot verified={c.verified_on} />}
        </div>
      </div>
    </Link>
  );
}

/** D12-04c row. */
export function ListRow({ c, n, showSite = true }: { c: Card & { url?: string | null }; n?: number; showSite?: boolean }) {
  return (
    <li className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-bone/10 px-2 py-3 hover:bg-bone/[.03] md:grid-cols-[3rem_2.5rem_14rem_1fr_auto_auto]">
      {n != null && <span className="hidden mono-label text-bone/50 md:block">{String(n).padStart(3, "0")}</span>}
      <Thumb id={c.id} hasImage={c.has_image} title={c.title} accent={accentOf(c.grp)} size="sm" className="h-8 w-10 rounded-xs !aspect-auto" />
      <Link href={`/library/t/${c.slug}`} className="truncate text-bone after:absolute after:inset-0">{c.title}</Link>
      <p className="hidden truncate text-sm text-bone/60 md:block">{c.recall}</p>
      <span className="hidden items-center gap-2 md:flex"><CategoryDot group={c.grp} /><PricingPill pricing={c.pricing} /></span>
      <span className="flex items-center gap-3">
        <FreshDot verified={c.verified_on} />
        {showSite && c.url && (
          <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${c.title} site`} className="relative z-10 text-bone/60 hover:text-bone">
            <Icon name="arrow-up-right" />
          </a>
        )}
      </span>
    </li>
  );
}

/** Horizontal rail of cards (alternatives, pinned). */
export function CardRail({ items, eyebrow }: { items: Card[]; eyebrow?: (c: Card) => string | undefined }) {
  return (
    <ul className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
      {items.map((c) => (
        <li key={c.id} className="w-64 shrink-0 snap-start">
          <ItemCard c={c} eyebrow={eyebrow?.(c)} className="h-full" />
        </li>
      ))}
    </ul>
  );
}
