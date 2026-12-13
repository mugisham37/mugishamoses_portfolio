import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Label } from "@/components/atoms/Label";
import { Roll } from "@/components/atoms/Roll";
import { Tag } from "@/components/atoms/Tag";
import { Reveal } from "@/components/effects/Reveal";
import { CaseChapters } from "@/components/molecules/CaseChapters";
import { CountUp } from "@/components/molecules/CountUp";
import { caseFor, neighbours } from "@/content/cases";
import { CATEGORY_LABEL, projects, type Project } from "@/content/projects";

export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));
// blocking on purpose: the hero must render in the navigation commit for the card→hero morph to pair
export const instant = false;

const find = async (params: PageProps<"/work/[slug]">["params"]) => {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = await find(params);
  const c = caseFor(p);
  return {
    title: p.title,
    description: c.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: p.title, description: c.summary, url: `/work/${p.slug}` },
  };
}

/** Cover art: grey sources get their accent laid back in so the case is in colour. */
function Cover({ p, sizes, priority }: { p: Project; sizes: string; priority?: boolean }) {
  return (
    <>
      <Image src={p.cover.src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      {p.tint && <div className="absolute inset-0 bg-[var(--accent)] opacity-80 mix-blend-color" />}
    </>
  );
}

/* D6 — case study: title over hero, meta strip, sticky chapters, gallery, results,
   quote, next-project card. The cover morphs in from the strip card (shared name). */
export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const p = await find(params);
  const c = caseFor(p);
  const { index, next } = neighbours(p.slug);
  const pad = (n: number) => String(n).padStart(2, "0");
  const meta = [
    ["Client", c.client],
    ["Role", p.role],
    ["Stack", p.stack.join(" · ")],
    ["Timeline", c.timeline],
    ["Year", String(p.year)],
  ];

  return (
    <article style={{ "--accent": `var(--color-${p.accent})` } as CSSProperties} className="gutter pt-24 md:pt-28">
      <Reveal>
        {/* title block */}
        <Link href="/work" data-cursor="link" className="group inline-flex items-center gap-2 mono-label text-bone/80 hover:text-bone">
          <Roll axis="x"><Icon name="arrow-left" className="size-4" /></Roll>
          All work
        </Link>
        <header className="mt-4 grid gap-6 md:grid-cols-[1fr_minmax(0,24rem)] md:items-end">
          <div>
            <Heading as="h1" size="display" sup={p.year} data-split>{p.title}</Heading>
            <div data-reveal className="mt-4 flex flex-wrap items-center gap-4">
              <Tag tone="var(--accent)">{CATEGORY_LABEL[p.category]} · {p.stack[0]}</Tag>
              <Label className="text-bone">
                Project {pad(index + 1)} <span className="text-mute">/ {pad(projects.length)}</span>
              </Label>
            </div>
          </div>
          <p data-reveal className="border-l hairline pl-6 text-bone/80 md:mb-2">{c.summary}</p>
        </header>

        {/* hero — shared element with the strip card */}
        <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg border border-[color:var(--accent)]/40 bg-surface shadow-[0_0_120px_-40px_var(--accent)] md:aspect-[21/8]">
            <Cover p={p} sizes="100vw" priority />
          </div>
        </ViewTransition>

        {/* meta strip */}
        <div data-reveal className="mt-6 flex flex-wrap items-center justify-between gap-6 border-y hairline py-5">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap">
            {meta.map(([k, v]) => (
              <div key={k} className="hairline sm:border-r sm:pr-8 sm:last:border-0">
                <dt className="mono-label text-mute">{k}</dt>
                <dd className="mt-1.5 text-small text-bone">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            {c.links.site && <Button href={c.links.site} size="sm" arrowStyle="inline">Visit site</Button>}
            {c.links.source && <Button href={c.links.source} variant="outline" size="sm" arrow="arrow-up-right" arrowStyle="inline">Source</Button>}
          </div>
        </div>
      </Reveal>

      <Reveal className="py-[clamp(3.5rem,8vw,6rem)]">
        <CaseChapters chapters={c.chapters} />
      </Reveal>

      {/* gallery */}
      <Reveal>
        <ul className="grid gap-x-4 gap-y-8 md:grid-cols-2">
          {c.gallery.map((s) => (
            <li key={s.src + s.caption} data-reveal className={s.wide ? "md:col-span-2" : ""}>
              <figure>
                <div className="group relative overflow-hidden rounded-md border border-line bg-surface" style={{ aspectRatio: `${s.width} / ${s.height}` }}>
                  <Image src={s.src} alt={s.caption} fill sizes={s.wide ? "100vw" : "50vw"} className="object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.03]" />
                  {p.tint && s.src === p.cover.src && <div className="absolute inset-0 bg-[var(--accent)] opacity-80 mix-blend-color" />}
                </div>
                <figcaption className="mt-3 flex items-baseline justify-between gap-6">
                  <span className="text-small text-bone">{s.caption}</span>
                  <Label className="text-bone/80">{s.tag}</Label>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        {/* results */}
        <dl className="mt-[clamp(3rem,6vw,5rem)] grid border-y hairline md:grid-cols-3">
          {c.results.map((r, i) => (
            <div
              key={r.label}
              data-reveal
              className={`relative flex flex-col-reverse border-b hairline py-6 last:border-0 md:border-r md:border-b-0 md:px-8 md:first:pl-0 ${i === 0 ? "pl-6 before:absolute before:top-10 before:left-0 before:size-2.5 before:rounded-full before:bg-[var(--accent)] before:shadow-[0_0_14px_var(--accent)] md:first:pl-6" : ""}`}
            >
              <dt className="mono-label text-bone/80">{r.label}</dt>
              <dd className="font-serif text-[clamp(3rem,6vw,5rem)] leading-none">
                <CountUp value={r.value} decimals={r.decimals} prefix={r.prefix} suffix={r.suffix} />
              </dd>
            </div>
          ))}
        </dl>

        {c.quote && (
          <figure data-reveal className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b hairline py-7">
            <span aria-hidden className="font-serif text-[3.5rem] leading-[0.5] text-yellow">“</span>
            <blockquote className="font-serif text-h3">{c.quote.text}</blockquote>
            <figcaption className="mono-label text-bone/80">— {c.quote.by}</figcaption>
          </figure>
        )}
      </Reveal>

      {/* next project */}
      <Link
        href={`/work/${next.slug}`}
        data-cursor="view"
        data-cursor-label="Next"
        style={{ "--accent": `var(--color-${next.accent})` } as CSSProperties}
        className="group relative mt-12 mb-16 flex min-h-[clamp(11rem,22vw,15rem)] items-center overflow-hidden rounded-lg border border-[color:var(--accent)]/40 bg-surface"
      >
        <ViewTransition name={`cover-${next.slug}`} share="morph" default="none">
          <div className="absolute inset-y-0 right-0 w-[60%] [mask-image:linear-gradient(90deg,transparent,#000_45%)]">
            <div className="relative size-full grey-work transition-[filter] duration-700 group-hover:filter-none">
              <Cover p={next} sizes="60vw" />
            </div>
          </div>
        </ViewTransition>
        <div className="relative p-[clamp(1.5rem,4vw,2.5rem)]">
          <Label className="text-bone">Next project</Label>
          <Heading as="p" size="h1" sup={next.year} className="mt-3">{next.title}</Heading>
        </div>
        <span className="absolute right-[clamp(1.25rem,3vw,2rem)] flex size-16 items-center justify-center rounded-full bg-bone text-void transition-transform duration-500 ease-out group-hover:scale-110">
          <Roll axis="x"><Icon name="arrow-right" className="size-6" /></Roll>
        </span>
      </Link>
    </article>
  );
}
