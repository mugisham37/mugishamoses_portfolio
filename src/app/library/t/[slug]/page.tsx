import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/atoms/Icon";
import {
  CategoryChip,
  FreshDot,
  KindLabel,
  PricingPill,
  Stars,
  StatusPill,
  WarningStrip,
} from "@/components/library/atoms/Badges";
import { Thumb } from "@/components/library/atoms/Thumb";
import { CardRail, ItemCard } from "@/components/library/molecules/ItemCard";
import { ImageControls } from "@/components/library/molecules/ImageControls";
import { NoteEditor } from "@/components/library/molecules/NoteEditor";
import { PromptBlock } from "@/components/library/molecules/PromptBlock";
import {
  AppliedDate,
  ReadToggle,
  WatchedToggle,
} from "@/components/library/molecules/Toggles";
import { ActionBar } from "@/components/library/organisms/ActionBar";
import { Signed } from "@/components/library/organisms/Signed";
import { CopyLine, VisibilitySwitch } from "@/components/library/molecules/KitControls";
import { Moves, StagePipeline } from "@/components/library/organisms/PlayViews";
import { MOVES } from "@/content/library/moves";
import type { PlayStage } from "@/content/library/plays";
import { linksFrom, linksTo } from "@/lib/library/plays";
import { toolCombos } from "@/lib/library/combos";
import { skillFileList } from "@/lib/library/skills";
import { TARGETS } from "@/lib/library/skillpack";
import { site } from "@/content/site";
import { OUTCOMES as OUTCOME_LIST } from "@/content/library/outcomes";
import { ArtifactChip } from "@/components/library/organisms/CombineViews";
import type { Artifact } from "@/content/library/artifacts";
import { KIND_LABEL, PUBLIC_KINDS } from "@/content/library/groups";
import { cn } from "@/lib/cn";
import { accentOf, groupOf, isoDate } from "@/lib/library/format";
import { renderMd } from "@/lib/library/markdown";
import {
  getItem,
  kitParts,
  mine as getMine,
  type Card,
  type Detail,
} from "@/lib/library/queries";

export const metadata: Metadata = { title: "Item" };

export default function ItemPage({ params }: PageProps<"/library/t/[slug]">) {
  return <Signed>{async () => <ItemView slug={(await params).slug} />}</Signed>;
}

type Sections = Record<string, unknown> & {
  what?: string;
  why?: string;
  when?: string;
  when_parsed?: {
    when: { situation: string; action: string }[];
    avoid: string[];
  };
  use_cases?: string;
  strengths?: string;
  limitations?: string;
  pricing?: string;
  related?: string;
  notes?: string;
  refreshes?: { heading: string; md: string }[];
  sections_order?: string[];
  path?: string[];
  prompt?: string;
};

const keyOf = (h: string) =>
  h
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
const bulletsOf = (md?: string) =>
  (md ?? "")
    .split("\n")
    .filter((l) => /^\s*[-*]\s+/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, "").replace(/\*\*/g, ""));

