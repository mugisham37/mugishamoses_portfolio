"use client";
import { useState } from "react";

type Step = { from: string; to: string; tools: { slug: string; title: string }[] };

/** Pick one tool per step; shows the concrete combination as a brief you can copy into an agent or a note. */
export function CombinePicker({ title, steps }: { title: string; steps: Step[] }) {
  const [pick, setPick] = useState(() => steps.map(() => 0));
  const [copied, setCopied] = useState(false);
  const brief = `${title}\n${steps.map((s, i) => `${i + 1}. ${s.tools[pick[i]]?.title ?? "(no tool yet)"}: turn ${s.from} into ${s.to}`).join("\n")}`;
  return (
    <div className="rounded-md border border-bone/15 bg-surface/60 p-4">
      <p className="mono-label text-[0.58rem] text-bone/55">Build your combination</p>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => (
          <li key={`${s.from}${s.to}`}>
            <label className="block text-[0.78rem] text-bone/65">
              {i + 1}. {s.from} → {s.to}
              <select
                className="mt-1 block w-full rounded border border-bone/20 bg-void px-2 py-1.5 text-sm text-bone"
                value={pick[i]}
                disabled={!s.tools.length}
                onChange={(e) => setPick((p) => p.map((v, k) => (k === i ? Number(e.target.value) : v)))}
              >
                {s.tools.map((t, k) => <option key={t.slug} value={k}>{t.title}</option>)}
              </select>
            </label>
          </li>
        ))}
      </ol>
      <pre className="mt-4 whitespace-pre-wrap rounded bg-void/70 p-3 text-[0.8rem] text-bone/85">{brief}</pre>
      <button
        type="button"
        className="mt-3 rounded-full border border-bone/30 px-3 py-1 text-sm hover:bg-bone/10"
        onClick={() => navigator.clipboard.writeText(brief).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
      >
        {copied ? "Copied" : "Copy brief"}
      </button>
    </div>
  );
}
