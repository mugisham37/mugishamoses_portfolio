import Link from "next/link";
import { GateFrame } from "@/components/library/molecules/GateFrame";
import { GateScene } from "./GateScene";
import { publicStats } from "@/lib/library/stats";

/** D28-A — logged out. */
export async function Gate() {
  const s = await publicStats();
  const line = [
    [s.tools, "tools"],
    [s.prompts, "prompts"],
    [s.guides, "guides"],
    [s.videos, "video notes"],
    [s.films, "films"],
  ]
    .filter(([n]) => Number(n) > 0)
    .map(([n, l]) => `${n} ${l}`);
  return (
    <GateFrame footL="Private · by invitation" footR="Not indexed" scene={<GateScene shape="book" className="absolute inset-x-0 top-20 -z-10 mx-auto h-[46svh] w-full max-w-3xl" />}>
      <div className="mt-[34svh] flex flex-col items-center">
        <h1 className="font-serif text-[clamp(3.5rem,9vw,7.5rem)] leading-[.9] tracking-tight">The Library.</h1>
        <p className="mt-5 text-bone/80">A private collection of tools, prompts, guides and stories.</p>
        <p className="mt-4 flex flex-wrap justify-center gap-x-3 mono-label text-bone/70">
          {line.map((t, i) => (
            <span key={t} className="whitespace-nowrap">{i > 0 && <span aria-hidden className="mr-3">·</span>}{t}</span>
          ))}
        </p>
        <Link
          href="/library/sign-in"
          className="mt-10 inline-flex h-12 items-center rounded-full bg-bone px-12 text-void transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow"
        >
          Sign in
        </Link>
        <Link href="/" className="mt-5 mono-label text-bone/60 hover:text-bone">← Back to portfolio</Link>
      </div>
    </GateFrame>
  );
}
