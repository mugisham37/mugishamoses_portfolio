import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CombinePicker } from "@/components/library/molecules/CombinePicker";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { CardRail } from "@/components/library/molecules/ItemCard";
import { Chain, PathSteps, fmt, label } from "@/components/library/organisms/CombineViews";
import { Signed } from "@/components/library/organisms/Signed";
import { OUTCOMES } from "@/content/library/outcomes";
import { outcome } from "@/lib/library/combos";

export async function generateMetadata({ params }: PageProps<"/library/outcomes/[key]">): Promise<Metadata> {
  const { key } = await params;
  return { title: OUTCOMES.find((o) => o.key === key)?.title ?? "Outcome" };
}

/** One outcome: signature plays, the best route with every tool per step, a picker for one concrete combination, and every other route. */
export default function OutcomePage({ params }: PageProps<"/library/outcomes/[key]">) {
  return (
    <Signed>
      {async () => {
        const { key } = await params;
        const d = await outcome(key);
        if (!d) notFound();
        const [best, ...rest] = d.paths;
        return (
          <div className="pb-24">
            <CollectionHead eyebrow={`${d.o.domain} · ends in ${label(d.o.goal)}`} title={d.o.title} n={d.o.paths}>
              <p className="mt-4 max-w-2xl text-bone/70">{d.o.pitch}</p>
              <p className="mt-2 mono-label text-[0.62rem] text-bone/55">
                {d.o.paths} route{d.o.paths === 1 ? "" : "s"} · {fmt(d.o.combos)} concrete tool combinations{d.paths.length < d.o.paths ? ` · best ${d.paths.length} shown` : ""}
              </p>
              <p className="mt-3"><Link href="/library/outcomes" className="mono-label text-[0.72rem] text-bone/80 hover:text-bone">← All outcomes</Link></p>
            </CollectionHead>

            {d.plays.length > 0 && (
              <section className="mt-10">
                <h2 className="font-serif text-2xl">Signature plays</h2>
                <p className="mt-1 text-sm text-bone/60">Written up step by step, with sources and a reality check.</p>
                <div className="mt-4"><CardRail items={d.plays} /></div>
              </section>
            )}

            {best && (
              <section className="mt-12">
                <h2 className="font-serif text-3xl">Best route</h2>
                <div className="mt-3"><Chain steps={best.steps} /></div>
                <p className="mt-2 text-sm text-bone/60">
                  Every tool that can do each step is listed. Bright ones are hand-set or come from the tool&apos;s shelf; dim ones matched on their card&apos;s description. {fmt(best.combos)} combinations on this route alone.
                </p>
                <div className="mt-5"><PathSteps p={best} tools={d.tools} /></div>
                <div className="mt-6">
                  <CombinePicker title={d.o.title} steps={best.steps.map((s) => ({ from: label(s.from), to: label(s.to), tools: s.tools.map((t) => d.tools[t]).filter(Boolean).map((t) => ({ slug: t.slug, title: t.title })) }))} />
                </div>
              </section>
            )}

            {rest.length > 0 && (
              <section className="mt-14">
                <h2 className="font-serif text-3xl">Other routes</h2>
                <ul className="mt-5 space-y-3">
                  {rest.map((p) => (
                    <li key={p.rank}>
                      <details className="rounded-md border border-bone/10 bg-surface/40 p-4">
                        <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                          <Chain steps={p.steps} />
                          <span className="mono-label text-[0.55rem] text-bone/50">{p.steps.length} steps · {fmt(p.combos)} combinations</span>
                        </summary>
                        <div className="mt-4"><PathSteps p={p} tools={d.tools} /></div>
                      </details>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        );
      }}
    </Signed>
  );
}
