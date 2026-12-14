import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading } from "@/components/atoms/Heading";
import { Label } from "@/components/atoms/Label";
import { Thumb } from "@/components/library/atoms/Thumb";
import { accentOf } from "@/lib/library/format";
import { publicItems, publicOutcomes, type PublicItem } from "@/lib/library/public";
import { ARTIFACTS, type Artifact } from "@/content/library/artifacts";

export const metadata: Metadata = {
  title: "Toolkit",
  description: "The kits, components, tools and repos I build with.",
  alternates: { canonical: "/toolkit" },
};

const SHELVES = [
  ["campaign", "Campaigns", "Plays chained into bigger results."],
  ["play", "Plays", "Tools combined in stages to get a specific result."],
  ["kit", "Kits", "Component systems I extracted from my projects."],
  ["component", "Components", "Building blocks from those kits."],
  ["tool", "Tools I use", "Apps and services in my daily stack."],
  ["repo", "Repos", "Open-source code I lean on."],
] as const;

/** Public toolkit: only what the owner switched public in the Library (see lib/library/public.ts). */
export default async function ToolkitPage() {
  const [items, outcomes] = await Promise.all([publicItems(), publicOutcomes()]);
  if (!items.length) notFound();
  const lbl = (a: string) => ARTIFACTS[a as Artifact]?.label ?? a;
  return (
    <div className="gutter pt-32 pb-24">
      <Label className="text-bone/60">Toolkit · {items.length}</Label>
      <Heading as="h1" size="display" sup={String(items.length).padStart(2, "0")}>Toolkit</Heading>
      {SHELVES.map(([kind, title, blurb]) => {
        const rows = items.filter((i) => i.kind === kind);
        if (!rows.length) return null;
        return (
          <section key={kind} className="mt-20" aria-labelledby={`shelf-${kind}`}>
            <Heading id={`shelf-${kind}`} size="h2" sup={rows.length}>{title}</Heading>
            <p className="mt-2 text-bone/65">{blurb}</p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {rows.map((i) => <li key={i.id}><PublicCard i={i} /></li>)}
            </ul>
          </section>
        );
      })}
      {outcomes.length > 0 && (
        <section className="mt-20" aria-labelledby="shelf-outcomes">
          <Heading id="shelf-outcomes" size="h2" sup={outcomes.length}>What these tools make</Heading>
          <p className="mt-2 text-bone/65">Results built by chaining them: one tool&apos;s output is the next one&apos;s input.</p>
          <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {outcomes.map((o) => (
              <li key={o.key} className="rounded-md border border-bone/10 bg-surface p-5">
                <h3 className="font-serif text-2xl">{o.title}</h3>
                <p className="mt-1 text-sm text-bone/65">{o.pitch}</p>
                <ol className="mt-4 space-y-1.5 text-sm">
                  {o.steps.map((s) => (
                    <li key={`${s.from}${s.to}`}>
                      <span className="text-bone/55">{lbl(s.from)} → {lbl(s.to)}</span>
                      {s.tools.length > 0 && <>: {s.tools.slice(0, 3).map((t, i) => <span key={t.slug}>{i > 0 && ", "}<Link href={`/toolkit/${t.slug}`} className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{t.title}</Link></span>)}</>}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function PublicCard({ i }: { i: PublicItem }) {
  return (
    <Link href={`/toolkit/${i.slug}`} style={{ "--tone": `var(--color-${accentOf(i.grp)})` } as CSSProperties}
      className="group flex h-full flex-col overflow-hidden rounded-md border border-bone/10 bg-surface transition-colors hover:border-[color:var(--tone)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow">
      <Thumb id={i.id} hasImage={i.has_image} title={i.title} accent={accentOf(i.grp)} size="sm" base="/toolkit/img" />
      <div className="flex flex-1 flex-col p-4">
        <span className="mono-label text-[0.62rem] text-bone/60">{[i.info.kit, i.subcategory].filter(Boolean).join(" · ")}</span>
        <h3 className="mt-2 font-serif text-2xl leading-tight">{i.title}</h3>
        {i.recall && <p className="mt-2 line-clamp-3 text-sm text-bone/70">{i.recall}</p>}
      </div>
    </Link>
  );
}
