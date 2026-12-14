import type { Metadata } from "next";
import Link from "next/link";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { ArtifactChip, CombineTabs, label } from "@/components/library/organisms/CombineViews";
import { Signed } from "@/components/library/organisms/Signed";
import { ARTIFACT_GROUPS, ARTIFACTS, type Artifact } from "@/content/library/artifacts";
import { graphEdges } from "@/lib/library/combos";

export const metadata: Metadata = { title: "Map of results" };

const COL = 132, ROW = 40, TOP = 46;
const pos = new Map<string, { x: number; y: number }>();
for (const [c, g] of ARTIFACT_GROUPS.entries())
  Object.entries(ARTIFACTS).filter(([, v]) => v.group === g).forEach(([k], r) => pos.set(k, { x: 66 + c * COL, y: TOP + r * ROW }));
const H = TOP + Math.max(...ARTIFACT_GROUPS.map((g) => Object.values(ARTIFACTS).filter((v) => v.group === g).length)) * ROW;
const W = ARTIFACT_GROUPS.length * COL;

/** The artifact graph: results as nodes, tools as the edges between them. Pick a node to see what makes it and what it feeds. */
export default function MapPage({ searchParams }: PageProps<"/library/outcomes/map">) {
  return (
    <Signed>
      {async (u) => {
        const q = await searchParams;
        const sel = typeof q.a === "string" && q.a in ARTIFACTS ? (q.a as Artifact) : null;
        const edges = await graphEdges();
        const max = Math.max(1, ...edges.map((e) => e.n));
        const into = sel ? edges.filter((e) => e.b === sel) : [];
        const out = sel ? edges.filter((e) => e.a === sel) : [];
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="Results as nodes, tools as the links between them" title="Map" n={edges.length}>
              <p className="mt-4 max-w-2xl text-bone/70">Each line is a set of tools that turn one result into another; thicker means more tools. Pick a result to light up its routes.</p>
              <CombineTabs active="graph" owner={u.role === "owner"} />
            </CollectionHead>
            <div className="mt-8 overflow-x-auto rounded-md border border-bone/10 bg-surface/30">
              <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[1100px]" role="img" aria-label="Artifact graph">
                {ARTIFACT_GROUPS.map((g, c) => (
                  <text key={g} x={66 + c * COL} y={22} textAnchor="middle" className="fill-bone/50 text-[9px] uppercase tracking-wider">{g}</text>
                ))}
                {edges.map((e) => {
                  const a = pos.get(e.a), b = pos.get(e.b);
                  if (!a || !b) return null;
                  const on = sel && (e.a === sel || e.b === sel);
                  const mx = (a.x + b.x) / 2;
                  return (
                    <path
                      key={`${e.a}${e.b}`}
                      d={`M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`}
                      fill="none"
                      stroke={on ? (e.a === sel ? "var(--color-yellow)" : "var(--color-cyan)") : "var(--color-bone)"}
                      strokeOpacity={sel ? (on ? 0.85 : 0.04) : 0.1 + (0.35 * e.n) / max}
                      strokeWidth={0.6 + (3 * e.n) / max}
                    >
                      <title>{`${label(e.a)} → ${label(e.b)}: ${e.n} tools`}</title>
                    </path>
                  );
                })}
                {[...pos.entries()].map(([k, p]) => (
                  <Link key={k} href={sel === k ? "/library/outcomes/map" : `/library/outcomes/map?a=${k}`} scroll={false}>
                    <rect x={p.x - 58} y={p.y - 12} width={116} height={24} rx={12} className={sel === k ? "fill-bone" : "fill-surface stroke-bone/30 hover:stroke-bone"} strokeWidth={1} />
                    <text x={p.x} y={p.y + 4} textAnchor="middle" className={`text-[10px] ${sel === k ? "fill-void" : "fill-bone"}`}>{label(k).length > 19 ? `${label(k).slice(0, 18)}…` : label(k)}</text>
                  </Link>
                ))}
              </svg>
            </div>
            {sel && (
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {[["What makes it", into, "a"], ["What it feeds", out, "b"]].map(([h, list, side]) => (
                  <section key={h as string} className="rounded-md border border-bone/10 bg-surface/50 p-5">
                    <h2 className="font-serif text-2xl">{h as string}: {label(sel)}</h2>
                    <ul className="mt-4 space-y-3 text-sm">
                      {(list as typeof edges).map((e) => (
                        <li key={`${e.a}${e.b}`}>
                          <ArtifactChip a={side === "a" ? e.a : e.b} href={`/library/outcomes/map?a=${side === "a" ? e.a : e.b}`} />
                          <span className="ml-2 mono-label text-[0.55rem] text-bone/50">{e.n} tools</span>
                          <p className="mt-1 text-bone/65">{e.tools.join(", ")}{e.n > e.tools.length ? "…" : ""}</p>
                        </li>
                      ))}
                      {!(list as typeof edges).length && <li className="text-bone/55">Nothing yet.</li>}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </Signed>
  );
}
