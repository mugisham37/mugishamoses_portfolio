import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import {
  CategoryDot,
  FreshDot,
  Stars,
} from "@/components/library/atoms/Badges";
import { Thumb } from "@/components/library/atoms/Thumb";
import { ItemCard, ListRow } from "@/components/library/molecules/ItemCard";
import { FilterSheet } from "@/components/library/organisms/FilterSheet";
import { Signed } from "@/components/library/organisms/Signed";
import {
  GROUPS,
  LENS_INDUSTRIES,
  LENSES,
  type Lens,
} from "@/content/library/groups";
import { cn } from "@/lib/cn";
import { accentOf, groupOf, isoDate, pricingLabel } from "@/lib/library/format";
import { sql } from "@/lib/library/db";
import { CARD, scope, type Card } from "@/lib/library/queries";
import type { SessionUser } from "@/lib/library/session";

export const metadata: Metadata = { title: "Browse" };

type Q = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";
const PAGE = 48;

const FILTERS = [
  ["oss", "Open source"],
  ["free", "Free only"],
  ["freemium", "Freemium"],
  ["paid", "Paid"],
  ["fresh", "Verified < 90 days"],
  ["warn", "Has ⚠"],
  ["local", "Local / self-hosted"],
] as const;
const SORTS = [
  ["az", "A–Z"],
  ["verified", "Recently verified"],
  ["used", "Most used"],
  ["stars", "Most stars"],
  ["added", "Recently added"],
] as const;

export default function BrowsePage({
  searchParams,
}: PageProps<"/library/browse">) {
  return (
    <Signed>{async (u) => <Browse u={u} q={await searchParams} />}</Signed>
  );
}

