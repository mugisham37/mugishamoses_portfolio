"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { deleteForGood, restoreItem } from "@/app/library/actions";

type Row = { source_path: string; title: string; kind: string; reason: string | null; removed_at: string; kept: boolean };

export function RemovedList({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Row | null>(null);
  const act = (r: Row, fn: () => Promise<unknown>) => {
    setBusy(r.source_path);
    start(async () => { await fn(); setBusy(null); router.refresh(); });
  };
  if (!rows.length) return <p className="mt-12 rounded-md border border-bone/10 p-10 text-center text-bone/60">Nothing removed. Everything in Tools is in the Library.</p>;
  return (
    <>
      <ul className="mt-10 divide-y divide-bone/10 border-y border-bone/10">
        {rows.map((r) => (
          <li key={r.source_path} className="flex flex-wrap items-center gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="text-lg">{r.title}</p>
              <p className="mt-1 truncate mono-label text-[0.62rem] text-bone/50">{r.kind} · removed {r.removed_at}{r.reason ? ` · ${r.reason}` : ""}{!r.kept && " · deleted for good"}</p>
            </div>
            <button type="button" disabled={pending} onClick={() => act(r, () => restoreItem(r.source_path))}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-bone/40 px-4 text-sm hover:border-bone disabled:opacity-50">
              <Icon name="restore" className="size-4" /> {busy === r.source_path ? "Restoring…" : "Restore"}
            </button>
            {r.kept && (
              <button type="button" disabled={pending} onClick={() => setConfirm(r)}
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm text-bone/60 hover:text-orange disabled:opacity-50">
                <Icon name="trash" className="size-4" /> Delete for good
              </button>
            )}
          </li>
        ))}
      </ul>
      {confirm && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="del-h" className="fixed inset-0 z-[95] grid place-items-center bg-void/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-bone/15 bg-surface p-6">
            <p id="del-h" className="font-serif text-3xl">Delete {confirm.title} for good?</p>
            <p className="mt-3 text-sm text-bone/75">Your notes, rating and history on it are erased. The markdown in Tools stays; restoring later re-imports it fresh.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" autoFocus onClick={() => setConfirm(null)} className="h-9 rounded-full border border-bone/30 px-4 text-sm">Cancel</button>
              <button type="button" onClick={() => { const r = confirm; setConfirm(null); act(r, () => deleteForGood(r.source_path)); }}
                className="h-9 rounded-full bg-orange px-4 text-sm text-void">Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
