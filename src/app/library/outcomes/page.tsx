import type { Metadata } from "next";
import Link from "next/link";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Chain, CombineTabs, fmt } from "@/components/library/organisms/CombineViews";
import { Signed } from "@/components/library/organisms/Signed";
import { OUTCOME_DOMAINS } from "@/content/library/outcomes";
import { outcomeIndex } from "@/lib/library/combos";

export const metadata: Metadata = { title: "Outcomes" };

/** Every result your tools can produce together (COMBINATIONS_PLAN §2), grouped by domain, each with its shortest route. */
export default function OutcomesPage() {
  return (
    <Signed>
      {async (u) => {
        const rows = await outcomeIndex();
        const paths = rows.reduce((a, r) => a + r.paths, 0);
        const combos = rows.reduce((a, r) => a + r.combos, 0);
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="What your tools make together" title="Outcomes" n={rows.length}>
              <p className="mt-4 max-w-2xl text-bone/70">
                Each outcome is a chain of results where one tool&apos;s output is the next tool&apos;s input. Across {rows.length} outcomes there are{" "}
                <strong className="text-bone">{fmt(paths)}</strong> distinct routes and <strong className="text-bone">{fmt(combos)}</strong> concrete tool combinations.
              </p>
              <CombineTabs active="outcomes" owner={u.role === "owner"} />
            </CollectionHead>
            {OUTCOME_DOMAINS.map((d) => {
              const list = rows.filter((r) => r.domain === d);
              if (!list.length) return null;
              return (
                <section key={d} className="mt-12">
                  <h2 className="font-serif text-3xl">{d}<sup className="ml-1 text-[0.45em] text-bone/70">{list.length}</sup></h2>
                  <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {list.map((r) => (
                      <li key={r.key}>
                        <Link href={`/library/outcomes/${r.key}`} className="group flex h-full flex-col rounded-md border border-bone/10 bg-surface/50 p-4 transition-colors hover:border-bone/30">
                          <h3 className="font-serif text-xl group-hover:underline group-hover:decoration-bone/30 group-hover:underline-offset-4">{r.title}</h3>
                          <p className="mt-1 text-sm text-bone/65">{r.pitch}</p>
                          <div className="mt-4">{r.best && <Chain steps={r.best.steps} />}</div>
                          <p className="mt-auto pt-4 mono-label text-[0.58rem] text-bone/55">
                            {r.paths} route{r.paths === 1 ? "" : "s"} · {fmt(r.combos)} combinations{r.plays.length ? ` · ${r.plays.length} play${r.plays.length === 1 ? "" : "s"}` : ""}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        );
      }}
    </Signed>
  );
}
