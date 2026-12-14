import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading } from "@/components/atoms/Heading";
import { Label } from "@/components/atoms/Label";
import { Thumb } from "@/components/library/atoms/Thumb";
import { CopyLine } from "@/components/library/molecules/KitControls";
import { StagePipeline } from "@/components/library/organisms/PlayViews";
import type { PlayStage } from "@/content/library/plays";
import { KIND_LABEL } from "@/content/library/groups";
import { accentOf } from "@/lib/library/format";
import { publicItem, publicItems } from "@/lib/library/public";

export async function generateStaticParams() {
  const items = await publicItems();
  return items.length ? items.map((i) => ({ slug: i.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/toolkit/[slug]">): Promise<Metadata> {
  const i = await publicItem((await params).slug);
  return i ? { title: i.title, description: i.recall ?? undefined, alternates: { canonical: `/toolkit/${i.slug}` } } : {};
}

export default async function ToolkitItem({ params }: PageProps<"/toolkit/[slug]">) {
  const [all, { slug }] = await Promise.all([publicItems(), params]);
  const i = all.find((x) => x.slug === slug);
  if (!i) notFound();
  const pub = new Map(all.map((x) => [x.slug, x]));
  const stages = (i.info.stages as PlayStage[] | undefined) ?? [];
  // private tools are never named publicly: drop them from each stage and count them
  const hidden = stages.reduce((n, s) => n + [...s.tools, ...(s.alt ?? [])].filter((t) => !pub.has(t)).length, 0);
  const shown = stages.map((s) => ({ ...s, tools: s.tools.filter((t) => pub.has(t)), alt: (s.alt ?? []).filter((t) => pub.has(t)), missing: [] }));
  const plays = ((i.info.plays as string[] | undefined) ?? []).map((p) => pub.get(p)).filter((p): p is (typeof all)[number] => Boolean(p));
  const info = i.info as { install?: string; themeInstall?: string; deps?: string[]; licence?: string; credit?: string; repoUrl?: string; stack?: string[]; kit?: string; layer?: string; effort?: string };
  return (
    <article style={{ "--tone": `var(--color-${accentOf(i.grp)})` } as CSSProperties} className="gutter pt-32 pb-24">
      <Link href="/toolkit" className="mono-label text-[0.7rem] text-bone/60 hover:text-bone">← Toolkit</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <Label className="text-bone/60">{[KIND_LABEL[i.kind], info.kit, i.subcategory].filter(Boolean).join(" · ")}</Label>
          <Heading as="h1" size="h1" className="mt-3">{i.title}</Heading>
          {i.recall && <p className="mt-5 max-w-xl text-lg text-bone/80">{i.recall}</p>}
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 mono-label text-[0.7rem]">
            {i.url && <a href={i.url} target="_blank" rel="noopener noreferrer" className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{i.kind === "kit" || i.kind === "component" ? "Live gallery ↗" : "Website ↗"}</a>}
            {info.repoUrl && <a href={info.repoUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">Source ↗</a>}
          </p>
        </div>
        <Thumb id={i.id} hasImage={i.has_image} title={i.title} accent={accentOf(i.grp)} base="/toolkit/img" className="rounded-md" />
      </div>
      {i.kind === "play" && (
        <section className="mt-16">
          <h2 className="mb-5 font-serif text-3xl">The play{info.effort ? <span className="ml-3 mono-label text-[0.7rem] text-bone/60">{String(info.effort)}</span> : null}</h2>
          <StagePipeline stages={shown} tools={pub} href={(s) => `/toolkit/${s}`} hidden={hidden} base="/toolkit/img" />
          {typeof i.info.proof === "string" && <p className="mt-6 max-w-2xl text-bone/75">Proof: {i.info.proof}</p>}
        </section>
      )}
      {i.kind === "campaign" && plays.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 font-serif text-3xl">Plays, in order</h2>
          <ol className="space-y-3">
            {plays.map((p, n) => (
              <li key={p.slug}><Link href={`/toolkit/${p.slug}`} className="text-lg underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{n + 1}. {p.title}</Link> <span className="text-bone/60">— {p.recall}</span></li>
            ))}
          </ol>
        </section>
      )}
      {(info.install || info.themeInstall || info.deps?.length || info.licence || info.stack?.length) && (
        <section className="mt-16 grid gap-5 lg:grid-cols-2">
          {(info.themeInstall || info.install) && (
            <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
              <h2 className="mb-3 font-serif text-2xl">Use it</h2>
              <div className="space-y-2">
                {info.themeInstall && <CopyLine text={info.themeInstall} />}
                {info.install && <CopyLine text={info.install} />}
              </div>
            </div>
          )}
          <div className="rounded-md border border-bone/10 bg-surface/50 p-5 text-sm text-bone/80">
            <h2 className="mb-3 font-serif text-2xl">Details</h2>
            {info.stack?.length ? <p>Stack: {info.stack.join(" · ")}</p> : null}
            {info.layer && <p>Layer: {info.layer}</p>}
            {info.deps?.length ? <p className="mt-2 break-words font-mono text-[0.72rem] text-bone/65">{info.deps.join(" ")}</p> : null}
            {info.licence && <p className="mt-2">Licence: {info.licence}</p>}
            {info.credit && <p className="mt-1 text-bone/65">{info.credit}</p>}
          </div>
        </section>
      )}
    </article>
  );
}