async function Browse({ u, q }: { u: SessionUser; q: Q }) {
  const g = one(q.g);
  const sub = one(q.sub);
  const lens = (LENSES as readonly string[]).includes(one(q.lens))
    ? (one(q.lens) as Lens)
    : "all";
  const on = new Set(one(q.f).split(",").filter(Boolean));
  const flag = one(q.flag);
  const sort = SORTS.some(([k]) => k === one(q.sort)) ? one(q.sort) : "az";
  const view = ["grid", "list", "table"].includes(one(q.view))
    ? one(q.view)
    : "grid";
  const limit = Math.min(Number(one(q.n)) || PAGE, 1000);

  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const cur: Record<string, string> = {
      g,
      sub,
      lens: lens === "all" ? "" : lens,
      f: [...on].join(","),
      flag,
      sort: sort === "az" ? "" : sort,
      view: view === "grid" ? "" : view,
    };
    for (const [k, v] of Object.entries({ ...cur, ...patch }))
      if (v) p.set(k, v);
    const s = p.toString();
    return `/library/browse${s ? `?${s}` : ""}`;
  };
  const toggle = (k: string) => {
    const n = new Set(on);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    return href({ f: [...n].join(","), n: null });
  };

  const toolkit = sql`i.kind::text = any(${["tool", "repo", "learning_list", "kit", "component"]})`;
  const lensSql =
    lens === "all"
      ? sql``
      : sql`and (i.grp = any(${GROUPS.filter((x) => x.lens.includes(lens)).map((x) => x.key)}) or i.industries && ${LENS_INDUSTRIES[lens]})`;
  const pricing: string[] = [];
  if (on.has("oss")) pricing.push("free_open_source");
  if (on.has("free")) pricing.push("free", "free_open_source");
  if (on.has("freemium")) pricing.push("freemium");
  if (on.has("paid"))
    pricing.push("paid", "enterprise", "pay_per_use", "free_trial_paid");

  const where = sql`${scope(u)} and ${toolkit}
    ${g ? sql`and i.grp = ${g}` : sql``}
    ${sub ? sql`and i.subcategory = ${sub}` : sql``}
    ${lensSql}
    ${pricing.length ? sql`and i.pricing = any(${pricing})` : sql``}
    ${on.has("fresh") ? sql`and i.verified_on > now() - interval '90 days'` : sql``}
    ${on.has("warn") ? sql`and coalesce(array_length(i.warnings, 1), 0) > 0` : sql``}
    ${on.has("local") ? sql`and (i.tags && ${["local", "self-hosted", "offline", "open-model"]} or i.kind = 'repo')` : sql``}
    ${flag ? sql`and ui.flag = ${flag}` : sql``}`;
  const order = {
    az: sql`i.title`,
    verified: sql`i.verified_on desc nulls last, i.title`,
    used: sql`coalesce(ui.used_count, 0) desc, ui.last_used desc nulls last, i.title`,
    stars: sql`nullif(regexp_replace(i.github->>'stars', '\\D', '', 'g'), '')::int desc nulls last, i.title`,
    added: sql`i.created_at desc, i.title`,
  }[sort as "az"];

  const [rows, [{ total }], tree, flags] = await Promise.all([
    sql<
      (Card & {
        url: string | null;
        license: string | null;
        pinned: boolean | null;
      })[]
    >`
      select ${CARD}, i.url, i.github->>'license' as license, ui.pinned from items i
      left join user_item ui on ui.item_id = i.id and ui.user_id = ${u.id}
      where ${where} order by ${order} limit ${limit}`,
    sql<
      { total: number }[]
    >`select count(*)::int total from items i left join user_item ui on ui.item_id = i.id and ui.user_id = ${u.id} where ${where}`,
    sql<
      { grp: string; sub: string | null; n: number }[]
    >`select i.grp, i.subcategory sub, count(*)::int n from items i
      where ${scope(u)} and ${toolkit} and i.grp is not null group by 1, 2 order by 1, 3 desc`,
    sql<
      { flag: string; n: number }[]
    >`select ui.flag, count(*)::int n from user_item ui join items i on i.id = ui.item_id
      where ui.user_id = ${u.id} and ui.flag is not null and ${scope(u)} group by 1`,
  ]);
  const plain = JSON.parse(JSON.stringify(rows)) as typeof rows;
  const all = tree.reduce((a, r) => a + r.n, 0);
  const title =
    sub ||
    (g
      ? groupOf(g)?.label
      : flag
        ? { try: "Try this", using: "Using", dropped: "Dropped" }[flag]
        : "Everything") ||
    "Everything";

  const treeNav = (
    <>
          <ul className="mt-4 space-y-0.5 text-[0.95rem]">
            <li><TreeLink
              href={href({ g: null, sub: null, flag: null, n: null })}
              active={!g && !flag}
              dot="bone"
              label="All"
              n={all}
            /></li>
            {GROUPS.map((x) => {
              const subs = tree.filter((r) => r.grp === x.key);
              const n = subs.reduce((a, r) => a + r.n, 0);
              if (!n) return null;
              return (
                <li key={x.key}>
                  <TreeLink
                    href={href({ g: x.key, sub: null, flag: null, n: null })}
                    active={g === x.key && !sub}
                    dot={x.accent}
                    label={x.label}
                    n={n}
                  />
                  {g === x.key && (
                    <ul className="mb-2 ml-4 mt-1 border-l border-bone/10">
                      {subs
                        .filter((r) => r.sub)
                        .map((r) => (
                          <li key={r.sub}>
                            <Link
                              href={href({ g: x.key, sub: r.sub, n: null })}
                              aria-current={sub === r.sub ? "page" : undefined}
                              className={cn(
                                "-ml-px flex justify-between border-l-2 py-1.5 pl-4 pr-1 text-sm",
                                sub === r.sub
                                  ? "border-[color:var(--color-orange)] text-bone"
                                  : "border-transparent text-bone/60 hover:text-bone",
                              )}
                            >
                              <span className="truncate">{r.sub}</span>
                              <span className="mono-label text-[0.65rem]">
                                {r.n}
                              </span>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-8 border-t border-bone/10 pt-6 mono-label text-bone/80">
            My flags
          </p>
          <ul className="mt-3 space-y-0.5">
            {(
              [
                ["try", "Try this", "star"],
                ["using", "Using", "pin"],
                ["dropped", "Dropped", "close"],
              ] as const
            ).map(([k, l, ic]) => (
              <li key={k}>
                <Link
                  href={href({
                    flag: flag === k ? null : k,
                    g: null,
                    sub: null,
                    n: null,
                  })}
                  aria-current={flag === k ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xs px-1 py-1.5",
                    flag === k ? "text-bone" : "text-bone/70 hover:text-bone",
                  )}
                >
                  <Icon name={ic} /> <span className="flex-1">{l}</span>
                  <span className="mono-label text-[0.65rem]">
                    {flags.find((f) => f.flag === k)?.n ?? 0}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
    </>
  );

  return (
    <div className="grid gap-10 pb-24 pt-4 lg:grid-cols-[15rem_1fr]">
      {/* ---------- category tree */}
      <aside className="lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto lg:border-r lg:border-bone/10 lg:pr-6">
        <details className="lg:hidden">
          <summary className="mono-label text-bone/80 cursor-pointer">
            Categories
          </summary>
          {treeNav}
        </details>
        <div className="hidden lg:block">
          <p className="mono-label text-bone/80">Categories</p>
          {treeNav}
        </div>
      </aside>

      {/* ---------- results */}
      <section aria-labelledby="browse-h" className="min-w-0">
        <nav
          aria-label="Breadcrumb"
          className="mono-label text-[0.7rem] text-bone/60"
        >
          <Link href="/library" className="hover:text-bone">
            Library
          </Link>{" "}
          ›{" "}
          <Link href="/library/browse" className="hover:text-bone">
            Browse
          </Link>
          {g && (
            <>
              {" "}
              ›{" "}
              <Link href={href({ sub: null })} className="hover:text-bone">
                {groupOf(g)?.label}
              </Link>
            </>
          )}
          {sub && (
            <>
              {" "}
              › <span className="text-bone">{sub}</span>
            </>
          )}
        </nav>
        <h1
          id="browse-h"
          className="mt-3 font-serif text-[clamp(3rem,7vw,6rem)] leading-none"
        >
          {title}
          <sup className="ml-1 align-super text-[0.35em] text-bone/80">
            {total}
          </sup>
        </h1>

        <FilterSheet active={on.size + (lens === "all" ? 0 : 1) + (sort === "az" ? 0 : 1)}>
        <nav
          aria-label="Lens"
          className="mt-5 flex flex-wrap gap-x-5 gap-y-2 mono-label text-[0.8rem]"
        >
          {LENSES.map((l) => (
            <Link
              key={l}
              href={href({ lens: l === "all" ? null : l, n: null })}
              aria-current={lens === l ? "page" : undefined}
              className={cn(
                "border-b-2 pb-1",
                lens === l
                  ? "border-bone text-bone"
                  : "border-transparent text-bone/55 hover:text-bone",
              )}
            >
              {l}
            </Link>
          ))}
        </nav>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {FILTERS.map(([k, l]) => (
            <Link
              key={k}
              href={toggle(k)}
              aria-current={on.has(k) ? "true" : undefined}
              className={cn(
                "inline-flex h-8 items-center gap-2 rounded-full border px-3.5 mono-label text-[0.68rem]",
                on.has(k)
                  ? "border-bone bg-bone text-void"
                  : "border-bone/30 text-bone/85 hover:border-bone/70",
              )}
            >
              {l}
              {on.has(k) && <Icon name="close" className="size-3" />}
            </Link>
          ))}
          {on.size > 0 && (
            <Link
              href={href({ f: null, n: null })}
              className="ml-1 mono-label text-[0.68rem] text-bone/60 underline underline-offset-4 hover:text-bone"
            >
              Clear all
            </Link>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-4">
          <details className="relative">
            <summary className="cursor-pointer list-none mono-label text-[0.7rem] text-bone/80">
              Sort: {SORTS.find(([k]) => k === sort)?.[1]}{" "}
              <Icon name="chevron-down" className="inline size-3.5" />
            </summary>
            <ul className="absolute right-0 z-20 mt-2 w-52 rounded-md border border-bone/15 bg-surface p-1.5 shadow-2xl">
              {SORTS.map(([k, l]) => (
                <li key={k}>
                  <Link
                    href={href({ sort: k, n: null })}
                    className={cn(
                      "block rounded-xs px-3 py-2 text-sm hover:bg-bone/[.06]",
                      k === sort && "text-yellow",
                    )}
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
          <div role="group" aria-label="View" className="inline-flex gap-1.5">
            {(["grid", "list", "table"] as const).map((v) => (
              <Link
                key={v}
                href={href({ view: v === "grid" ? null : v })}
                aria-current={view === v ? "true" : undefined}
                className={cn(
                  "inline-flex h-8 items-center rounded-full border px-4 mono-label text-[0.68rem]",
                  view === v
                    ? "border-bone bg-bone text-void"
                    : "border-bone/25 text-bone/80 hover:border-bone/60",
                )}
              >
                {v}
              </Link>
            ))}
          </div>
        </div>
        </FilterSheet>

        <h2 className="sr-only">Results</h2>
        {plain.length === 0 ? (
          <div className="mt-16 rounded-md border border-bone/10 p-12 text-center">
            <p className="font-serif text-3xl">Nothing matches.</p>
            <p className="mt-2 text-bone/60">
              Loosen a filter, or{" "}
              <Link href="/library/browse" className="underline">
                see everything
              </Link>
              .
            </p>
          </div>
        ) : view === "grid" ? (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {plain.map((c) => (
              <li key={c.id}>
                <ItemCard c={c} className="h-full" />
              </li>
            ))}
          </ul>
        ) : view === "list" ? (
          <ul className="mt-6 border-t border-bone/10">
            {plain.map((c, i) => (
              <ListRow key={c.id} c={c} n={i + 1} />
            ))}
          </ul>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[56rem] text-sm">
              <thead className="sticky top-0 bg-void">
                <tr className="border-b border-bone/15 text-left mono-label text-[0.65rem] text-bone/60">
                  <th className="py-3 pr-3 font-normal" colSpan={2}>
                    Tool
                  </th>
                  <th className="py-3 pr-3 font-normal">What it's for</th>
                  <th className="py-3 pr-3 font-normal">Category</th>
                  <th className="py-3 pr-3 font-normal">Pricing</th>
                  <th className="py-3 pr-3 font-normal">Licence</th>
                  <th className="py-3 pr-3 font-normal">Stars</th>
                  <th className="py-3 pr-3 font-normal">Verified</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {plain.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-bone/10 hover:bg-bone/[.03]"
                  >
                    <td className="py-2.5 pr-3">
                      <Thumb
                        id={c.id}
                        hasImage={c.has_image}
                        title={c.title}
                        accent={accentOf(c.grp)}
                        size="sm"
                        className="h-7 w-9 rounded-xs !aspect-auto"
                      />
                    </td>
                    <td className="py-2.5 pr-3">
                      <Link
                        href={`/library/t/${c.slug}`}
                        className="hover:underline"
                      >
                        {c.title}
                      </Link>
                    </td>
                    <td className="max-w-sm truncate py-2.5 pr-3 text-bone/65">
                      {c.recall?.replace(
                        /^Use when (you )?(want|need)( to)? /i,
                        "",
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <CategoryDot group={c.grp} />
                        {c.subcategory}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 mono-label text-[0.65rem]">
                      {pricingLabel(c.pricing) ?? "—"}
                    </td>
                    <td className="py-2.5 pr-3 mono-label text-[0.65rem]">
                      {c.license ?? "—"}
                    </td>
                    <td className="py-2.5 pr-3">
                      {c.stars ? <Stars n={c.stars} /> : "—"}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <FreshDot verified={c.verified_on} />
                        <span className="mono-label text-[0.62rem]">
                          {isoDate(c.verified_on)?.slice(5) ?? "—"}
                        </span>
                      </span>
                    </td>
                    <td className="py-2.5">
                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${c.title} site`}
                        >
                          <Icon name="arrow-up-right" />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {plain.length < total && (
          <div className="mt-10 flex items-center gap-6">
            <span className="h-px flex-1 bg-bone/10" />
            <Link
              href={href({ n: String(limit + PAGE) })}
              scroll={false}
              className="mono-label text-[0.7rem] text-bone/70 hover:text-bone"
            >
              {plain.length} of {total} · Show more
            </Link>
            <span className="h-px flex-1 bg-bone/10" />
          </div>
        )}
      </section>
    </div>
  );
}

function TreeLink({
  href,
  active,
  dot,
  label,
  n,
}: {
  href: string;
  active: boolean;
  dot: string;
  label: string;
  n: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xs px-1 py-1.5",
        active ? "text-bone" : "text-bone/75 hover:text-bone",
      )}
    >
      <span
        aria-hidden
        className="size-2.5 rounded-full"
        style={{ background: `var(--color-${dot})` }}
      />
      <span className="flex-1">{label}</span>
      <span className="mono-label text-[0.68rem] text-bone/60">{n}</span>
    </Link>
  );
}

