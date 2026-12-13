import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GROUPS } from "@/content/library/groups";
import { publicStats } from "@/lib/library/stats";

export const metadata: Metadata = {
  title: "The Library",
  description: "A private, invitation-only collection of tools, prompts, guides and notes.",
  robots: { index: true, follow: true },
};

/** D25 public teaser — counts only, never items. Off unless LIBRARY_PUBLIC_TEASER=true. */
export default async function Teaser() {
  if (process.env.LIBRARY_PUBLIC_TEASER !== "true") notFound();
  const s = await publicStats();
  const total = Object.values(s.groups).reduce((a, n) => a + n, 0) || 1;
  return (
    <section className="gutter flex min-h-svh flex-col justify-center pt-32 pb-24">
      <p className="mono-label text-bone/60">Private · by invitation</p>
      <h1 className="mt-4 max-w-4xl font-serif text-[clamp(3rem,8vw,7rem)] leading-[.92]">A working library of {s.tools} tools I actually use.</h1>
      <div role="img" aria-label={GROUPS.map((g) => `${g.label} ${s.groups[g.key] ?? 0}`).join(", ")} className="mt-12 flex h-3 w-full max-w-4xl overflow-hidden rounded-full">
        {GROUPS.map((g) => <span key={g.key} style={{ width: `${((s.groups[g.key] ?? 0) / total) * 100}%`, background: `var(--color-${g.accent})` }} />)}
      </div>
      <ul className="mt-4 flex max-w-4xl flex-wrap gap-x-6 gap-y-2 mono-label text-[0.7rem] text-bone/70">
        {GROUPS.map((g) => <li key={g.key} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: `var(--color-${g.accent})` }} />{g.label} {s.groups[g.key] ?? 0}</li>)}
      </ul>
      {/* frosted preview: abstract placeholder cards only, never real items */}
      <div aria-hidden className="relative mt-12 max-w-5xl overflow-hidden rounded-lg border border-bone/10">
        <div className="grid grid-cols-2 gap-4 p-5 blur-[6px] sm:grid-cols-4">
          {GROUPS.slice(0, 8).concat(GROUPS.slice(0, 1)).slice(0, 8).map((g, i) => (
            <div key={i} className="rounded-md border border-bone/10 border-t-2 bg-surface p-3" style={{ borderTopColor: `var(--color-${g.accent})` }}>
              <div className="aspect-[8/5] rounded-xs bg-surface-2" />
              <div className="mt-3 h-3 w-2/3 rounded bg-bone/20" />
              <div className="mt-2 h-2 w-full rounded bg-bone/10" />
              <div className="mt-1.5 h-2 w-4/5 rounded bg-bone/10" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 grid place-items-center bg-void/40">
          <span className="glass rounded-full px-5 py-2.5 mono-label text-[0.7rem] text-bone">Invitation only</span>
        </div>
      </div>
      <p className="mt-10 max-w-xl text-bone/75">Plus {s.prompts} prompts, {s.guides} guides and {s.videos} video notes — each one written up with when to reach for it, and when not to.</p>
      <div className="mt-10 flex gap-4">
        <Link href="/contact" className="inline-flex h-12 items-center rounded-full bg-bone px-7 text-void hover:bg-white">Ask Moses for an invitation</Link>
        <Link href="/library/sign-in" className="inline-flex h-12 items-center rounded-full border border-bone/40 px-7 hover:border-bone">Sign in</Link>
      </div>
    </section>
  );
}
