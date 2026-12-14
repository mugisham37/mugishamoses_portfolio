"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ARTIFACTS, type Artifact } from "@/content/library/artifacts";

type T = { slug: string; title: string; subcategory: string | null; kind: string; edges: string[]; sure: string[] };
type P = { outcome: string; rank: number; chain: string[] };
type O = { key: string; title: string; domain: string; pitch: string };
const lbl = (a: string) => ARTIFACTS[a as Artifact]?.label ?? a;

/** "What can I make with these?" Pick tools; every outcome route is checked step by step against them. */
export function Builder({ tools, paths, outcomes }: { tools: T[]; paths: P[]; outcomes: O[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const byEdge = useMemo(() => {
    const m = new Map<string, T[]>();
    for (const t of tools) for (const e of t.edges) m.set(e, [...(m.get(e) ?? []), t]);
    // suggest hand-set and shelf matches before keyword ones
    for (const [e, ts] of m) ts.sort((a, b) => Number(b.sure.includes(e)) - Number(a.sure.includes(e)));
    return m;
  }, [tools]);

  const results = useMemo(() => {
    if (!picked.length) return [];
    const mine = picked.map((s) => bySlug.get(s)!).filter(Boolean);
    return outcomes
      .map((o) => {
        const best = paths
          .filter((p) => p.outcome === o.key)
          .map((p) => {
            const steps = p.chain.slice(1).map((b, i) => {
              const e = `${p.chain[i]}>${b}`;
              return { from: p.chain[i], to: b, by: mine.filter((t) => t.edges.includes(e)), suggest: (byEdge.get(e) ?? []).slice(0, 3) };
            });
            return { steps, missing: steps.filter((s) => !s.by.length).length, used: steps.filter((s) => s.by.length).length };
          })
          .sort((a, b) => a.missing - b.missing || b.used - a.used || a.steps.length - b.steps.length)[0];
        return best && best.used > 0 ? { o, ...best } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.missing - b.missing || b.used - a.used);
  }, [picked, paths, outcomes, bySlug, byEdge]);

  const matches = q.trim().length > 1
    ? tools.filter((t) => !picked.includes(t.slug) && (t.title.toLowerCase().includes(q.toLowerCase()) || (t.subcategory ?? "").toLowerCase().includes(q.toLowerCase()))).slice(0, 12)
    : [];
  const ready = results.filter((r) => r.missing === 0);
  const near = results.filter((r) => r.missing === 1);
  const far = results.filter((r) => r.missing > 1);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[22rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <label className="block">
          <span className="mono-label text-[0.6rem] text-bone/60">Add tools you have</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tools or shelves…"
            className="mt-2 w-full rounded border border-bone/20 bg-void px-3 py-2 text-bone placeholder:text-bone/40"
          />
        </label>
        {matches.length > 0 && (
          <ul className="mt-2 max-h-72 overflow-auto rounded border border-bone/10" role="listbox" aria-label="Matching tools">
            {matches.map((t) => (
              <li key={t.slug}>
                <button type="button" className="w-full px-3 py-1.5 text-left text-sm hover:bg-bone/10" onClick={() => { setPicked((p) => [...p, t.slug]); setQ(""); }}>
                  {t.title} <span className="mono-label text-[0.52rem] text-bone/50">{t.subcategory ?? t.kind}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Picked tools">
          {picked.map((s) => (
            <li key={s}>
              <button type="button" onClick={() => setPicked((p) => p.filter((x) => x !== s))} className="rounded-full border border-bone/30 px-2.5 py-0.5 text-sm hover:bg-bone/10" aria-label={`Remove ${bySlug.get(s)?.title}`}>
                {bySlug.get(s)?.title} ×
              </button>
            </li>
          ))}
        </ul>
        {picked.length > 0 && (
          <>
            <p className="mt-4 text-sm text-bone/60">
              {ready.length} ready · {near.length} one step away · {far.length} further
            </p>
            <button type="button" onClick={() => setPicked([])} className="mt-2 mono-label text-[0.58rem] text-bone/60 hover:text-bone">Clear</button>
          </>
        )}
      </aside>

      <div>
        {!picked.length && <p className="text-bone/60">Pick a few tools on the left. Every outcome route is checked against them: what you can make now, what&apos;s one tool away, and which tool would close the gap.</p>}
        {[["You can make these now", ready], ["One step away", near], ["Further away", far.slice(0, 12)]].map(([h, list]) =>
          (list as typeof results).length ? (
            <section key={h as string} className="mb-10">
              <h2 className="font-serif text-2xl">{h as string}<sup className="ml-1 text-[0.5em] text-bone/60">{(list as typeof results).length}</sup></h2>
              <ul className="mt-4 grid gap-3 xl:grid-cols-2">
                {(list as typeof results).map((r) => (
                  <li key={r.o.key} className="rounded-md border border-bone/10 bg-surface/50 p-4">
                    <Link href={`/library/outcomes/${r.o.key}`} className="font-serif text-xl hover:underline">{r.o.title}</Link>
                    <p className="text-[0.8rem] text-bone/55">{r.o.domain}</p>
                    <ol className="mt-3 space-y-1.5 text-sm">
                      {r.steps.map((s) => (
                        <li key={`${s.from}${s.to}`} className="flex flex-wrap gap-x-2">
                          <span className="text-bone/60">{lbl(s.from)} → {lbl(s.to)}:</span>
                          {s.by.length ? (
                            <span className="text-bone">{s.by.map((t) => t.title).join(", ")}</span>
                          ) : (
                            <span className="text-orange">
                              missing{s.suggest.length ? ": try " : ""}
                              {s.suggest.map((t, i) => (
                                <span key={t.slug}>{i > 0 && ", "}<Link href={`/library/t/${t.slug}`} className="underline underline-offset-2">{t.title}</Link></span>
                              ))}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}
