import type { Metadata } from "next";
import Link from "next/link";
import { CollectionHead, Tabs } from "@/components/library/molecules/CollectionHead";
import { ListRow } from "@/components/library/molecules/ItemCard";
import { Signed } from "@/components/library/organisms/Signed";
import { collection } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Skills" };

const FILTERS = [
  ["all", "All"],
  ["portable", "Portable as-is"],
  ["adapted", "Made portable"],
  ["scripts", "Ship scripts"],
  ["own", "Yours"],
  ["locked", "Locked"],
] as const;

/** Agent skills (SKILLS_PLAN §7): by shelf, filterable; packs (bundles + workflows) on their own tab. */
export default function SkillsPage({ searchParams }: PageProps<"/library/skills">) {
  return (
    <Signed>
      {async () => {
        const q = await searchParams;
        const view = q.view === "packs" ? "packs" : "skills";
        const f = FILTERS.find(([k]) => k === q.f)?.[0] ?? "all";
        const shelf = typeof q.shelf === "string" ? q.shelf : null;
        const { rows: all } = await collection(["skill", "campaign"]);
        const skills = all.filter((r) => r.kind === "skill");
        const packs = all.filter((r) => r.kind === "campaign" && r.meta?.pack);
        const pass = (r: (typeof skills)[number]) => {
          const m = r.meta ?? {};
          const c = (m.coupling as string[] | undefined) ?? [];
          return f === "all" ? true
            : f === "portable" ? !m.adapted && !c.some((x) => x !== "scripts" && x !== "invocation")
            : f === "adapted" ? Boolean(m.adapted)
            : f === "scripts" ? c.includes("scripts")
            : f === "own" ? m.collection === "own"
            : Boolean(r.warn);
        };
        const shown = skills.filter(pass);
        const shelves = new Map<string, typeof shown>();
        for (const r of shown) shelves.set(r.subcategory ?? "Other", [...(shelves.get(r.subcategory ?? "Other") ?? []), r]);
        const order = [...shelves.keys()].sort((a, b) => shelves.get(b)!.length - shelves.get(a)!.length);
        const open = shelf && shelves.has(shelf) ? [shelf] : [];
        const href = (p: Record<string, string | null>) => `/library/skills?${new URLSearchParams(Object.entries({ f, shelf, ...p }).filter(([, v]) => v && v !== "all") as [string, string][])}`;
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="Agent skills that work in any agent" title="Skills" n={skills.length}>
              <p className="mt-4 max-w-2xl text-bone/70">
                Each skill is one folder with a <code>SKILL.md</code>. The same folder works in Claude Code, Antigravity, Gemini CLI, Codex, Cursor, Kiro and OpenCode; chat apps get a one-file prompt. Skills that assumed one tool were rewritten to name capabilities, with the tool wiring kept under Adapters.
              </p>
              <Tabs active={view} tabs={[{ key: "skills", label: "Skills", n: skills.length, href: "/library/skills" }, { key: "packs", label: "Packs", n: packs.length, href: "/library/skills?view=packs" }]} />
            </CollectionHead>
            {view === "packs" ? (
              <ul className="mt-10 grid gap-4 md:grid-cols-2">
                {packs.map((p) => (
                  <li key={p.id} className="rounded-md border border-bone/10 bg-surface/50 p-4">
                    <Link href={`/library/t/${p.slug}`} className="font-serif text-xl hover:underline">{p.title.replace(/^Skill (bundle|workflow): /, "")}</Link>
                    <p className="mono-label text-[0.55rem] text-bone/50">{p.title.startsWith("Skill workflow") ? "workflow" : "bundle"} · {(p.meta?.skills as string[] | undefined)?.length ?? 0} skills</p>
                    {p.recall && <p className="mt-2 text-sm text-bone/65">{p.recall}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <nav className="mt-8 flex flex-wrap gap-2" aria-label="Filter skills">
                  {FILTERS.map(([k, l]) => (
                    <Link key={k} href={href({ f: k, shelf: null })} aria-current={f === k ? "page" : undefined} className={`rounded-full border px-3 py-1 text-sm ${f === k ? "border-bone bg-bone text-void" : "border-bone/20 hover:border-bone/50"}`}>{l}</Link>
                  ))}
                </nav>
                <p className="mt-3 text-sm text-bone/55">{shown.length} skills · pick a shelf</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {order.map((s) => (
                    <li key={s}>
                      <Link href={href({ shelf: shelf === s ? null : s })} className={`flex h-20 flex-col justify-between rounded-md border p-3.5 ${shelf === s ? "border-bone/60 bg-bone/5" : "border-bone/10 bg-surface hover:border-bone/30"}`}>
                        <span className="mono-label text-[0.65rem] text-bone/75">{s}</span>
                        <span className="font-serif text-2xl leading-none">{shelves.get(s)!.length}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {open.map((s) => (
                  <section key={s} className="mt-12">
                    <h2 className="font-serif text-3xl">{s}<sup className="ml-1 text-[0.45em] text-bone/70">{shelves.get(s)!.length}</sup></h2>
                    <ul className="mt-4 border-t border-bone/10">{shelves.get(s)!.map((r, i) => <ListRow key={r.id} c={r} n={i + 1} showSite={false} />)}</ul>
                  </section>
                ))}
              </>
            )}
          </div>
        );
      }}
    </Signed>
  );
}
