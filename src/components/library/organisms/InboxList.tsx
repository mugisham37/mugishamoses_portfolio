"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { addToInbox, inboxDelete, inboxDone } from "@/app/library/actions";
import { cn } from "@/lib/cn";
import { ago } from "@/lib/library/format";

// Matches Toolkit_MD/_TEMPLATE.md. The Library never writes into Tools: you save this file, then sync.
function draft(r: Row) {
  const link = /^https?:\/\//.test(r.input);
  const name = link ? (r.domain ?? "").split(".")[0].replace(/^./, (c) => c.toUpperCase()) : r.input;
  const today = new Date().toISOString().slice(0, 10);
  return `---
name: ${name}
url: ${link ? r.input : "<https://...>"}
primary_category: <see _TEMPLATE.md>
excel_category: ${r.source ?? "Inbox"}
industries: []
pricing: <free_open_source | free | freemium | paid | enterprise | pay_per_use | free_trial_paid>
pricing_detail: N/A
status: unknown
tags: []
last_verified: ${today}
---

# ${name}

**One-line recall:** Use when [trigger condition] and you need [outcome].

## What it is

## Why it matters (Moses' workflow context)

## Primary use cases
-

## When to reach for it
- **Situation** → action
`;
}

type Row = { id: number; input: string; domain: string | null; source: string | null; created_at: string; done_at: string | null };

export function InboxList({ rows, initial }: { rows: Row[]; initial: string }) {
  const router = useRouter();
  const [state, act, pending] = useActionState(addToInbox, null);
  const [, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state && "ok" in state) {
      form.current?.reset();
      router.refresh();
    }
  }, [state, router]);
  const run = (fn: () => Promise<unknown>) => start(async () => { await fn(); router.refresh(); });
  return (
    <>
      <form ref={form} action={act} className="mt-8 flex max-w-3xl flex-wrap gap-3">
        <label htmlFor="inbox-input" className="sr-only">Link or name</label>
        <input id="inbox-input" name="input" defaultValue={initial} required maxLength={2000} placeholder="Paste a link, a reel, a name…"
          className="h-12 min-w-0 flex-1 rounded-full border border-bone/25 bg-transparent px-5 text-bone placeholder:text-bone/40 focus:border-bone focus:outline-none" />
        <input name="source" placeholder="From (optional)" maxLength={80} aria-label="Where you found it"
          className="h-12 w-40 rounded-full border border-bone/25 bg-transparent px-5 text-sm text-bone placeholder:text-bone/40 focus:border-bone focus:outline-none" />
        <button disabled={pending} className="h-12 rounded-full bg-bone px-6 text-void hover:bg-white disabled:opacity-60">{pending ? "Adding…" : "Add"}</button>
        {state && "error" in state && <p role="alert" className="w-full text-sm text-orange">{state.error}</p>}
      </form>
      {rows.length === 0 ? (
        <p className="mt-12 max-w-3xl rounded-md border border-dashed border-bone/15 p-10 text-center text-bone/60">Inbox zero. Paste anything you want to look at later.</p>
      ) : (
        <ul className="mt-8 max-w-3xl divide-y divide-bone/10 border-y border-bone/10">
          {rows.map((r) => {
            const link = /^https?:\/\//.test(r.input);
            return (
              <li key={r.id} className={cn("flex items-center gap-4 py-3.5", r.done_at && "opacity-50")}>
                <button type="button" aria-pressed={Boolean(r.done_at)} aria-label={r.done_at ? "Mark not done" : "Mark done"} onClick={() => run(() => inboxDone(r.id, !r.done_at))}
                  className={cn("grid size-5 shrink-0 place-items-center rounded-full border", r.done_at ? "border-ok bg-ok text-void" : "border-bone/40 hover:border-bone")}>
                  {r.done_at && <Icon name="check" className="size-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  {link ? <a href={r.input} target="_blank" rel="noopener noreferrer" className={cn("block truncate hover:underline", r.done_at && "line-through")}>{r.domain ?? r.input}</a> : <p className={cn("truncate", r.done_at && "line-through")}>{r.input}</p>}
                  <p className="mt-0.5 truncate mono-label text-[0.6rem] text-bone/50">{[link && r.input, r.source, ago(r.created_at)].filter(Boolean).join(" · ")}</p>
                </div>
                <button type="button" title="Copy a Toolkit card draft — save it under Tools/Toolkit_MD/<folder>/ then run sync"
                  onClick={(e) => { const b = e.currentTarget; navigator.clipboard.writeText(draft(r)).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Card draft"), 1500); }); }}
                  className="shrink-0 rounded-full border border-bone/25 px-3 py-1 mono-label text-[0.6rem] text-bone/75 hover:border-bone">Card draft</button>
                <button type="button" aria-label="Delete" onClick={() => run(() => inboxDelete(r.id))} className="text-bone/40 hover:text-orange"><Icon name="trash" className="size-4" /></button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
