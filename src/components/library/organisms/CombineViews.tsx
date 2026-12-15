import Link from "next/link";
import { Tabs } from "@/components/library/molecules/CollectionHead";
import { ARTIFACTS, type Artifact } from "@/content/library/artifacts";
import type { Mini, PathRow } from "@/lib/library/combos";

// Shared views for the combinations pages (COMBINATIONS_PLAN §6). Server components; the picker lives in CombinePicker.

const GROUP_TONE: Record<string, string> = {
  Words: "border-bone/25", "Plan & design": "border-lilac/60", Image: "border-yellow/45", "Video & audio": "border-pink/50",
  "3D": "border-cyan/50", "Code & web": "border-ok/50", Security: "border-orange/60", Growth: "border-yellow/70",
  "Money & career": "border-ok/80", "Learning & making": "border-cyan/80",
};

export const label = (a: string) => ARTIFACTS[a as Artifact]?.label ?? a;

/** Compact count: 7,560 · 1.2M · 4.1B. */
export function fmt(n: number) {
  if (n < 10_000) return Math.round(n).toLocaleString("en");
  const [d, s] = n < 1e6 ? [1e3, "K"] : n < 1e9 ? [1e6, "M"] : n < 1e12 ? [1e9, "B"] : [1e12, "T"];
  return `${(n / d).toFixed(n / d < 10 ? 1 : 0)}${s}`;
}

export function ArtifactChip({ a, href }: { a: string; href?: string }) {
  const tone = GROUP_TONE[ARTIFACTS[a as Artifact]?.group ?? "Words"];
  const cls = `inline-flex items-center rounded-full border ${tone} bg-surface/60 px-2.5 py-0.5 text-[0.78rem] text-bone/90 whitespace-nowrap`;
  return href ? <Link href={href} className={`${cls} hover:bg-bone/10`}>{label(a)}</Link> : <span className={cls}>{label(a)}</span>;
}

/** idea → script → voice → cut, as chips. */
export function Chain({ steps }: { steps: { from: string; to: string }[] }) {
  if (!steps.length) return null;
  const nodes = [steps[0].from, ...steps.map((s) => s.to)];
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5" aria-label="Artifact chain">
      {nodes.map((a, i) => (
        <li key={`${a}${i}`} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden className="text-bone/35">→</span>}
          <ArtifactChip a={a} />
        </li>
      ))}
    </ol>
  );
}

const ToolLink = ({ t, dim }: { t: Mini; dim?: boolean }) => (
  <Link href={`/library/t/${t.slug}`} className={`rounded border border-bone/10 px-2 py-0.5 text-[0.8rem] hover:border-bone/40 hover:text-bone ${dim ? "text-bone/60" : "text-bone/90"}`}>
    {t.title}
  </Link>
);

/** One path, step by step: every tool that can do each step (first few shown, the rest behind a disclosure). */
export function PathSteps({ p, tools, show = 6 }: { p: PathRow; tools: Record<string, Mini>; show?: number }) {
  return (
    <ol className="space-y-3">
      {p.steps.map((s, i) => {
        const ts = s.tools.map((x) => tools[x]).filter(Boolean);
        return (
          <li key={`${s.from}${s.to}`} className="grid gap-2 rounded-md border border-bone/10 bg-surface/40 p-3 sm:grid-cols-[13rem_1fr]">
            <div>
              <p className="mono-label text-[0.55rem] text-bone/50">Step {i + 1} · {ts.length} tool{ts.length === 1 ? "" : "s"}</p>
              <p className="mt-1 flex flex-wrap items-center gap-1 text-sm"><ArtifactChip a={s.from} /> <span aria-hidden className="text-bone/35">→</span> <ArtifactChip a={s.to} /></p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ts.length === 0 && !s.skills?.length && <span className="text-sm text-bone/55">No visible tool does this step yet.</span>}
              {ts.slice(0, show).map((t, k) => <ToolLink key={t.slug} t={t} dim={k >= s.sure} />)}
              {ts.length > show && (
                <details className="w-full">
                  <summary className="cursor-pointer mono-label text-[0.58rem] text-bone/60 hover:text-bone">+{ts.length - show} more</summary>
                  <div className="mt-2 flex flex-wrap gap-1.5">{ts.slice(show).map((t, k) => <ToolLink key={t.slug} t={t} dim={k + show >= s.sure} />)}</div>
                </details>
              )}
              {(s.skills ?? []).length > 0 && (
                <details className="w-full">
                  <summary className="cursor-pointer mono-label text-[0.58rem] text-lilac/90 hover:text-bone">or with an agent: {s.skills!.length} skill{s.skills!.length === 1 ? "" : "s"}</summary>
                  <div className="mt-2 flex flex-wrap gap-1.5">{s.skills!.slice(0, 12).map((x) => tools[x] && <ToolLink key={x} t={tools[x]} />)}{s.skills!.length > 12 && <Link href="/library/skills" className="self-center mono-label text-[0.58rem] text-bone/55 hover:text-bone">+{s.skills!.length - 12} on the Skills shelf</Link>}</div>
                </details>
              )}
            </div>
          </li>
        );
      })}
      {p.polish.filter((x) => x.tools.length).length > 0 && (
        <li className="rounded-md border border-dashed border-bone/15 p-3">
          <p className="mono-label text-[0.55rem] text-bone/50">Optional polish along the way</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {p.polish.filter((x) => x.tools.length).map((x) => (
              <li key={x.at} className="flex flex-wrap items-center gap-1.5">
                <ArtifactChip a={x.at} />
                {x.tools.slice(0, 5).map((s) => tools[s] && <ToolLink key={s} t={tools[s]} dim />)}
                {x.tools.length > 5 && <span className="mono-label text-[0.55rem] text-bone/50">+{x.tools.length - 5}</span>}
              </li>
            ))}
          </ul>
        </li>
      )}
    </ol>
  );
}

export function CombineTabs({ active, owner }: { active: "outcomes" | "combine" | "graph" | "coverage"; owner: boolean }) {
  return (
    <Tabs
      active={active}
      tabs={[
        { key: "outcomes", label: "Outcomes", href: "/library/outcomes" },
        { key: "combine", label: "What can I make?", href: "/library/combine" },
        { key: "graph", label: "Map", href: "/library/outcomes/map" },
        ...(owner ? [{ key: "coverage", label: "Coverage", href: "/library/coverage" }] : []),
      ]}
    />
  );
}
