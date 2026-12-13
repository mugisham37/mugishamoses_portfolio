"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { CategoryDot, Kbd } from "@/components/library/atoms/Badges";
import { Thumb } from "@/components/library/atoms/Thumb";
import { KIND_LABEL } from "@/content/library/groups";
import { cn } from "@/lib/cn";
import { accentOf, pricingLabel } from "@/lib/library/format";
import type { Hit } from "@/lib/library/pure";

type Res = { groups: { kind: string; total: number; hits: Hit[] }[]; didYouMean: string | null; ms?: number };
const CHIPS = [
  ["All", ""],
  ["Tools", "kind:tool"],
  ["Repos", "kind:repo"],
  ["Prompts", "kind:prompt"],
  ["Guides", "kind:guide"],
  ["Free", "free:"],
  ["Open source", "oss:"],
] as const;
const GROUP_LABEL: Record<string, string> = { task: "Tasks", ...Object.fromEntries(Object.entries(KIND_LABEL).map(([k, v]) => [k, `${v[0]}${v.slice(1).toLowerCase()}s`])) };

const hrefOf = (h: Hit) => (h.kind === "task" ? `/library/do/${h.slug}` : `/library/t/${h.slug}`);

/** D14 — ⌘K / "/" palette. Grouped results, ↑↓ ↵ ⌘↵, Tab cycles chips, Esc returns focus. */
export function CommandPalette({ owner }: { owner: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [chip, setChip] = useState(0);
  const [res, setRes] = useState<Res | null>(null);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const list = useRef<HTMLDivElement>(null);

  const show = useCallback(() => {
    back.current = document.activeElement as HTMLElement;
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    back.current?.focus();
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement).tagName) || (e.target as HTMLElement).isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        show();
      }
    };
    addEventListener("keydown", key);
    addEventListener("lib:search", show);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("lib:search", show);
    };
  }, [show]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  const full = `${CHIPS[chip][1]} ${q}`.trim();
  useEffect(() => {
    if (!open || !q.trim()) {
      setRes(null);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/library/search?q=${encodeURIComponent(full)}`, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((r: Res | null) => {
          setRes(r);
          setActive(0);
        })
        .catch(() => {});
    }, 120);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [full, open, q]);

  const flat = useMemo(() => res?.groups.flatMap((g) => g.hits) ?? [], [res]);
  const count = res?.groups.reduce((a, g) => a + g.total, 0) ?? 0;

  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (h: Hit | undefined, site = false) => {
    if (!h) return;
    if (site && h.url) window.open(h.url, "_blank", "noopener,noreferrer");
    else router.push(hrefOf(h));
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return hide();
    if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => Math.min(a + 1, flat.length - 1)));
    else if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)));
    else if (e.key === "Enter") (e.preventDefault(), go(flat[active], e.metaKey || e.ctrlKey));
    else if (e.key === "Tab") (e.preventDefault(), setChip((c) => (c + (e.shiftKey ? CHIPS.length - 1 : 1)) % CHIPS.length));
  };

  if (!open) return null;
  let i = -1;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-void/70 px-3 pt-[8vh] backdrop-blur-sm" onPointerDown={(e) => e.target === e.currentTarget && hide()}>
      <div role="dialog" aria-modal="true" aria-label="Search the Library" onKeyDown={onKey} className="flex max-h-[80vh] w-full max-w-3xl animate-[palette-in_.22s_cubic-bezier(.2,.7,.2,1)] flex-col rounded-xl motion-reduce:animate-none border border-bone/15 bg-surface/95 shadow-2xl">
        <div className="flex items-center gap-4 border-b border-bone/10 px-6 py-5">
          <Icon name="search" className="size-6 text-bone/70" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tools, prompts, guides…"
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls="lib-results"
            aria-activedescendant={flat.length ? `hit-${active}` : undefined}
            className="min-w-0 flex-1 bg-transparent text-2xl text-bone placeholder:text-bone/35 focus:outline-none"
          />
          <button type="button" onClick={hide} aria-label="Close search"><Kbd>ESC</Kbd></button>
        </div>
        <div role="group" aria-label="Filter" className="flex gap-2 overflow-x-auto px-6 py-4">
          {CHIPS.map(([l], n) => (
            <button key={l} type="button" tabIndex={-1} aria-pressed={n === chip} onClick={() => setChip(n)}
              className={cn("h-8 shrink-0 rounded-full border px-4 mono-label text-[0.7rem]", n === chip ? "border-bone bg-bone text-void" : "border-bone/30 text-bone/80 hover:border-bone/60")}>
              {l}
            </button>
          ))}
        </div>
        <div ref={list} id="lib-results" role="listbox" className="flex-1 overflow-y-auto px-3 pb-3">
          {res?.groups.map((g) => (
            <div key={g.kind} role="presentation" className="mt-2">
              <p className="px-3 py-2 mono-label text-bone/70">{GROUP_LABEL[g.kind] ?? g.kind} <span className="ml-1 text-bone/45">{g.total}</span></p>
              {g.hits.map((h) => {
                const n = ++i;
                return (
                  <div key={`${h.kind}-${h.id}`} id={`hit-${n}`} data-i={n} role="option" aria-selected={n === active}
                    onPointerMove={() => setActive(n)} onClick={() => go(h)}
                    className={cn("flex cursor-pointer items-center gap-4 rounded-md border-l-2 px-3 py-2.5", n === active ? "border-[color:var(--color-lilac)] bg-bone/[.06]" : "border-transparent")}>
                    {h.kind === "task" ? (
                      <span className="grid h-10 w-16 shrink-0 place-items-center rounded-xs bg-surface-2"><Icon name="list" /></span>
                    ) : (
                      <Thumb id={h.id} hasImage={Boolean(h.has_image)} title={h.title} accent={accentOf(h.grp)} size="sm" className="h-10 w-16 shrink-0 rounded-xs" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-bone">{h.title}</p>
                      {h.recall && <p className="truncate text-sm text-bone/60">{h.recall}</p>}
                    </div>
                    {h.grp && <CategoryDot group={h.grp} />}
                    {pricingLabel(h.pricing) && <span className="hidden rounded-full border border-bone/30 px-2 py-0.5 mono-label text-[0.6rem] sm:inline">{pricingLabel(h.pricing)}</span>}
                    {n === active && <span className="hidden shrink-0 text-right mono-label text-[0.6rem] text-bone/70 sm:block">↵ open{h.url && <><br />⌘↵ site ↗</>}</span>}
                  </div>
                );
              })}
            </div>
          ))}
          {res && !res.groups.length && (
            <div className="px-6 py-10 text-center">
              <p className="font-serif text-3xl">Nothing in the Library.</p>
              {res.didYouMean && (
                <p className="mt-2 text-bone/70">Did you mean <button type="button" className="underline" onClick={() => setQ(res.didYouMean!)}>{res.didYouMean}</button>?</p>
              )}
              <div className="mt-6 flex justify-center gap-3">
                <a href={`https://duckduckgo.com/?q=${encodeURIComponent(q)}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-bone/30 px-5 text-sm hover:border-bone">Search the web <Icon name="arrow-up-right" className="size-3.5" /></a>
                {owner && <a href={`/library/inbox?add=${encodeURIComponent(q)}`} className="inline-flex h-10 items-center rounded-full bg-bone px-5 text-sm text-void">Add to Inbox</a>}
              </div>
            </div>
          )}
          {!res && <p className="px-6 py-8 text-center text-bone/50">Type a job, a tool or a feeling. <Kbd>/</Kbd> opens this anywhere.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-bone/10 px-6 py-3 mono-label text-[0.65rem] text-bone/55">
          <span>↑↓ move</span><span>↵ open</span><span>⌘↵ open site</span><span>Tab filter</span>
          <span className="ml-auto" aria-live="polite">{res ? `${count} results${res.ms != null ? ` · ${res.ms} ms` : ""}` : ""}</span>
        </div>
      </div>
    </div>
  );
}
