import Link from "next/link";
import { Thumb } from "@/components/library/atoms/Thumb";
import { PromptBlock } from "@/components/library/molecules/PromptBlock";
import type { PlayStage } from "@/content/library/plays";
import type { Move } from "@/content/library/moves";
import { cn } from "@/lib/cn";
import { accentOf } from "@/lib/library/format";

type ToolRef = { id: number; slug: string; title: string; grp: string | null; has_image: boolean; recall: string | null };

/** Stage pipeline (PLAYS_PLAN §5.2.1): numbered stages left → right (top → bottom on mobile), each with its tools. */
export function StagePipeline({ stages, tools, href = (s) => `/library/t/${s}`, hidden = 0, base }: {
  stages: PlayStage[];
  tools: Map<string, ToolRef>;
  href?: (slug: string) => string;
  /** public view: tools the visitor may not see */
  hidden?: number;
  base?: string;
}) {
  return (
    <div>
      <ol className="grid gap-4 md:grid-flow-col md:auto-cols-[minmax(13rem,1fr)] md:overflow-x-auto md:pb-2">
        {stages.map((s, i) => {
          const main = s.tools.map((t) => tools.get(t)).filter((t): t is ToolRef => Boolean(t));
          const alt = (s.alt ?? []).map((t) => tools.get(t)).filter((t): t is ToolRef => Boolean(t));
          const skills = (s.skills ?? []).map((t) => tools.get(t)).filter((t): t is ToolRef => Boolean(t));
          return (
            <li key={s.name} className="relative flex flex-col rounded-md border border-bone/10 bg-surface/60 p-4 md:after:absolute md:after:top-6 md:after:-right-3.5 md:after:z-10 md:after:text-bone/50 md:after:content-['→'] md:last:after:content-none">
              <p className="mono-label text-[0.62rem] text-[color:var(--tone)]">{String(i + 1).padStart(2, "0")} · {s.name}</p>
              <p className="mt-2 text-sm text-bone/80">{s.does}</p>
              <ul className="mt-3 space-y-2">
                {main.map((t) => <ToolChip key={t.id} t={t} href={href(t.slug)} base={base} />)}
                {alt.map((t) => <ToolChip key={t.id} t={t} href={href(t.slug)} base={base} alt />)}
                {(s.missing ?? []).map((m) => (
                  <li key={m} className="rounded-sm border border-dashed border-bone/25 px-2 py-1.5 text-xs text-bone/60" title="Named by the source, no card yet">{m} · no card</li>
                ))}
                {skills.length > 0 && (
                  <li className="pt-1">
                    <p className="mono-label text-[0.55rem] text-lilac/90">with an agent</p>
                    <ul className="mt-1.5 space-y-1.5">{skills.map((t) => <ToolChip key={t.id} t={t} href={href(t.slug)} base={base} alt />)}</ul>
                  </li>
                )}
                {!main.length && !alt.length && !skills.length && !(s.missing ?? []).length && <li className="text-xs text-bone/50">Method only, no tool needed.</li>}
              </ul>
            </li>
          );
        })}
      </ol>
      {hidden > 0 && <p className="mt-3 mono-label text-[0.62rem] text-bone/55">+{hidden} private tool{hidden > 1 ? "s" : ""}</p>}
    </div>
  );
}

function ToolChip({ t, href, alt, base }: { t: ToolRef; href: string; alt?: boolean; base?: string }) {
  return (
    <li>
      <Link href={href} className={cn("flex items-center gap-2 rounded-sm border border-bone/10 p-1.5 hover:border-bone/40", alt && "opacity-60 hover:opacity-100")}>
        <Thumb id={t.id} hasImage={t.has_image} title={t.title} accent={accentOf(t.grp)} size="sm" base={base} className="!aspect-square w-9 shrink-0 rounded-xs" />
        <span className="min-w-0">
          <span className="block truncate text-sm">{t.title}</span>
          {alt && <span className="mono-label text-[0.55rem] text-bone/55">swap-in</span>}
        </span>
      </Link>
    </li>
  );
}

const CONF: Record<Move["confidence"], string> = { stated: "As the reel says", strengthened: "Reel + docs", researched: "Researched", tested: "Tested by you" };

/** Moves on a tool page: numbered step timeline, prompt, pitfalls, sources. */
export function Moves({ moves }: { moves: Move[] }) {
  return (
    <div className="space-y-6">
      {moves.map((m) => (
        <article key={m.goal}>
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif text-2xl">{m.goal}</h3>
            <span className="mono-label text-[0.58rem] text-bone/60">{CONF[m.confidence]}{m.time ? ` · ${m.time}` : ""}</span>
          </header>
          <ol className="mt-3 space-y-2 border-l border-bone/15 pl-5">
            {m.steps.map((s, i) => (
              <li key={i} className="text-sm text-bone/85">
                <span className="mr-2 font-mono text-[0.65rem] text-bone/50">{i + 1}</span>{s}
              </li>
            ))}
          </ol>
          {m.prompt && <div className="mt-3"><PromptBlock text={m.prompt} index={1} total={1} /></div>}
          {m.pitfalls?.length ? <ul className="mt-3 space-y-1 text-sm text-bone/65">{m.pitfalls.map((p) => <li key={p}>⚠ {p}</li>)}</ul> : null}
          <p className="mt-2 mono-label text-[0.58rem] text-bone/50">
            From {m.reels.map((r) => <Link key={r} href={`/library/t/reel-${r.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} className="mr-2 underline decoration-bone/30 underline-offset-2 hover:decoration-bone">{r}</Link>)}
            {m.urls?.map((u) => <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="mr-2 underline decoration-bone/30 underline-offset-2">{new URL(u).host}</a>)}
          </p>
        </article>
      ))}
    </div>
  );
}
