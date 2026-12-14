import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading } from "@/components/atoms/Heading";
import { Label } from "@/components/atoms/Label";
import { Thumb } from "@/components/library/atoms/Thumb";
import { CopyLine } from "@/components/library/molecules/KitControls";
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
  const i = await publicItem((await params).slug);
  if (!i) notFound();
  const info = i.info as { install?: string; themeInstall?: string; deps?: string[]; licence?: string; credit?: string; repoUrl?: string; stack?: string[]; kit?: string; layer?: string };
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
