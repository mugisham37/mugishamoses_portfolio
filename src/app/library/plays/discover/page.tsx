import type { Metadata } from "next";
import Link from "next/link";
import { CandidateActions } from "@/components/library/molecules/CandidateActions";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { OUTCOMES, ROLES, SHELF_ROLES } from "@/content/library/roles";
import { discover } from "@/lib/library/plays";

export const metadata: Metadata = { title: "Discover plays" };

/** The combination engine (PLAYS_PLAN §2.3): generated candidates, gaps, unplayed shelves and the role matrix. */
export default function DiscoverPage() {
  return (
    <Signed owner>
      {async () => {
        const d = await discover();
        const byTemplate = OUTCOMES.map((o) => ({ o, rows: d.cands.filter((c) => c.template === o.key) })).filter((x) => x.rows.length);
        const unplayedTotal = d.unplayed.reduce((a, r) => a + r.n, 0);
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="Combinations your tools make that no play covers yet" title="Discover" n={d.cands.length}>
              <p className="mt-4 max-w-2xl text-bone/70">
                Each candidate fills an outcome&apos;s role chain with your tools, ranked by tools you mark <em>using</em>, tools a reel showed working, and free ones. Promote what&apos;s worth writing up as a play; dismiss the rest (it stays dismissed after syncs).
              </p>
              <p className="mt-3"><Link href="/library/plays" className="mono-label text-[0.72rem] text-bone/80 hover:text-bone">← All plays</Link></p>
            </CollectionHead>

            {byTemplate.map(({ o, rows }) => (
              <section key={o.key} className="mt-12">
                <h2 className="font-serif text-3xl">{o.title}</h2>
                <p className="mt-1 mono-label text-[0.62rem] text-bone/55">{o.chain.join(" → ")} · {o.medium}</p>
                <ul className="mt-5 grid gap-4 lg:grid-cols-2">
                  {rows.map((c) => (
                    <li key={c.key} className="rounded-md border border-bone/10 bg-surface/50 p-4">
                      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                        {c.chain.map((s, i) => (
                          <li key={s.slug} className="flex items-center gap-2">
                            {i > 0 && <span aria-hidden className="text-bone/40">→</span>}
                            <span className="mono-label text-[0.55rem] text-bone/50">{s.role}</span>
                            <Link href={`/library/t/${s.slug}`} className="underline decoration-bone/30 underline-offset-4 hover:decoration-bone">{s.title}</Link>
                          </li>
                        ))}
                      </ol>
                      <p className="mt-2 mono-label text-[0.55rem] text-bone/50">score {c.score.toFixed(1)}</p>
                      <CandidateActions
                        k={c.key}
                        status={c.status}
                        stub={`{ slug: "${o.key}-${c.chain[0].slug}", title: "${o.title}", outcome: "", domain: "build", personas: [], stages: [${c.chain.map((s) => `{ name: "${s.role}", does: "", tools: ["${s.slug}"] }`).join(", ")}], reels: [], proof: "", check: "ok", checkNote: "", effort: "", origin: "discovered" },`}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="mt-16 grid gap-5 lg:grid-cols-2">
              <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
                <h2 className="font-serif text-2xl">Gaps</h2>
                <p className="mt-1 text-sm text-bone/65">Tools plays name that have no card yet. Add them from the Inbox.</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {d.missing.map((m) => <li key={m} className="rounded-full border border-dashed border-bone/30 px-3 py-1 text-sm text-bone/75">{m}</li>)}
                </ul>
                {d.gaps.length > 0 && <p className="mt-3 text-sm text-bone/60">Unresolved links: {d.gaps.join(", ")}</p>}
              </div>
              <div className="rounded-md border border-bone/10 bg-surface/50 p-5">
                <h2 className="font-serif text-2xl">Unplayed shelves</h2>
                <p className="mt-1 text-sm text-bone/65">{unplayedTotal} tools are in no play yet. Biggest shelves first: start new plays here.</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {d.unplayed.slice(0, 14).map((r) => (
                    <li key={r.subcategory ?? "none"}>
                      <Link href={`/library/browse?sub=${encodeURIComponent(r.subcategory ?? "")}`} className="text-bone hover:underline">{r.subcategory ?? "Unsorted"}</Link>
                      <span className="ml-2 mono-label text-[0.58rem] text-bone/55">{r.n}</span>
                      <span className="ml-2 text-bone/55">{r.sample.slice(0, 4).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="mt-16">
              <h2 className="font-serif text-3xl">Role matrix</h2>
              <p className="mt-1 text-sm text-bone/65">Which shelves fill which role. Thin columns are roles where you have few tools.</p>
              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="mono-label text-[0.55rem] text-bone/55">
                      <th className="py-2 pr-4">Shelf</th>
                      {ROLES.map((r) => <th key={r} className="px-1.5 py-2 [writing-mode:vertical-rl]">{r}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(SHELF_ROLES).map(([shelf, v]) => (
                      <tr key={shelf} className="border-t border-bone/5">
                        <td className="py-1.5 pr-4 capitalize text-bone/80">{shelf}</td>
                        {ROLES.map((r) => <td key={r} className="px-1.5 text-center">{v.roles.includes(r) ? <span className="inline-block size-2.5 rounded-full bg-[color:var(--color-lilac)]" aria-label="yes" /> : ""}</td>)}
                      </tr>
                    ))}
                    <tr className="border-t border-bone/20 mono-label text-[0.58rem] text-bone/60">
                      <td className="py-2 pr-4">shelves per role</td>
                      {ROLES.map((r) => <td key={r} className="text-center">{Object.values(SHELF_ROLES).filter((v) => v.roles.includes(r)).length}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        );
      }}
    </Signed>
  );
}
