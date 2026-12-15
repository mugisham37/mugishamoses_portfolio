import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { CardRail, ItemCard, ListRow } from "@/components/library/molecules/ItemCard";
import { DoorTile } from "@/components/library/molecules/DoorTile";
import { Shuffle } from "@/components/library/molecules/Shuffle";
import { cn } from "@/lib/cn";
import { homeData, tasksWithThumbs } from "@/lib/library/home";
import { lastSync } from "@/lib/library/queries";
import type { SessionUser } from "@/lib/library/session";

const BROWSE = [
  ["Tools", "/library/browse", ["tool", "learning_list"]],
  ["Repos", "/library/browse?f=oss", ["repo"]],
  ["Prompts", "/library/prompts", ["prompt"]],
  ["Guides", "/library/guides", ["guide"]],
  ["Video notes", "/library/videos", ["video"]],
  ["Books", "/library/books", ["book"]],
  ["Films", "/library/films", ["film", "game"]],
  ["Learning", "/library/browse?g=learning", ["platform"]],
  ["Kits", "/library/kits", ["kit", "component"]],
  ["Plays", "/library/plays", ["play", "campaign"]],
  ["Reels", "/library/plays?view=reels", ["reel"]],
  ["Skills", "/library/skills", ["skill"]],
  ["Jobs", "/library/jobs", ["job"]],
] as const;

/** D13 — Home. */
export async function LibraryHome({ user, seed }: { user: SessionUser; seed: string }) {
  const owner = user.role === "owner";
  const [tasks, d, sync] = await Promise.all([tasksWithThumbs(user), homeData(user, seed), lastSync()]);
  const tools = (d.kinds.tool ?? 0) + (d.kinds.repo ?? 0) + (d.kinds.learning_list ?? 0);
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  return (
    <div className="space-y-16 pb-24 pt-4">
      <header>
        <p className="mono-label text-[0.72rem] text-bone/70">{today} · {tools} tools{sync && ` · last sync ${sync.slice(0, 10)}`}</p>
        <h1 className="mt-3 font-serif text-[clamp(3rem,7.5vw,6.5rem)] leading-[.95] tracking-tight">What are you making today?</h1>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <p className="mono-label text-[0.8rem] text-bone/70">Pick a job. I'll show you what you already have.</p>
          <Link href="/library/do" className="mono-label text-[0.72rem] text-bone/80 hover:text-bone">{tasks.length} tasks · all <Icon name="arrow-right" className="inline size-3.5" /></Link>
        </div>
        <h2 className="sr-only">Tasks</h2>
        <ul className="-mx-1 mt-6 flex snap-x gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]">
          {tasks.map((t, i) => (
            <li key={t.slug} className="w-52 shrink-0 snap-start md:w-56"><DoorTile t={t} index={i} /></li>
          ))}
        </ul>
      </header>

      <section aria-labelledby="pinned-h">
        <div className="flex items-end justify-between">
          <h2 id="pinned-h" className="font-serif text-5xl">Pinned<sup className="ml-1 text-[0.4em] text-bone/70">{String(d.pinned.length).padStart(2, "0")}</sup></h2>
          <Link href="/library/browse?flag=using" className="mono-label text-[0.72rem] text-bone/70 hover:text-bone">Using →</Link>
        </div>
        {d.pinned.length ? (
          <div className="mt-6"><CardRail items={d.pinned} /></div>
        ) : (
          <p className="mt-6 rounded-md border border-dashed border-bone/15 p-8 text-bone/60">Pin the tools you reach for most — they'll wait for you here. Open any item and press <span className="mono-label">Pin</span>.</p>
        )}
      </section>

      <div className={cn("grid gap-6", owner && "lg:grid-cols-[1.35fr_1fr]")}>
        <section aria-labelledby="re-h" className="rounded-lg border border-bone/10 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="re-h" className="font-serif text-5xl">Rediscover<sup className="ml-1 text-[0.4em] text-bone/70">{String(d.rediscover.length).padStart(2, "0")}</sup></h2>
              <p className="mt-1 mono-label text-[0.68rem] text-bone/60">Saved, never opened</p>
            </div>
            <Shuffle />
          </div>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {d.rediscover.map((c) => <li key={c.id}><ItemCard c={c} className="h-full" /></li>)}
          </ul>
        </section>
        {owner && (
          <section aria-labelledby="att-h" className="flex flex-col rounded-lg border border-bone/10 p-5">
            <div className="flex items-start justify-between">
              <h2 id="att-h" className="font-serif text-4xl">Needs attention</h2>
              <span className="mono-label text-[0.65rem] text-bone/60">Owner</span>
            </div>
            <ul className="mt-5 divide-y divide-bone/10">
              {d.attention.map((a) => (
                <li key={`${a.id}-${a.reason}`}>
                  <Link href={`/library/t/${a.slug}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 py-3 hover:bg-bone/[.03]">
                    {a.tone === "red" ? <Icon name="warn" className="size-4 text-pink" /> : <span className={cn("size-2.5 rounded-full", a.tone === "amber" ? "bg-orange" : "bg-mute")} />}
                    <span className="truncate">{a.title}</span>
                    <span className="text-sm text-bone/60">{a.reason}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/library/attention" className="mt-auto pt-6 mono-label text-[0.72rem] text-bone/75 hover:text-bone">See all →</Link>
          </section>
        )}
      </div>

      <section aria-labelledby="recent-h" className="rounded-lg border border-bone/10 p-5">
        <h2 id="recent-h" className="font-serif text-4xl">Recently added</h2>
        <ul className="mt-4 border-t border-bone/10">{d.recent.map((c, i) => <ListRow key={c.id} c={c} n={i + 1} />)}</ul>
      </section>

      <section aria-labelledby="combine-h" className="grid gap-3 sm:grid-cols-3">
        <h2 id="combine-h" className="sr-only">Combinations</h2>
        {([
          ["Outcomes", "/library/outcomes", "Everything your tools make together, route by route"],
          ["What can I make?", "/library/combine", "Pick tools, see what they reach and what's missing"],
          ["Map", "/library/outcomes/map", "Results as nodes, tools as the links between them"],
        ] as const).map(([l, href, sub]) => (
          <Link key={l} href={href} className="rounded-md border border-bone/10 bg-surface p-4 hover:border-bone/30">
            <span className="font-serif text-2xl">{l}</span>
            <span className="mt-1 block text-sm text-bone/60">{sub}</span>
          </Link>
        ))}
      </section>

      <section aria-labelledby="browse-h">
        <h2 id="browse-h" className="mono-label text-bone/80">Browse</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
          {BROWSE.map(([l, href, ks]) => {
            const n = ks.reduce((a, k) => a + (d.kinds[k] ?? 0), 0);
            if (!n) return null;
            return (
              <li key={l}>
                <Link href={href} className="flex h-24 flex-col justify-between rounded-md border border-bone/10 bg-surface p-3.5 hover:border-bone/30">
                  <span className="mono-label text-[0.68rem] text-bone/75">{l}</span>
                  <span className="font-serif text-3xl leading-none">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-bone/10 pt-6 mono-label text-[0.65rem] text-bone/55">
        <span>Private · not indexed{sync && ` · synced ${sync.slice(0, 10)}`}</span>
        <Link href="/" className="hover:text-bone">← Portfolio</Link>
      </footer>
    </div>
  );
}
