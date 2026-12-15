import type { Metadata } from "next";
import Link from "next/link";
import { ItemCard } from "@/components/library/molecules/ItemCard";
import { CollectionHead, Tabs } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { DOMAINS } from "@/content/library/plays";
import { collection, type WithMine } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Plays" };
const VIEWS = ["plays", "discovered", "campaigns", "reels"] as const;

/** Plays: tools in stages → an outcome. Grouped by domain; reels and campaigns on their own tabs. */
export default function PlaysPage({ searchParams }: PageProps<"/library/plays">) {
  return (
    <Signed>
      {async (u) => {
        const q = await searchParams;
        const view = VIEWS.find((v) => v === q.view) ?? "plays";
        const { rows: all } = await collection(["play", "campaign", "reel"]);
        const rows = all.filter((r) => !r.meta?.pack); // skill packs live on /library/skills
        const plays = rows.filter((r) => r.kind === "play");
        const shown =
          view === "campaigns" ? rows.filter((r) => r.kind === "campaign")
          : view === "reels" ? rows.filter((r) => r.kind === "reel")
          : plays.filter((p) => view === "plays" || p.meta?.origin === "discovered");
        const groups = new Map<string, WithMine[]>();
        for (const r of shown) groups.set(r.subcategory ?? "Other", [...(groups.get(r.subcategory ?? "Other") ?? []), r]);
        const order = view === "plays" || view === "discovered" ? Object.values(DOMAINS).map((d) => d.label) : [...groups.keys()].sort();
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="Tools in stages → an outcome" title="Plays" n={plays.length}>
              <Tabs
                active={view}
                tabs={[
                  { key: "plays", label: "All plays", n: plays.length, href: "/library/plays" },
                  { key: "discovered", label: "Discovered", n: plays.filter((p) => p.meta?.origin === "discovered").length, href: "/library/plays?view=discovered" },
                  { key: "campaigns", label: "Campaigns", n: rows.filter((r) => r.kind === "campaign").length, href: "/library/plays?view=campaigns" },
                  { key: "reels", label: "Reels", n: rows.filter((r) => r.kind === "reel").length, href: "/library/plays?view=reels" },
                ]}
              />
              {u.role === "owner" && (
                <p className="mt-4"><Link href="/library/plays/discover" className="mono-label text-[0.72rem] text-bone/80 hover:text-bone">Discover new combinations →</Link></p>
              )}
            </CollectionHead>
            {order.filter((g) => groups.has(g)).map((g) => (
              <section key={g} className="mt-12">
                <h2 className="font-serif text-3xl">{g}<sup className="ml-1 text-[0.45em] text-bone/70">{groups.get(g)!.length}</sup></h2>
                <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {groups.get(g)!.map((p) => (
                    <li key={p.id}>
                      <ItemCard
                        c={p}
                        eyebrow={
                          p.kind === "play" ? `${(p.meta?.effort as string) ?? ""}${p.meta?.check === "warn" ? " · ⚠" : ""}${p.meta?.origin === "discovered" ? " · discovered" : ""}`
                          : p.kind === "reel" ? (p.recall ?? "Reel") : `${(p.meta?.plays as string[] | undefined)?.length ?? 0} plays`
                        }
                        className="h-full"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        );
      }}
    </Signed>
  );
}
