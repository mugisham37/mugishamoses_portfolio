import { Script } from "@/components/atoms/Script";
import { marquee } from "@/content/home";

/* D5 manifesto band (rowan marquee): serif words, one yellow script word, endless
   CSS loop; hover pauses; reduced motion stops it (global override). */
export function Marquee() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {marquee.map((w) => (
        <li key={w} className="flex items-center whitespace-nowrap">
          {w.startsWith("*") ? <Script className="text-[1.15em]">{w.slice(1)}</Script> : w}
          <span aria-hidden className="mx-[0.4em] text-yellow">·</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="What I care about" className="group overflow-hidden border-y hairline py-5 font-serif text-[clamp(2rem,3.6vw,3.25rem)] leading-none">
      <div className="flex w-max animate-[marquee_38s_linear_infinite] group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
