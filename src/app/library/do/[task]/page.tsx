import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/atoms/Icon";
import { CategoryDot, FreshDot, PricingPill, Stars } from "@/components/library/atoms/Badges";
import { Thumb } from "@/components/library/atoms/Thumb";
import { Signed } from "@/components/library/organisms/Signed";
import { cn } from "@/lib/cn";
import { accentOf, isoDate, pricingLabel } from "@/lib/library/format";
import { TASK_FILTERS, taskData, type TaskRow } from "@/lib/library/tasks";
import { CardRail } from "@/components/library/molecules/ItemCard";
import { playsForTask } from "@/lib/library/plays";
import type { SessionUser } from "@/lib/library/session";

export const metadata: Metadata = { title: "Task" };
type Q = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const PER_STAGE = 6;
const COLS = [["stage", "Stage"], ["title", "Tool"], ["recall", "What it's for"], ["pricing", "Pricing"], ["license", "Licence"], ["stars", "★ Stars"], ["verified_on", "Verified"]] as const;

export default function TaskPage({ params, searchParams }: PageProps<"/library/do/[task]">) {
  return <Signed>{async (u) => <Task u={u} slug={(await params).task} q={await searchParams} />}</Signed>;
}

async function Task({ u, slug, q }: { u: SessionUser; slug: string; q: Q }) {
  const on = new Set(one(q.f).split(",").filter(Boolean));
  const view = one(q.view) === "compare" ? "compare" : "pipeline";
  const sort = COLS.some(([k]) => k === one(q.sort)) ? one(q.sort) : "stage";
  const dir = one(q.dir) === "desc" ? -1 : 1;
  const open = one(q.open);
  const [d, plays] = await Promise.all([taskData(u, slug, on), playsForTask(slug)]);
  if (!d) notFound();
  const { task, rows, total } = d;

  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ f: [...on].join(","), view: view === "pipeline" ? "" : view, sort: sort === "stage" ? "" : sort, dir: dir < 0 ? "desc" : "", open, ...patch })) if (v) p.set(k, v);
    const s = p.toString();
    return `/library/do/${slug}${s ? `?${s}` : ""}`;
  };
  const toggle = (k: string) => {
    const n = new Set(on);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    return href({ f: [...n].join(",") });
  };

  return (
    <div style={{ "--tone": `var(--color-${task.accent})` } as CSSProperties} className="pb-24 pt-4">
      <nav aria-label="Breadcrumb" className="mono-label text-[0.7rem] text-bone/60">
        <Link href="/library" className="hover:text-bone">Library</Link> › <Link href="/library/do" className="hover:text-bone">Tasks</Link> › <span className="text-bone">{task.title}</span>
      </nav>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="flex items-center gap-2 mono-label text-[0.7rem] text-bone/75"><span className="size-2.5 rounded-full bg-[color:var(--tone)]" />Task {String(task.position).padStart(2, "0")}</p>
          <h1 className="mt-2 font-serif text-[clamp(3rem,7vw,6rem)] leading-[.95]">{task.title}<sup className="ml-1 text-[0.4em] text-bone/80">{total}</sup></h1>
          {task.blurb && <p className="mt-3 mono-label text-[0.78rem] text-bone/70">{task.blurb}</p>}
        </div>
        <div className="flex items-center gap-4">
          <div role="group" aria-label="View" className="inline-flex rounded-full border border-bone/25 p-0.5">
            {(["pipeline", "compare"] as const).map((v) => (
              <Link key={v} href={href({ view: v === "pipeline" ? null : v })} aria-current={view === v ? "true" : undefined}
                className={cn("rounded-full px-4 py-1.5 mono-label text-[0.68rem]", view === v ? "bg-bone text-void" : "text-bone/75 hover:text-bone")}>{v}</Link>
            ))}
          </div>
          <a href={`/library/export/${slug}${on.size ? `?f=${[...on].join(",")}` : ""}`} className="mono-label text-[0.68rem] text-bone/75 hover:text-bone">Export CSV <Icon name="download" className="inline size-3.5" /></a>
        </div>
      </div>

      {plays.length > 0 && (
        <section className="mt-8" aria-label="Plays for this task">
          <p className="mb-3 mono-label text-[0.7rem] text-bone/70">Plays for this task · {plays.length}</p>
          <CardRail items={plays} eyebrow={(c) => String(c.meta?.effort ?? "")} />
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {TASK_FILTERS.map(([k, l]) => (
          <Link key={k} href={toggle(k)} aria-current={on.has(k) ? "true" : undefined}
            className={cn("inline-flex h-8 items-center gap-2 rounded-full border px-3.5 mono-label text-[0.68rem]", on.has(k) ? "border-bone bg-bone text-void" : "border-bone/30 text-bone/85 hover:border-bone/70")}>
            {l}{on.has(k) && <Icon name="close" className="size-3" />}
          </Link>
        ))}
        {on.size > 0 && <Link href={href({ f: null })} className="ml-auto inline-flex h-8 items-center rounded-full border border-bone/30 px-3.5 mono-label text-[0.68rem]">Clear all</Link>}
      </div>

      {view === "pipeline" ? (
        <>
        {/* D21 — phone stepper: tap a step or swipe the columns */}
        <nav aria-label="Stages" className="sticky top-16 z-30 -mx-[var(--spacing-gutter)] mt-8 flex gap-2 overflow-x-auto bg-void/90 px-[var(--spacing-gutter)] py-2 backdrop-blur md:hidden">
          {task.stages.map((st, si) => (
            <a key={st} href={`#stage-${si}`} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-bone/25 px-3.5 mono-label text-[0.65rem]">
              <span className="text-[color:var(--tone)]">{String(si + 1).padStart(2, "0")}</span>{st}
              <span className="text-bone/50">{rows.filter((r) => r.stage === st).length}</span>
            </a>
          ))}
        </nav>
        <ol className="mt-4 grid gap-5 max-md:-mx-[var(--spacing-gutter)] max-md:flex max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:px-[var(--spacing-gutter)] max-md:pb-3 md:mt-8 md:grid-cols-2 xl:auto-cols-fr xl:grid-flow-col">
          {task.stages.map((stage, si) => {
            const items = rows.filter((r) => r.stage === stage);
            const groups = collapseFamilies(items);
            const expanded = open === stage;
            const shown = expanded ? groups : groups.slice(0, PER_STAGE);
            return (
              <li key={stage} id={`stage-${si}`} className="flex min-w-0 scroll-mt-32 flex-col max-md:w-[85vw] max-md:shrink-0 max-md:snap-center">
                <div className="flex items-baseline gap-3 border-b border-bone/15 pb-2">
                  <span className="font-mono text-lg underline decoration-[color:var(--tone)] decoration-2 underline-offset-4">{String(si + 1).padStart(2, "0")}</span>
                  <h2 className="mono-label text-[0.95rem]">{stage}</h2>
                </div>
                <p className="mt-1.5 mono-label text-[0.65rem] text-bone/55">{items.length} items</p>
                <ul className="mt-4 flex flex-1 flex-col gap-3 rounded-md border border-bone/10 bg-surface/40 p-2">
                  {shown.map((g) => <StageCard key={g.head.id} g={g} />)}
                  {!items.length && <li className="p-4 text-sm text-bone/50">Nothing here with these filters.</li>}
                  {groups.length > PER_STAGE && (
                    <li className="mt-auto text-center">
                      <Link href={href({ open: expanded ? null : stage })} scroll={false} className="inline-block py-2 mono-label text-[0.65rem] text-bone/60 hover:text-bone">
                        {expanded ? "Show less" : `+${groups.length - PER_STAGE} more`}
                      </Link>
                    </li>
                  )}
                </ul>
              </li>
            );
          })}
        </ol>
        </>
      ) : (
        <Compare rows={sorted(rows, task.stages, sort, dir)} sort={sort} dir={dir} href={href} total={total} slug={slug} />
      )}
    </div>
  );
}

function collapseFamilies(items: TaskRow[]) {
  const out: { head: TaskRow; more: TaskRow[] }[] = [];
  const fam = new Map<string, { head: TaskRow; more: TaskRow[] }>();
  for (const r of items) {
    if (r.family && fam.has(r.family)) fam.get(r.family)!.more.push(r);
    else {
      const g = { head: r, more: [] as TaskRow[] };
      if (r.family) fam.set(r.family, g);
      out.push(g);
    }
  }
  return out;
}

function StageCard({ g }: { g: { head: TaskRow; more: TaskRow[] } }) {
  const c = g.head;
  return (
    <li>
      <Link href={`/library/t/${c.slug}`} style={{ "--tone": `var(--color-${accentOf(c.grp)})` } as CSSProperties}
        className="group grid grid-cols-[4.5rem_1fr] gap-3 rounded-sm border border-bone/10 border-t-2 border-t-[color:var(--tone)] bg-surface p-2.5 transition-colors hover:border-bone/30 hover:border-t-[color:var(--tone)]">
        <Thumb id={c.id} hasImage={c.has_image} title={c.title} accent={accentOf(c.grp)} size="sm" className="!aspect-square h-[4.5rem] rounded-xs" />
        <div className="min-w-0">
          {!["tool", "repo"].includes(c.kind) && <span className="mb-1 inline-block rounded-full border border-bone/30 px-1.5 mono-label text-[0.55rem]">{c.kind}</span>}
          <p className="truncate text-bone">{c.title}</p>
          {g.more.length ? (
            <p className="mt-1 mono-label text-[0.62rem] text-bone/65">{g.more.length + 1} variants</p>
          ) : (
            <p className="mt-0.5 line-clamp-2 text-[0.8rem] leading-snug text-bone/65">{c.recall?.replace(/^Use when (you )?(want|need)( to)? /i, "")}</p>
          )}
          <div className="mt-1.5 flex items-center gap-2">
            <PricingPill pricing={c.pricing} />
            <FreshDot verified={c.verified_on} />
            {c.pinned && <span className="mono-label text-[0.55rem] text-yellow">★ pinned</span>}
          </div>
        </div>
      </Link>
    </li>
  );
}

function sorted(rows: TaskRow[], stages: string[], key: string, dir: number) {
  const val = (r: TaskRow) => key === "stage" ? stages.indexOf(r.stage) : key === "stars" ? Number(String(r.stars ?? "").replace(/\D/g, "")) || 0 : String(r[key as keyof TaskRow] ?? "").toLowerCase();
  return [...rows].sort((a, b) => {
    const x = val(a), y = val(b);
    return (x < y ? -1 : x > y ? 1 : a.title.localeCompare(b.title)) * dir;
  });
}

function Compare({ rows, sort, dir, href, total, slug }: { rows: TaskRow[]; sort: string; dir: number; href: (p: Record<string, string | null>) => string; total: number; slug: string }) {
  return (
    <div className="mt-8">
      <div className="max-h-[75vh] overflow-auto rounded-md border border-bone/10">
        <table className="w-full min-w-[60rem] text-sm">
          <thead className="sticky top-0 z-10 bg-surface">
            <tr className="text-left">
              {COLS.map(([k, l]) => (
                <th key={k} scope="col" aria-sort={sort === k ? (dir > 0 ? "ascending" : "descending") : undefined} className="px-3 py-3 font-normal" colSpan={k === "title" ? 2 : 1}>
                  <Link href={href({ sort: k === "stage" ? null : k, dir: sort === k && dir > 0 ? "desc" : null })} className={cn("mono-label text-[0.65rem]", sort === k ? "text-bone" : "text-bone/60 hover:text-bone")}>
                    {l} {sort === k && (dir > 0 ? "▲" : "▼")}
                  </Link>
                </th>
              ))}
              <th className="px-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-t border-bone/10 hover:bg-bone/[.03]">
                <td className="px-3 py-2.5 mono-label text-[0.65rem] text-bone/75">{c.stage}</td>
                <td className="py-2.5 pl-3"><Thumb id={c.id} hasImage={c.has_image} title={c.title} accent={accentOf(c.grp)} size="sm" className="!aspect-square size-8 rounded-full" /></td>
                <td className="px-3 py-2.5"><span className="inline-flex items-center gap-2"><CategoryDot group={c.grp} /><Link href={`/library/t/${c.slug}`} className="hover:underline">{c.title}</Link>{c.warn && <Icon name="warn" className="size-3.5 text-orange" />}</span></td>
                <td className="max-w-xs truncate px-3 py-2.5 text-bone/70">{c.recall?.replace(/^Use when (you )?(want|need)( to)? /i, "")}</td>
                <td className="px-3 py-2.5 mono-label text-[0.65rem]">{pricingLabel(c.pricing) ?? "—"}</td>
                <td className="px-3 py-2.5 mono-label text-[0.65rem]">{c.license ?? "—"}</td>
                <td className="px-3 py-2.5">{c.stars ? <Stars n={c.stars} /> : "—"}</td>
                <td className="px-3 py-2.5"><span className="inline-flex items-center gap-2"><FreshDot verified={c.verified_on} /><span className="mono-label text-[0.62rem]">{isoDate(c.verified_on)?.slice(5) ?? "unverified"}</span></span></td>
                <td className="px-3 py-2.5">{c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${c.title} site`}><Icon name="arrow-up-right" /></a>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 mono-label text-[0.65rem] text-bone/60">{total} items · showing {rows.length} · <a href={`/library/export/${slug}`} className="underline underline-offset-4 hover:text-bone">Export CSV</a></p>
    </div>
  );
}