async function ItemView({ slug }: { slug: string }) {
  const d = await getItem(decodeURIComponent(slug));
  if (!d) notFound();
  const { item: it, user } = d;
  const owner = user.role === "owner";
  const m = await getMine(it.id);
  const s = it.sections as Sections;
  const accent = accentOf(it.grp);
  const gh =
    it.github?.url ??
    (it.github?.full_name && /^[\w.-]+\/[\w.-]+$/.test(it.github.full_name)
      ? `https://github.com/${it.github.full_name}`
      : null);
  const task = d.tasks[0];
  const meta = it.meta as Record<string, unknown>;

  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <article
      style={{ "--tone": `var(--color-${accent})` } as CSSProperties}
      className="pb-24"
    >
      <ActionBar
        itemId={it.id}
        url={it.url}
        github={gh}
        title={it.title}
        warn={it.warn}
        mine={m}
        owner={owner}
        sourcePath={it.source_path}
      />

      <nav
        aria-label="Breadcrumb"
        className="mt-6 flex flex-wrap items-center justify-between gap-3 mono-label text-[0.7rem] text-bone/60"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/library" className="hover:text-bone">
              Library
            </Link>
          </li>
          {task ? (
            <li className="before:mr-2 before:content-['›']">
              <Link
                href={`/library/do/${task.slug}`}
                className="hover:text-bone"
              >
                {task.title}
              </Link>
            </li>
          ) : it.grp ? (
            <li className="before:mr-2 before:content-['›']">
              <Link
                href={`/library/browse?g=${it.grp}`}
                className="hover:text-bone"
              >
                {groupOf(it.grp)?.label}
              </Link>
            </li>
          ) : null}
          {d.parent && (
            <li className="before:mr-2 before:content-['›']">
              <Link
                href={`/library/t/${d.parent.slug}`}
                className="hover:text-bone"
              >
                {d.parent.title}
              </Link>
            </li>
          )}
          <li
            aria-current="page"
            className="text-bone before:mr-2 before:text-bone/60 before:content-['›']"
          >
            {it.title}
          </li>
        </ol>
        {d.next && (
          <Link href={`/library/t/${d.next.slug}`} className="hover:text-bone">
            Next <Icon name="arrow-right" className="inline size-3.5" />
          </Link>
        )}
      </nav>

      {/* ---------- hero */}
      <header className="mt-6 grid gap-8 border-b border-bone/10 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
        <div
          className={cn(
            "relative overflow-hidden rounded-md border-t-2 border-[color:var(--tone)]",
            (it.kind === "book" || it.kind === "film") && "mx-auto w-full max-w-xs lg:max-w-sm",
            it.kind === "prompt" && "hidden",
          )}
        >
          {owner && it.kind !== "video" && <ImageControls itemId={it.id} />}
          {it.kind === "video" && meta.youtube ? (
            <iframe
              title={it.title}
              src={`https://www.youtube-nocookie.com/embed/${meta.youtube}`}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; fullscreen"
              className="aspect-video w-full"
            />
          ) : (
            <Thumb
              id={it.id}
              hasImage={it.has_image}
              title={it.title}
              label={it.subcategory ?? KIND_LABEL[it.kind]}
              accent={accent}
              book={it.kind === "book" || it.kind === "film"}
              author={String(meta.author ?? "")}
              className={it.kind === "book" || it.kind === "film" ? "!aspect-[2/3]" : ""}
            />
          )}
        </div>
        <div className={cn(it.kind === "prompt" && "lg:col-span-2")}>
          <p className="mono-label text-[0.7rem] text-bone/70">
            {[
              KIND_LABEL[it.kind],
              groupOf(it.grp)?.label,
              it.subcategory,
              it.kind === "book" || it.kind === "film" ? meta.year : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.8rem,6vw,5.5rem)] leading-[.95] tracking-tight text-balance">
            {it.title}
          </h1>
          {it.kind === "book" && meta.author ? (
            <p className="mt-2 text-lg text-bone/80">{String(meta.author)}</p>
          ) : null}
          {it.kind === "film" && meta.director ? (
            <p className="mt-3 mono-label text-[0.7rem] text-bone/70">
              Directed by {String(meta.director)}
            </p>
          ) : null}
          {it.recall && (
            <p className="mt-4 max-w-2xl font-serif text-2xl leading-snug text-bone/90 md:text-3xl">
              {it.recall}
            </p>
          )}
          {it.warn && (
            <div className="mt-5 max-w-xl space-y-2">
              {(it.warnings.length
                ? it.warnings
                : ["Kept as a reference only."]
              ).map((w) => (
                <WarningStrip key={w}>{w}</WarningStrip>
              ))}
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <CategoryChip group={it.grp} />
            <PricingPill pricing={it.pricing} />
            <StatusPill status={it.status} />
            {it.github?.license && (
              <span className="inline-flex h-6 items-center rounded-full border border-bone/30 px-2.5 mono-label text-[0.68rem]">
                {it.github.license}
              </span>
            )}
            <Stars n={it.stars} />
            {it.github?.language && (
              <span className="inline-flex h-6 items-center rounded-full border border-bone/30 px-2.5 mono-label text-[0.68rem]">
                {it.github.language}
              </span>
            )}
            {Array.isArray(meta.models) &&
              (meta.models as string[])
                .filter(Boolean)
                .slice(0, 4)
                .map((x) => (
                  <span
                    key={x}
                    className="inline-flex h-7 items-center rounded-full border border-bone/30 px-3 mono-label text-[0.68rem]"
                  >
                    {x.replace(/[()]/g, "")}
                  </span>
                ))}
          </div>
          {!["film", "book", "prompt", "job", "kit", "component", "play", "campaign", "reel", "skill"].includes(it.kind) && (
            <p className="mt-5">
              <FreshDot verified={it.verified_on} withLabel />
            </p>
          )}
          <p className="mt-2 mono-label text-[0.65rem] text-bone/50">
            Found via {it.source?.label ?? it.source?.type ?? "Tools"}
            {s.refreshes?.length
              ? ` · ${s.refreshes.map((r) => r.heading.toLowerCase()).join(" · ")}`
              : ""}
          </p>
          {it.kind === "book" && (
            <div className="mt-6">
              <ReadToggle itemId={it.id} value={m?.read_status ?? null} />
            </div>
          )}
          {it.kind === "film" && (
            <div className="mt-6">
              <WatchedToggle itemId={it.id} value={Boolean(m?.watched)} />
            </div>
          )}
          {it.kind === "job" && owner && (
            <div className="mt-6">
              <AppliedDate itemId={it.id} value={m?.applied_on ?? null} />
            </div>
          )}
          {owner && PUBLIC_KINDS.includes(it.kind) && (
            <div className="mt-6">
              <VisibilitySwitch ids={[it.id]} value={it.visibility} label="On /toolkit" locked={it.locked} />
            </div>
          )}
        </div>
      </header>

      {/* ---------- kind-specific body */}
      {it.kind === "prompt" && <PromptBody it={it} s={s} />}
      {(it.kind === "guide" || it.kind === "video") && (
        <DocBody it={it} s={s} num={num} />
      )}
      {it.kind === "job" && <JobBody meta={meta} />}
      {it.kind === "book" && (
        <Section n={num()} title="Key ideas">
          <Prose md={[s.what, s.why].filter(Boolean).join("\n\n")} />
          <WhereToGet title={it.title} author={String(meta.author ?? "")} />
        </Section>
      )}
      {it.kind === "film" && (
        <div className="grid gap-5 pt-8 md:grid-cols-2">
          {s.what && (
            <Box n={num()} title="What it is">
              <Prose md={s.what} />
            </Box>
          )}
          {s.why && (
            <Box n={num()} title="Why it lands">
              <Prose md={s.why} />
            </Box>
          )}
          {typeof s.note === "string" && (
            <Box n={num()} title="Note">
              <Prose md={s.note} />
            </Box>
          )}
          <Box n={num()} title="Details">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {[
                ["Type", meta.type],
                ["Lead", meta.lead],
                ["Batch", meta.batch],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={String(k)} className="contents">
                    <dt className="mono-label text-[0.65rem] text-bone/55">
                      {String(k)}
                    </dt>
                    <dd className="text-bone/85">{String(v)}</dd>
                  </div>
                ))}
            </dl>
            {Array.isArray(meta.genres) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {(meta.genres as string[]).map((g) => (
                  <Pill key={g}>{g}</Pill>
                ))}
              </div>
            )}
            {meta.verify ? (
              <div className="mt-4">
                <WarningStrip label="Verify">
                  Details not yet double-checked.
                </WarningStrip>
              </div>
            ) : null}
          </Box>
        </div>
      )}
      {it.kind === "play" && <PlayBody it={it} num={num} />}
      {it.kind === "campaign" && <CampaignBody it={it} />}
      {it.kind === "reel" && <ReelBody it={it} num={num} />}
      {MOVES[it.slug] && (
        <Section n={num()} title="How to use it">
          <Moves moves={MOVES[it.slug]} />
        </Section>
      )}
      {["tool", "repo", "component", "kit", "learning_list", "platform", "skill"].includes(it.kind) && <UsedIn id={it.id} />}
      {["tool", "repo", "component", "kit", "learning_list", "platform", "prompt", "guide", "skill"].includes(it.kind) && <Combines id={it.id} slug={it.slug} num={num} />}
      {it.kind === "component" && <ComponentBody meta={meta} num={num} />}
      {it.kind === "kit" && <KitBody it={it} owner={owner} num={num} />}
      {it.kind === "skill" && <SkillBody it={it} num={num} />}
      {["tool", "repo", "platform", "learning_list", "game"].includes(
        it.kind,
      ) && <ToolBody it={it} s={s} num={num} />}

      {/* ---------- learning list children */}
      {d.children.length > 0 && (
        <Section title={`Platforms · ${d.children.length}`}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.children.map((c) => (
              <li key={c.id}>
                <ItemCard c={c} compact className="h-full" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ---------- alternatives & companions */}
      {!["play", "campaign", "reel"].includes(it.kind) && (d.related.length > 0 || d.family.length > 0) && (
        <Section title="Alternatives & companions">
          <CardRail
            items={[
              ...d.family,
              ...d.related.filter((r) => !d.family.some((f) => f.id === r.id)),
            ]}
            eyebrow={(c) =>
              d.family.some((f) => f.id === c.id) ? "Same family" : "Related"
            }
          />
        </Section>
      )}

      {/* ---------- tasks · source · notes */}
      <div className="grid gap-5 pt-8 lg:grid-cols-[1fr_1fr_1.4fr]">
        <Box title="Appears in tasks">
          {d.tasks.length ? (
            <div className="flex flex-wrap gap-2">
              {d.tasks.map((t) => (
                <Link
                  key={t.slug}
                  href={`/library/do/${t.slug}`}
                  className="inline-flex h-8 items-center rounded-full border border-bone/30 px-3.5 text-sm hover:border-bone"
                >
                  {t.title}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-bone/55">Not in a task yet.</p>
          )}
          {d.mentions.length > 0 && (
            <>
              <p className="mt-5 mono-label text-[0.65rem] text-bone/55">
                Mentioned in
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {d.mentions.slice(0, 6).map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/library/t/${c.slug}`}
                      className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone"
                    >
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Box>
        <Box title="Where I found it">
          <p className="mono-label text-[0.7rem] text-bone/80">
            {it.source?.label ?? it.source?.type}
          </p>
          {typeof meta.source_url === "string" && (
            <a
              href={meta.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm underline decoration-bone/30 underline-offset-4"
            >
              Original <Icon name="arrow-up-right" className="size-3.5" />
            </a>
          )}
          {owner && (
            <p className="mt-3 break-all font-mono text-[0.68rem] text-bone/65">
              {it.source_path}
            </p>
          )}
          <p className="mt-2 mono-label text-[0.62rem] text-bone/65">
            Synced {isoDate(it.updated_at)}
          </p>
        </Box>
        <Box title="My notes" badge={owner ? "Owner" : "Only you see this"}>
          <NoteEditor itemId={it.id} initial={m?.note ?? null} />
        </Box>
      </div>

      {/* ---------- next */}
      {d.next && (
        <Link
          href={`/library/t/${d.next.slug}`}
          className="group mt-8 grid items-center gap-6 overflow-hidden rounded-md border border-bone/10 bg-surface p-6 md:grid-cols-[1fr_22rem]"
        >
          <div>
            <p className="mono-label text-[0.7rem] text-bone/60">
              Next in {it.subcategory ?? "this shelf"}
            </p>
            <p className="mt-2 font-serif text-[clamp(2.5rem,6vw,5rem)] leading-none">
              {d.next.title}{" "}
              <Icon
                name="arrow-right"
                className="inline size-[.6em] transition-transform group-hover:translate-x-2"
              />
            </p>
          </div>
          <Thumb
            id={d.next.id}
            hasImage={d.next.has_image}
            title={d.next.title}
            accent={accentOf(d.next.grp)}
            size="sm"
            className="hidden rounded-sm md:block"
          />
        </Link>
      )}
    </article>
  );
}

// ---------- building blocks

function Section({
  n,
  title,
  children,
}: {
  n?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="pt-10">
      <h2 data-reveal className="mb-5 flex items-baseline gap-3 font-serif text-3xl">
        {n && <span className="text-bone/70">{n} —</span>}
        {title}
      </h2>
      {children}
    </section>
  );
}
function Box({
  n,
  title,
  badge,
  children,
  className,
}: {
  n?: string;
  title: string;
  badge?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-md border border-bone/10 bg-surface/50 p-5",
        className,
      )}
    >
      <h2 className="mb-3 flex items-center justify-between gap-3">
        <span className="flex items-baseline gap-2 font-serif text-2xl">
          {n && <span className="text-bone/70">{n} —</span>}
          {title}
        </span>
        {badge && (
          <span className="rounded-full border border-bone/30 px-2 py-0.5 mono-label text-[0.58rem] text-bone/70">
            {badge}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}
const Prose = ({
  md,
  className,
}: {
  md?: string | null;
  className?: string;
}) =>
  md ? (
    <div
      className={cn("lib-prose", className)}
      dangerouslySetInnerHTML={{ __html: renderMd(md) }}
    />
  ) : null;
const Pill = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-8 items-center rounded-full border border-bone/30 px-3.5 text-sm text-bone/85">
    {children}
  </span>
);

function ToolBody({
  it,
  s,
  num,
}: {
  it: Detail;
  s: Sections;
  num: () => string;
}) {
  const when = s.when_parsed?.when ?? [];
  const avoid = s.when_parsed?.avoid ?? [];
  const strengths = bulletsOf(s.strengths);
  const limits = bulletsOf(s.limitations);
  const uses = bulletsOf(s.use_cases);
  const known = new Set([
    "what",
    "why",
    "when",
    "when_parsed",
    "use_cases",
    "strengths",
    "limitations",
    "pricing",
    "related",
    "notes",
    "refreshes",
    "path",
    "sections_order",
    "extras",
  ]);
  const extra = Object.entries(s).filter(
    ([k, v]) => !known.has(k) && typeof v === "string" && v.trim(),
  );
  return (
    <>
      {(when.length > 0 || avoid.length > 0) && (
        <Section n={num()} title="When to reach for it">
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr_0.9fr]">
            <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              {when.map((w) => (
                <li
                  key={w.situation}
                  className="rounded-md border border-bone/10 bg-surface p-5"
                >
                  <p className="text-lg leading-snug text-bone">
                    {w.situation}{" "}
                    <Icon
                      name="arrow-right"
                      className="inline size-4 text-[color:var(--tone)]"
                    />
                  </p>
                  {w.action && (
                    <p className="mt-2 text-sm text-bone/70">{w.action}</p>
                  )}
                </li>
              ))}
            </ul>
            {avoid.length > 0 && (
              <aside className="rounded-md border border-bone/10 border-l-2 border-l-orange bg-orange/[.04] p-5">
                <p className="flex items-center gap-2 mono-label text-[0.7rem] text-orange">
                  <Icon name="warn" className="size-3.5" /> Avoid when
                </p>
                <ul className="mt-3 space-y-4 text-lg leading-snug text-bone/90">
                  {avoid.map((a) => (
                    <li key={a}>{a.replace(/^[\s→>-]+/, "").replace(/^./, (ch) => ch.toUpperCase())}</li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
          {!when.length && <Prose md={s.when} />}
        </Section>
      )}
      <div className="grid gap-5 pt-8 md:grid-cols-2">
        {s.what && (
          <Box n={num()} title="What it is">
            <Prose md={s.what} />
          </Box>
        )}
        {s.why && (
          <Box n={num()} title="Why it matters to me">
            <Prose md={s.why} />
          </Box>
        )}
      </div>
      {(uses.length > 0 ||
        it.industries.length > 0 ||
        strengths.length > 0 ||
        limits.length > 0) && (
        <div className="grid gap-5 pt-5 md:grid-cols-2">
          {(uses.length > 0 || it.industries.length > 0) && (
            <Box n={num()} title="Use cases · cross-industry">
              {uses.length > 0 && (
                <ul className="lib-prose">
                  {uses.slice(0, 8).map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
              )}
              {it.industries.length > 0 && (
                <>
                  <p className="mt-4 mono-label text-[0.65rem] text-bone/55">
                    Also used in
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {it.industries.map((x) => (
                      <Pill key={x}>{x.replace(/_/g, " ")}</Pill>
                    ))}
                  </div>
                </>
              )}
            </Box>
          )}
          {(strengths.length > 0 || limits.length > 0) && (
            <Box n={num()} title="Strengths vs limitations">
              <div className="grid gap-5 sm:grid-cols-2">
                <ul className="space-y-2.5 text-sm">
                  {strengths.slice(0, 6).map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Icon
                        name="check"
                        className="mt-0.5 size-4 shrink-0 text-ok"
                      />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                <ul className="space-y-2.5 text-sm">
                  {limits.slice(0, 6).map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Icon
                        name="close"
                        className="mt-0.5 size-4 shrink-0 text-orange"
                      />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Box>
          )}
        </div>
      )}
      {(s.pricing || it.pricing_detail) && (
        <Section n={num()} title="Pricing">
          <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
            <Prose md={s.pricing ?? it.pricing_detail} />
          </div>
        </Section>
      )}
      {(s.notes || extra.length > 0) && (
        <Section n={num()} title="Notes">
          <div className="grid gap-5 md:grid-cols-2">
            {s.notes && (
              <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
                <Prose md={s.notes} />
              </div>
            )}
            {extra.map(([k, v]) => (
              <Box
                key={k}
                title={k
                  .replace(/_/g, " ")
                  .replace(/^./, (c) => c.toUpperCase())}
              >
                <Prose md={v as string} />
              </Box>
            ))}
          </div>
        </Section>
      )}
      {s.refreshes?.map((r) => (
        <Section key={r.heading} title={r.heading}>
          <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
            <Prose md={r.md} />
          </div>
        </Section>
      ))}
    </>
  );
}

function PromptBody({ it, s }: { it: Detail; s: Sections }) {
  const meta = it.meta as Record<string, unknown>;
  const prompts = (
    Array.isArray(meta.prompts)
      ? (meta.prompts as string[])
      : [s.prompt?.replace(/^```\w*\n?|```$/g, "") ?? ""]
  ).filter(Boolean);
  const rest = Object.entries(s).filter(
    ([k, v]) => k !== "prompt" && typeof v === "string" && (v as string).trim(),
  );
  return (
    <div className="grid gap-8 pt-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        {prompts.map((p, i) => (
          <PromptBlock key={i} text={p} index={i} total={prompts.length} />
        ))}
      </div>
      <div className="space-y-5">
        {[
          ["Best for", meta.best_for],
          ["Model fit", meta.model_fit],
          ["Strength", meta.strength],
        ]
          .filter(([, v]) => typeof v === "string" && v)
          .map(([k, v]) => (
            <Box key={String(k)} title={String(k)}>
              <Prose md={String(v)} />
            </Box>
          ))}
        {rest.map(([k, v]) => (
          <Box
            key={k}
            title={k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())}
          >
            <Prose md={v as string} />
          </Box>
        ))}
      </div>
    </div>
  );
}

function DocBody({
  it,
  s,
  num,
}: {
  it: Detail;
  s: Sections;
  num: () => string;
}) {
  const meta = it.meta as Record<string, unknown>;
  const v = meta.verdict as
    { keep?: number; skip?: number; verify?: number } | undefined;
  const order = (s.sections_order ?? [])
    .map((h) => [h, s[keyOf(h)]] as const)
    .filter(([, md]) => typeof md === "string" && (md as string).trim());
  const facts = [
    ["Author", meta.author],
    ["Channel", meta.channel],
    ["Published", meta.published],
    ["Duration", meta.duration],
    ["Type", meta.source_type],
    ["Length", meta.word_count],
  ].filter(([, x]) => x);
  return (
    <>
      <div className="grid gap-5 pt-8 md:grid-cols-[1fr_auto]">
        {v && (
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["keep", "Keep", "bg-ok"],
                ["skip", "Skip", "bg-pink"],
                ["verify", "Verify", "bg-orange"],
              ] as const
            ).map(([k, l, c]) => (
              <div
                key={k}
                className="rounded-md border border-bone/10 bg-surface p-4"
              >
                <p className="flex items-center gap-2 mono-label text-[0.7rem]">
                  <span className={cn("size-3 rounded-[3px]", c)} />
                  {l} {v[k] ?? 0}
                </p>
              </div>
            ))}
          </div>
        )}
        {facts.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 self-start text-sm">
            {facts.map(([k, x]) => (
              <div key={String(k)} className="contents">
                <dt className="mono-label text-[0.65rem] text-bone/55">
                  {String(k)}
                </dt>
                <dd className="text-bone/85">{String(x)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {order.map(([h, md]) => (
        <Section key={h} n={num()} title={h}>
          <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
            <Prose md={md as string} />
          </div>
        </Section>
      ))}
    </>
  );
}

function JobBody({ meta }: { meta: Record<string, unknown> }) {
  const rows = [
    ["Role", meta.role],
    ["Location", meta.location],
    ["ATS", meta.ats],
    ["Pay", meta.pay],
    ["Status", meta.job_status],
  ].filter(([, v]) => v);
  return (
    <Section title="Posting">
      <dl className="grid max-w-3xl grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-md border border-bone/10 bg-surface/50 p-5">
        {rows.map(([k, v]) => (
          <div key={String(k)} className="contents">
            <dt className="mono-label text-[0.68rem] text-bone/55">
              {String(k)}
            </dt>
            <dd>{String(v)}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function WhereToGet({ title, author }: { title: string; author: string }) {
  const q = encodeURIComponent(`${title} ${author}`.trim());
  const links = [
    ["Open Library", `https://openlibrary.org/search?q=${q}`],
    ["Google Books", `https://www.google.com/search?tbm=bks&q=${q}`],
    ["Find in a library", `https://search.worldcat.org/search?q=${q}`],
  ];
  return (
    <div className="mt-6">
      <p className="mono-label text-[0.68rem] text-bone/60">Where to get it</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map(([l, h]) => (
          <a
            key={l}
            href={h}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-bone/30 px-4 text-sm hover:border-bone"
          >
            {l} <Icon name="arrow-up-right" className="size-3.5" />
          </a>
        ))}
      </div>
    </div>
  );
}


// ---------- kits

function ComponentBody({ meta, num }: { meta: Record<string, unknown>; num: () => string }) {
  const files = (meta.files as string[] | undefined) ?? [];
  const deps = (meta.deps as string[] | undefined) ?? [];
  return (
    <div className="grid gap-5 pt-8 lg:grid-cols-2">
      <Box n={num()} title="Use it" badge={String(meta.layer ?? "")}>
        {typeof meta.install === "string" ? (
          <CopyLine text={meta.install} />
        ) : (
          <p className="text-sm text-bone/70">No registry item of its own: copy the files below to the same paths.</p>
        )}
        {deps.length > 0 && (
          <>
            <p className="mt-4 mono-label text-[0.62rem] text-bone/55">npm · {deps.length}</p>
            <div className="mt-2"><CopyLine text={`pnpm add ${deps.join(" ")}`} /></div>
          </>
        )}
        <p className="mt-4 text-sm text-bone/65">
          Needs the kit theme and the <code>@/*</code> alias. From {String(meta.kit)}
          {meta.licence ? ` · ${String(meta.licence)}` : ""}.
        </p>
      </Box>
      <Box n={num()} title="Files" badge={String(files.length)}>
        <ul className="max-h-80 space-y-1 overflow-y-auto font-mono text-[0.72rem] text-bone/80">
          {files.map((f) => <li key={f} className="break-all">{f}</li>)}
        </ul>
        {files.length > 0 && <div className="mt-3"><CopyLine text={files.join(" ")} /></div>}
      </Box>
    </div>
  );
}

async function KitBody({ it, owner, num }: { it: Detail; owner: boolean; num: () => string }) {
  const parts = await kitParts(it.id);
  const meta = it.meta as Record<string, unknown>;
  const byCat = new Map<string, typeof parts>();
  for (const p of parts) byCat.set(p.subcategory ?? "Other", [...(byCat.get(p.subcategory ?? "Other") ?? []), p]);
  const state = (ps: typeof parts) => {
    const open = ps.filter((p) => !p.locked);
    return open.every((p) => p.visibility === "public") ? "public" : open.every((p) => p.visibility === "private") ? "private" : "mixed";
  };
  return (
    <>
      <div className="grid gap-5 pt-8 lg:grid-cols-2">
        <Box n={num()} title="Set up once">
          {typeof meta.themeInstall === "string" ? <CopyLine text={meta.themeInstall} /> : <p className="text-sm text-bone/70">Copy the theme files (styles, tailwind preset) first.</p>}
          <p className="mt-4 text-sm text-bone/65">
            Run the kit&apos;s gallery (<code>pnpm dev</code> in its folder) so install links resolve.
            {(meta.stack as string[] | undefined)?.length ? ` Stack: ${(meta.stack as string[]).join(" · ")}.` : ""}
          </p>
        </Box>
        <Box n={num()} title="Licence" badge={String(meta.licence ?? "—")}>
          <p className="text-sm text-bone/80">{String(meta.credit ?? "No credit line set in kit.json.")}</p>
          <p className="mt-3 mono-label text-[0.62rem] text-bone/55">
            {parts.length} components · {Number(meta.locked ?? 0)} locked private · {parts.filter((p) => p.visibility === "public").length} public
          </p>
          {owner && <div className="mt-4"><VisibilitySwitch ids={[it.id, ...parts.filter((p) => !p.locked).map((p) => p.id)]} value={state(parts) === "mixed" ? "mixed" : it.visibility} label="Whole kit" /></div>}
        </Box>
      </div>
      {[...byCat].map(([cat, ps]) => (
        <Section key={cat} title={`${cat} · ${ps.length}`}>
          {owner && ps.some((p) => !p.locked) && (
            <div className="mb-4"><VisibilitySwitch ids={ps.filter((p) => !p.locked).map((p) => p.id)} value={state(ps)} label={`All ${cat}`} /></div>
          )}
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {ps.map((p) => (
              <li key={p.id}>
                <ItemCard c={p} eyebrow={p.locked ? "Locked private" : p.visibility === "public" ? "Public" : "Private"} className="h-full" />
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  );
}

// ---------- plays, campaigns, reels

async function PlayBody({ it, num }: { it: Detail; num: () => string }) {
  const links = await linksFrom(it.id);
  const s = it.sections as { stages?: PlayStage[]; proof?: string; check?: string; upgrade?: string | null };
  const meta = it.meta as { effort?: string; origin?: string; check?: string; personas?: string[] };
  const tools = new Map(links.filter((l) => l.relation === "step" || l.relation === "alt" || l.relation === "skill").map((l) => [l.slug, l]));
  const reels = links.filter((l) => l.relation === "evidence");
  return (
    <>
      <Section n={num()} title="The play">
        <p className="mb-5 mono-label text-[0.65rem] text-bone/60">
          {meta.origin === "discovered" ? "Discovered: no reel made this combination" : "From reels"} · {meta.effort} · {meta.personas?.join(" · ")}
        </p>
        <StagePipeline stages={s.stages ?? []} tools={tools} />
        {OUTCOME_LIST.filter((o) => o.plays?.includes(it.slug)).map((o) => (
          <p key={o.key} className="mt-4 text-sm text-bone/70">
            Every other route and swap-in for this result: <Link href={`/library/outcomes/${o.key}`} className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{o.title} →</Link>
          </p>
        ))}
      </Section>
      <div className="grid gap-5 pt-8 md:grid-cols-2">
        <Box n={num()} title="Reality check" badge={meta.check === "warn" ? "⚠ Read first" : "✅ Solid"}>
          <p className="text-sm text-bone/85">{s.check}</p>
          {s.upgrade && <p className="mt-3 text-sm text-bone/65">Better than the source: {s.upgrade}</p>}
        </Box>
        <Box n={num()} title="Proof to show">
          <p className="text-sm text-bone/85">{s.proof}</p>
        </Box>
      </div>
      {reels.length > 0 && (
        <Section n={num()} title={`Evidence · ${reels.length} reels`}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reels.map((r) => (
              <li key={r.id}>
                <Link href={`/library/t/${r.slug}`} className="block rounded-md border border-bone/10 bg-surface/50 p-4 hover:border-bone/30">
                  <span className="mono-label text-[0.6rem] text-bone/55">{r.recall}</span>
                  <span className="mt-1 block text-sm text-bone/85">{r.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

async function CampaignBody({ it }: { it: Detail }) {
  const plays = (await linksFrom(it.id)).filter((l) => l.kind === "play").sort((a, b) => Number(a.stage) - Number(b.stage));
  return (
    <Section title={`${plays.length} plays, in order`}>
      <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {plays.map((p, i) => (
          <li key={p.id}><ItemCard c={p} eyebrow={`Step ${i + 1}`} className="h-full" /></li>
        ))}
      </ol>
    </Section>
  );
}

async function ReelBody({ it, num }: { it: Detail; num: () => string }) {
  const s = it.sections as { what?: string; analysis?: string };
  const [out, inn] = await Promise.all([linksFrom(it.id), linksTo(it.id)]);
  const tools = out.filter((l) => l.relation === "introduced");
  const plays = inn.filter((l) => l.kind === "play");
  return (
    <>
      <div className="grid gap-5 pt-8 lg:grid-cols-2">
        <Box n={num()} title="What they said">
          <p className="whitespace-pre-line text-sm leading-relaxed text-bone/85">{s.what}</p>
        </Box>
        {s.analysis && (
          <Box n={num()} title="Analysis">
            <Prose md={s.analysis} />
          </Box>
        )}
      </div>
      {tools.length > 0 && (
        <Section n={num()} title={`Tools it introduced · ${tools.length}`}>
          <CardRail items={tools} />
        </Section>
      )}
      {plays.length > 0 && (
        <Section n={num()} title={`Used as evidence in · ${plays.length}`}>
          <CardRail items={plays} />
        </Section>
      )}
    </>
  );
}

async function UsedIn({ id }: { id: number }) {
  const rows = await linksTo(id);
  const plays = rows.filter((r) => r.kind === "play");
  const reels = rows.filter((r) => r.kind === "reel");
  if (!plays.length && !reels.length) return null;
  return (
    <div className="grid gap-5 pt-8 md:grid-cols-2">
      {plays.length > 0 && (
        <Box title="Used in plays" badge={String(plays.length)}>
          <ul className="space-y-2 text-sm">
            {plays.map((p) => (
              <li key={p.id}>
                <Link href={`/library/t/${p.slug}`} className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{p.title}</Link>
                <span className="ml-2 mono-label text-[0.58rem] text-bone/55">{p.stage}{p.relation === "alt" ? " · swap-in" : ""}</span>
              </li>
            ))}
          </ul>
        </Box>
      )}
      {reels.length > 0 && (
        <Box title="Seen in reels" badge={String(reels.length)}>
          <ul className="space-y-2 text-sm">
            {reels.map((r) => (
              <li key={r.id}><Link href={`/library/t/${r.slug}`} className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{r.title}</Link></li>
            ))}
          </ul>
        </Box>
      )}
    </div>
  );
}

/** Where this tool sits in the combinations map: what it turns into what, the outcomes it slots into, and its neighbours. */
async function Combines({ id, slug, num }: { id: number; slug: string; num: () => string }) {
  const d = await toolCombos(id, slug);
  if (!d || !d.cap.edges.length) return null;
  const byOutcome = new Map<string, { title: string; steps: string[] }>();
  for (const s of d.slots) byOutcome.set(s.key, { title: s.title, steps: [...(byOutcome.get(s.key)?.steps ?? []), s.step] });
  return (
    <Section n={num()} title="Combines with">
      <p className="text-sm text-bone/65">
        What it does in a chain{d.cap.basis === "shelf" ? " (inferred from its shelf)" : d.cap.basis === "card" ? " (read from its card)" : ""}:
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {d.cap.edges.map(([a, b]) => (
          <li key={`${a}${b}`} className="flex items-center gap-1.5 rounded-md border border-bone/10 px-2 py-1"><ArtifactChip a={a} /><span aria-hidden className="text-bone/35">→</span><ArtifactChip a={b} /></li>
        ))}
        {d.cap.polish.map((a) => <li key={a} className="flex items-center gap-1.5 rounded-md border border-dashed border-bone/15 px-2 py-1 text-sm text-bone/60">polishes <ArtifactChip a={a} /></li>)}
      </ul>
      {byOutcome.size > 0 && (
        <>
          <h3 className="mt-8 font-serif text-xl">Slots into {byOutcome.size} outcome{byOutcome.size === 1 ? "" : "s"}</h3>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[...byOutcome.entries()].map(([k, o]) => (
              <li key={k}>
                <Link href={`/library/outcomes/${k}`} className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{o.title}</Link>
                <span className="ml-2 mono-label text-[0.55rem] text-bone/50">{o.steps.map((s) => s.replace(">", " → ")).join(" · ")}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {d.fedBy.length > 0 && <Box title="Takes work from" badge={String(d.fedBy.reduce((a, r) => a + r.n, 0))}><Neighbours rows={d.fedBy} dir="tools make this" /></Box>}
        {d.feeds.length > 0 && <Box title="Hands work to" badge={String(d.feeds.reduce((a, r) => a + r.n, 0))}><Neighbours rows={d.feeds} dir="tools use this" /></Box>}
      </div>
    </Section>
  );
}

function Neighbours({ rows, dir }: { rows: { via: Artifact; n: number; tools: { slug: string; title: string }[] }[]; dir: string }) {
  return (
    <ul className="space-y-3 text-sm">
      {rows.map((r) => (
        <li key={r.via}>
          <ArtifactChip a={r.via} href={`/library/outcomes/map?a=${r.via}`} />
          <span className="ml-2 mono-label text-[0.55rem] text-bone/50">{r.n} {dir}</span>
          <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
            {r.tools.map((t) => <Link key={t.slug} href={`/library/t/${t.slug}`} className="text-bone/75 underline decoration-bone/20 underline-offset-4 hover:decoration-bone">{t.title}</Link>)}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** A skill: install it in any agent, paste it into a chat app, read its portable instructions, adapters, files and origin. */
async function SkillBody({ it, num }: { it: Detail; num: () => string }) {
  const m = it.meta as Record<string, unknown>;
  const sec = it.sections as Record<string, string | null>;
  const name = (m.name as string) ?? it.slug.replace(/^skill-/, "");
  const files = await skillFileList(it.id);
  const coupling = (m.coupling as string[] | undefined) ?? [];
  const pub = it.visibility === "public" && !it.locked;
  const dl = `/library/export/skill/${it.slug}`;
  const works = (m.worksWith as string[] | undefined) ?? [];
  return (
    <>
      <Section n={num()} title="Use it in any agent">
        <p className="text-sm text-bone/65">One folder, same format everywhere. Download it once, then drop it in the folder your agent reads.</p>
        <p className="mt-4 flex flex-wrap gap-3">
          <a href={dl} className="rounded-full border border-bone/40 px-4 py-1.5 text-sm hover:bg-bone/10" download>Download folder (.tar)</a>
          <a href={`${dl}?format=md`} className="rounded-full border border-bone/20 px-4 py-1.5 text-sm hover:bg-bone/10" download>SKILL.md only</a>
          <a href={`${dl}?format=flat`} className="rounded-full border border-bone/20 px-4 py-1.5 text-sm hover:bg-bone/10" download>Prompt for chat apps</a>
        </p>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {TARGETS.map((t) => (
            <li key={t.key} className="rounded-md border border-bone/10 bg-surface/40 p-3">
              <p className="flex items-baseline justify-between"><span className="font-serif text-lg">{t.label}</span><span className="mono-label text-[0.55rem] text-bone/50">call: {t.call(name)}</span></p>
              <div className="mt-2">
                <CopyLine text={pub ? `mkdir -p ${t.dir}/${name} && curl -sL ${site.url}/toolkit/${it.slug}/raw -o ${t.dir}/${name}/SKILL.md` : `mkdir -p ${t.dir} && tar -xf ~/Downloads/${name}.tar -C ${t.dir}`} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-bone/55">Chat apps (Gemini with Nano Banana, ChatGPT, Claude.ai): download &ldquo;Prompt for chat apps&rdquo; and paste it as your first message; it carries the references inline.</p>
      </Section>

      <Section n={num()} title={sec.core ? "Instructions (portable)" : "Instructions"}>
        {coupling.length > 0 && (
          <p className="mb-4 flex flex-wrap gap-1.5">
            {coupling.map((c) => <span key={c} className="rounded-full border border-bone/15 px-2 py-0.5 mono-label text-[0.55rem] text-bone/60">{c}</span>)}
          </p>
        )}
        <Prose md={sec.core ?? sec.original} />
        {sec.core && sec.original && (
          <details className="mt-6 rounded-md border border-bone/10 p-4">
            <summary className="cursor-pointer mono-label text-[0.62rem] text-bone/60">Original text (before it was made portable)</summary>
            <Prose md={sec.original} className="mt-4" />
          </details>
        )}
      </Section>

      {sec.adapters && (
        <Section n={num()} title="Adapters">
          <p className="mb-4 text-sm text-bone/60">The tool-specific wiring the portable instructions leave out.</p>
          <Prose md={sec.adapters} />
        </Section>
      )}

      {files.length > 0 && (
        <Section n={num()} title="Files it ships with">
          <ul className="space-y-2">
            {files.map((f) => (
              <li key={f.path}>
                <details className="rounded-md border border-bone/10 bg-surface/40 p-3">
                  <summary className="cursor-pointer font-mono text-sm">{f.path} <span className="mono-label text-[0.55rem] text-bone/50">{Math.ceil(f.bytes / 1024)} KB</span></summary>
                  <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap text-[0.78rem] text-bone/80">{f.body}</pre>
                </details>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section n={num()} title="Origin">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
          {m.independence != null && (() => {
            const ind = m.independence as Record<string, boolean>;
            const LABEL: Record<string, string> = { I1: "no product lock-in", I2: "needs no other skill", I3: "files resolve", I4: "no secrets", I5: "installs everywhere", I6: "origin kept" };
            const miss = Object.keys(LABEL).filter((k) => !ind[k]);
            return <><dt className="text-bone/55">Independent</dt><dd className={miss.length ? "text-orange" : "text-ok"}>{miss.length ? `not yet: ${miss.map((k) => `${k} ${LABEL[k]}`).join(", ")}` : "yes (I1–I6)"}{typeof m.portableNote === "string" && <span className="block text-bone/60">{m.portableNote}</span>}</dd></>;
          })()}
          <dt className="text-bone/55">Collection</dt><dd>{String(m.collection)}{(m.alsoIn as string[] | undefined)?.length ? ` (also in ${(m.alsoIn as string[]).join(", ")})` : ""}</dd>
          {typeof m.author === "string" && <><dt className="text-bone/55">Author</dt><dd>{m.author}</dd></>}
          {typeof m.source === "string" && <><dt className="text-bone/55">Source</dt><dd>{m.source}</dd></>}
          <dt className="text-bone/55">Licence</dt><dd>{(m.licence as string) ?? "unknown: check before publishing"}</dd>
          <dt className="text-bone/55">Risk</dt><dd>{String(m.risk)}</dd>
          {it.url && <><dt className="text-bone/55">Upstream</dt><dd><a href={it.url} className="underline underline-offset-4" target="_blank" rel="noreferrer">{it.url.replace(/^https:\/\//, "")}</a></dd></>}
          {works.length > 0 && <><dt className="text-bone/55">Works with</dt><dd className="flex flex-wrap gap-2">{works.map((w) => <Link key={w} href={`/library/t/${w}`} className="underline decoration-bone/30 underline-offset-4">{w}</Link>)}</dd></>}
          {(m.bundles as string[] | undefined)?.length ? <><dt className="text-bone/55">In packs</dt><dd>{[...(m.bundles as string[]), ...((m.workflows as string[] | undefined) ?? [])].join(" · ")}</dd></> : null}
        </dl>
      </Section>
    </>
  );
}
