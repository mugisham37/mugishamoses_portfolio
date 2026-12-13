import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Generated cover for items with no image (D24): category edge, faint pattern picked from the
 *  name, mono name top-left, cropped serif initial in the category colour. `book` = title + author. */
const PATTERNS = ["vlines", "rings", "dots", "diag", "hlines", "grid", "waves"] as const;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function Pattern({ kind }: { kind: (typeof PATTERNS)[number] }) {
  const c = "var(--tone)";
  const id = `p-${kind}`;
  const tile: Record<string, [number, number, React.ReactNode]> = {
    vlines: [12, 12, <path key="a" d="M6 0V12" stroke={c} strokeWidth=".6" />],
    hlines: [12, 12, <path key="a" d="M0 6H12" stroke={c} strokeWidth=".6" />],
    diag: [14, 14, <path key="a" d="M0 14L14 0" stroke={c} strokeWidth=".6" />],
    dots: [16, 16, <circle key="a" cx="8" cy="8" r=".9" fill={c} />],
    grid: [18, 18, <path key="a" d="M0 .5H18M.5 0V18" stroke={c} strokeWidth=".6" />],
    waves: [40, 14, <path key="a" d="M0 7Q10 0 20 7T40 7" fill="none" stroke={c} strokeWidth=".7" />],
    rings: [0, 0, null],
  };
  if (kind === "rings")
    return (
      <svg aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 250">
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx="320" cy="40" r={18 + i * 18} fill="none" stroke={c} strokeWidth=".7" />
        ))}
      </svg>
    );
  const [w, h, el] = tile[kind];
  return (
    <svg aria-hidden className="absolute inset-0 size-full">
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">{el}</pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function Cover({
  title,
  label,
  accent = "lilac",
  author,
  book = false,
  size = "md",
  className,
}: {
  title: string;
  label?: string;
  accent?: string;
  author?: string;
  book?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const h = hash(title);
  const initial = (title.match(/[A-Za-z0-9]/)?.[0] ?? "·").toUpperCase();
  return (
    <div
      role="img"
      aria-label={`${title} cover`}
      style={{ "--tone": `var(--color-${accent})` } as CSSProperties}
      className={cn(
        "relative isolate overflow-hidden bg-surface border-t-2 border-[color:var(--tone)]",
        className,
      )}
    >
      <div className="absolute inset-0 opacity-[.22]">
        <Pattern kind={PATTERNS[h % PATTERNS.length]} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_100%,var(--color-void)_10%,transparent_70%)]" />
      {book ? (
        <div className="absolute inset-0 flex flex-col justify-end p-[8%]">
          <p className={cn("font-serif leading-[.95] text-bone", size === "sm" ? "text-lg" : "text-3xl")}>{title}</p>
          {author && <p className="mt-2 text-xs text-mute">{author}</p>}
        </div>
      ) : (
        <>
          {size === "md" && label && (
            <p className="absolute left-[6%] top-[8%] mono-label text-bone/60 truncate max-w-[80%]">{label}</p>
          )}
          <span
            aria-hidden
            className={cn(
              "absolute left-[5%] bottom-[-8%] font-serif leading-none text-bone/90 select-none",
              size === "sm" ? "text-[5.5rem]" : "text-[9rem]",
            )}
          >
            {initial}
          </span>
        </>
      )}
    </div>
  );
}
