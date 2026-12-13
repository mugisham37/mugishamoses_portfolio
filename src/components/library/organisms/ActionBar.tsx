"use client";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { markUsed, removeItem, setFlag, setRating, togglePin } from "@/app/library/actions";
import { cn } from "@/lib/cn";
import type { Mine } from "@/lib/library/queries";

const btn = "inline-flex h-9 items-center gap-2 rounded-full border border-bone/25 px-4 text-sm text-bone/90 transition-colors hover:border-bone/60 disabled:opacity-50";
type S = { pinned: boolean; rating: number; flag: string | null; used: number; last: string | null };
const FLAGS = [["try", "Try this"], ["using", "Using"], ["dropped", "Dropped"]] as const;

/** D17 sticky action bar. Owner/guest share pin, rating, flag, used (per-user data). Owner adds Remove. */
export function ActionBar({ itemId, url, github, title, warn, mine, owner, sourcePath }: {
  itemId: number; url: string | null; github: string | null; title: string; warn: boolean; mine: Mine | null; owner: boolean; sourcePath: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [state, set] = useOptimistic<S, Partial<S>>(
    { pinned: mine?.pinned ?? false, rating: mine?.rating ?? 0, flag: mine?.flag ?? null, used: mine?.used_count ?? 0, last: mine?.last_used ?? null },
    (s, patch) => ({ ...s, ...patch }),
  );
  const [copied, setCopied] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);
  const [confirm, setConfirm] = useState<"site" | "remove" | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const run = (patch: Partial<S>, fn: () => Promise<unknown>) =>
    start(async () => {
      set(patch);
      await fn();
      router.refresh();
    });

  const open = () => (warn ? setConfirm("site") : window.open(url!, "_blank", "noopener,noreferrer"));

  return (
    <div className="sticky top-16 z-40 -mx-[var(--spacing-gutter)] border-y border-bone/10 bg-void/85 px-[var(--spacing-gutter)] py-3 backdrop-blur-lg md:top-20 max-md:fixed max-md:inset-x-0 max-md:bottom-[5.5rem] max-md:top-auto max-md:mx-3 max-md:rounded-lg max-md:border">
      <div className="flex flex-wrap items-center gap-2.5">
        {url && (
          <button type="button" onClick={open} className={cn(btn, "border-bone bg-bone text-void hover:bg-white")}>
            Open site <Icon name="arrow-up-right" className="size-3.5" />
          </button>
        )}
        {github && (
          <a href={github} target="_blank" rel="noopener noreferrer" className={cn(btn, "max-sm:hidden")}>GitHub <Icon name="arrow-up-right" className="size-3.5" /></a>
        )}
        <button type="button" className={cn(btn, "max-sm:hidden")} onClick={() => navigator.clipboard.writeText(location.href).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}>
          {copied ? <>Copied <Icon name="check" className="size-3.5" /></> : "Copy link"}
        </button>
        <span aria-hidden className="mx-1 hidden h-6 w-px bg-bone/15 lg:block" />
        <button type="button" aria-pressed={state.pinned} disabled={pending} onClick={() => run({ pinned: !state.pinned }, () => togglePin(itemId, !state.pinned))}
          className={cn(btn, state.pinned && "border-yellow/60 text-yellow")}>
          <Icon name="pin" className="size-3.5" /> {state.pinned ? "Pinned" : "Pin"}
        </button>
        <button type="button" disabled={pending || state.last === today} onClick={() => run({ used: state.used + 1, last: today }, () => markUsed(itemId))} className={cn(btn, "max-sm:hidden")}>
          {state.last === today ? <>Used today <Icon name="check" className="size-3.5" /></> : "Mark used today"}
        </button>
        <div role="radiogroup" aria-label="Rating" className={cn(btn, "gap-1 px-3")}>
          {[1, 2, 3].map((r) => (
            <button key={r} type="button" role="radio" aria-checked={state.rating === r} aria-label={`${r} star${r > 1 ? "s" : ""}`}
              onClick={() => run({ rating: state.rating === r ? 0 : r }, () => setRating(itemId, state.rating === r ? 0 : r))}
              className={cn("transition-colors", r <= state.rating ? "text-yellow" : "text-bone/35 hover:text-bone/70")}>
              <Icon name="star" className={cn("size-4", r <= state.rating && "[&_path]:fill-current")} />
            </button>
          ))}
        </div>
        <div className="relative">
          <button type="button" aria-haspopup="menu" aria-expanded={flagOpen} onClick={() => setFlagOpen((o) => !o)} className={btn}>
            {FLAGS.find(([k]) => k === state.flag)?.[1] ?? "Flag"} <Icon name="chevron-down" className="size-3.5" />
          </button>
          {flagOpen && (
            <div role="menu" className="absolute left-0 top-11 z-10 w-44 rounded-md border border-bone/15 bg-surface p-1.5 shadow-2xl max-md:bottom-11 max-md:top-auto">
              {FLAGS.map(([k, l]) => (
                <button key={k} role="menuitemradio" aria-checked={state.flag === k} type="button"
                  onClick={() => { setFlagOpen(false); run({ flag: state.flag === k ? null : k }, () => setFlag(itemId, state.flag === k ? null : k)); }}
                  className="flex w-full items-center justify-between rounded-xs px-3 py-2 text-left text-sm hover:bg-bone/[.06]">
                  {l} {state.flag === k && <Icon name="check" className="size-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="ml-auto hidden mono-label text-[0.65rem] text-bone/55 lg:inline">
          Used {state.used}×{state.last && ` · last ${state.last}`}
        </span>
        {owner && (
          <button type="button" onClick={() => setConfirm("remove")} className={cn(btn, "border-transparent px-3 text-bone/60 hover:border-orange/60 hover:text-orange")} aria-label="Remove from library">
            <Icon name="trash" className="size-4" /><span className="max-xl:sr-only">Remove</span>
          </button>
        )}
      </div>
      {confirm && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-h" className="fixed inset-0 z-[95] grid place-items-center bg-void/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-bone/15 bg-surface p-6">
            {confirm === "site" ? (
              <>
                <p id="confirm-h" className="flex items-center gap-2 mono-label text-orange"><Icon name="warn" /> Kept as a warning</p>
                <p className="mt-3 text-bone/85">{title} is in the Library as a reference only. Open it anyway?</p>
              </>
            ) : (
              <>
                <p id="confirm-h" className="font-serif text-3xl">Remove {title}?</p>
                <p className="mt-3 text-sm text-bone/75">It leaves every list, search and task. Its markdown in Tools stays untouched, and a re-sync won't bring it back. You can restore it from Removed.</p>
              </>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" autoFocus onClick={() => setConfirm(null)} className={btn}>Cancel</button>
              <button type="button" disabled={pending}
                onClick={() => {
                  if (confirm === "site") {
                    window.open(url!, "_blank", "noopener,noreferrer");
                    setConfirm(null);
                  } else start(async () => { await removeItem(itemId); router.push(`/library/removed?gone=${encodeURIComponent(sourcePath)}`); });
                }}
                className={cn(btn, confirm === "remove" ? "border-orange bg-orange text-void hover:bg-orange" : "border-bone bg-bone text-void")}>
                {confirm === "site" ? "Open site" : pending ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
