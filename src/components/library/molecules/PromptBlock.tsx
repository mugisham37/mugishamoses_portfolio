"use client";
import { Fragment, useMemo, useState } from "react";
import { Icon } from "@/components/atoms/Icon";

/** D27-prompt — [TOKEN]s become inline inputs; Copy puts the filled prompt on the clipboard. */
export function PromptBlock({ text, index, total }: { text: string; index: number; total: number }) {
  const parts = useMemo(() => text.split(/(\[[^\]\n]{1,60}\])/g), [text]);
  const tokens = parts.filter((p, i) => i % 2 === 1);
  const [vals, setVals] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState(false);
  const filled = Object.values(vals).filter(Boolean).length;
  const out = parts.map((p, i) => (i % 2 ? vals[i] || p : p)).join("");
  return (
    <div className="rounded-md border border-bone/10 bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bone/10 px-5 py-3">
        <span className="mono-label text-[0.65rem] text-bone/60">{total > 1 ? `Prompt ${index + 1} of ${total}` : "Prompt"}</span>
        <span className="flex items-center gap-4">
          {tokens.length > 0 && <span className="mono-label text-[0.65rem] text-bone/60">Filled {filled}/{tokens.length}</span>}
          <button type="button" onClick={() => navigator.clipboard.writeText(out).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-bone/40 px-4 mono-label text-[0.65rem] hover:border-bone">
            <Icon name={copied ? "check" : "copy"} className="size-3.5" /> {copied ? "Copied" : "Copy prompt"}
          </button>
        </span>
      </div>
      <div className="max-h-[32rem] overflow-y-auto whitespace-pre-wrap p-5 text-[0.95rem] leading-relaxed text-bone/90">
        {parts.map((p, i) =>
          i % 2 ? (
            <input key={i} aria-label={p.slice(1, -1)} placeholder={p.slice(1, -1).toLowerCase()} value={vals[i] ?? ""}
              onChange={(e) => setVals((v) => ({ ...v, [i]: e.target.value }))}
              style={{ width: `${Math.max(8, (vals[i] || p).length + 1)}ch` }}
              className="mx-0.5 inline-block h-7 max-w-full rounded-full border border-bone/30 bg-bone/[.04] px-3 align-baseline text-sm text-bone placeholder:text-bone/45 focus:border-bone focus:outline-none" />
          ) : (
            <Fragment key={i}>{p}</Fragment>
          ),
        )}
      </div>
    </div>
  );
}
