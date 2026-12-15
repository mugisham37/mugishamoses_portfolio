import type { Metadata } from "next";
import Link from "next/link";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { CardRail } from "@/components/library/molecules/ItemCard";
import { CombineTabs, fmt } from "@/components/library/organisms/CombineViews";
import { Signed } from "@/components/library/organisms/Signed";
import { coverage } from "@/lib/library/combos";

export const metadata: Metadata = { title: "Coverage" };

/** C1–C6 (COMBINATIONS_PLAN §0): what "complete" means, measured after every sync, with the list behind each number. */
export default function CoveragePage() {
  return (
    <Signed owner>
      {async (u) => {
        const d = await coverage();
        if (!d) return <p className="pt-28 text-bone/70">No combine run yet. Run <code>npm run library:combine</code>.</p>;
        const { c } = d;
        const inferred = c.c6_inferred?.length ?? c.c6_basis.shelf + c.c6_basis.none;
        const rows: { id: string; what: string; value: string; ok: boolean; note: string }[] = [
          { id: "C1", what: "Every tool sits in at least one combination", value: `${c.c1_orphans.length} orphan`, ok: c.c1_orphans.length === 0, note: `${c.tools} tools, prompts, guides, kits and components profiled` },
          { id: "C2", what: "Every result a tool makes ends up in an outcome", value: `${c.c2_uncovered.length} uncovered`, ok: c.c2_uncovered.length === 0, note: `${c.artifacts} result types` },
          { id: "C3", what: "Every outcome has its routes worked out", value: `${c.c3_no_path.length} without a route`, ok: c.c3_no_path.length === 0, note: `${c.outcomes} outcomes · ${fmt(c.paths)} routes · ${fmt(c.combos)} combinations` },
          { id: "C4", what: "Every capable tool is listed in each step", value: `${c.c4_thin_steps.length} one-tool step${c.c4_thin_steps.length === 1 ? "" : "s"}`, ok: true, note: "Steps hold every matching tool by construction; one-tool steps are where a second option would help" },
          { id: "C5", what: "Process reels become plays", value: `${c.c5_unplayed_reels.length} of ${c.c5_process_reels} unplayed`, ok: c.c5_unplayed_reels.length === 0, note: `${c.c5_plays} plays · ${c.c5_upgraded} carry an upgrade over their reel` },
          { id: "C6", what: "Capabilities come from a source", value: `${inferred} tools guessed from shelf`, ok: inferred === 0, note: `${c.c6_basis.set} hand-set · ${c.c6_basis.card} read from their card · ${c.c6_basis.shelf} defined by kind (platforms, components, kits)` },
          ...(c.c7_skills != null ? [
            { id: "C7", what: "Every skill sits in an outcome route", value: `${c.c7_unplaced.length} of ${c.c7_skills} unplaced`, ok: c.c7_unplaced.length === 0, note: "Skills appear under each step as the agent option" },
            { id: "C8", what: "Every skill is independent (I1–I6)", value: `${c.c8_not_independent.length} not yet`, ok: c.c8_not_independent.length === 0, note: c.c8_not_independent.slice(0, 12).join(", ") },
            { id: "C9", what: "Every product-tied skill has a portable version", value: `${c.c9_unadapted.length} of ${c.c9_coupled} without`, ok: c.c9_unadapted.length === 0, note: "Install folder and chat prompt are generated for every target; this counts rewrites of product-specific text" },
          ] : []),
        ];
        return (
          <div className="pb-24">
            <CollectionHead eyebrow={`Last run ${new Date(c.at).toLocaleString("en-GB")}`} title="Coverage" n={rows.filter((r) => !r.ok).length}>
              <p className="mt-4 max-w-2xl text-bone/70">The number above is checks still open. Each runs after every sync (or <code>npm run library:combine</code>).</p>
              <CombineTabs active="coverage" owner={u.role === "owner"} />
            </CollectionHead>
            <table className="mt-8 w-full text-left text-sm">
              <thead className="mono-label text-[0.58rem] text-bone/55"><tr><th className="py-2 pr-3">Check</th><th className="pr-3">What</th><th className="pr-3">Now</th><th>Detail</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-bone/10 align-top">
                    <td className="py-3 pr-3 font-mono">{r.id}</td>
                    <td className="py-3 pr-3 text-bone/85">{r.what}</td>
                    <td className={`py-3 pr-3 whitespace-nowrap ${r.ok ? "text-ok" : "text-orange"}`}>{r.ok ? "✓ " : "○ "}{r.value}</td>
                    <td className="py-3 text-bone/60">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {c.c1_orphans.length > 0 && (
              <section className="mt-12">
                <h2 className="font-serif text-2xl">Orphan tools</h2>
                <ul className="mt-3 space-y-1 text-sm">{c.c1_orphans.map((o) => <li key={o.slug}><Link href={`/library/t/${o.slug}`} className="hover:underline">{o.title}</Link> <span className="text-bone/50">· {o.subcategory} · {o.why}</span></li>)}</ul>
              </section>
            )}
            {c.c4_thin_steps.length > 0 && (
              <section className="mt-12">
                <h2 className="font-serif text-2xl">One-tool steps</h2>
                <ul className="mt-3 space-y-1 text-sm text-bone/75">{c.c4_thin_steps.map((s) => <li key={s}>{s}</li>)}</ul>
              </section>
            )}
            {d.reels.length > 0 && (
              <section className="mt-12">
                <h2 className="font-serif text-2xl">Process reels with no play yet</h2>
                <div className="mt-4"><CardRail items={d.reels} /></div>
              </section>
            )}
          </div>
        );
      }}
    </Signed>
  );
}
