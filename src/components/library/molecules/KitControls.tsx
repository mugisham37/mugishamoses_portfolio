"use client";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { setVisibility } from "@/app/library/actions";
import { cn } from "@/lib/cn";

/** Private ⇄ public for one item, or a whole group when `ids` has several (locked ones are skipped server-side). */
export function VisibilitySwitch({ ids, value, label, locked }: { ids: number[]; value: "private" | "public" | "mixed"; label?: string; locked?: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [v, set] = useOptimistic(value);
  if (locked)
    return (
      <p className="inline-flex items-center gap-2 mono-label text-[0.65rem] text-bone/60" title={locked}>
        <Icon name="lock" className="size-3.5" /> Locked private · {locked}
      </p>
    );
  const go = (to: "private" | "public") =>
    start(async () => {
      set(to);
      await setVisibility(ids, to);
      router.refresh();
    });
  return (
    <div role="radiogroup" aria-label={label ?? "Visibility"} aria-busy={pending} className="inline-flex items-center gap-3">
      {label && <span className="mono-label text-[0.65rem] text-bone/60">{label}</span>}
      <span className="inline-flex rounded-full border border-bone/25 p-0.5">
        {(["private", "public"] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={v === s} onClick={() => go(s)}
            className={cn("h-8 rounded-full px-4 mono-label text-[0.62rem]", v === s ? "bg-bone text-void" : "text-bone/75 hover:text-bone")}>
            {s}
          </button>
        ))}
      </span>
    </div>
  );
}

/** One shell command with a copy button. */
export function CopyLine({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-start gap-2 rounded-md border border-bone/10 bg-void p-3">
      <code className="min-w-0 flex-1 break-all font-mono text-[0.75rem] text-bone/85">{text}</code>
      <button type="button" aria-label="Copy" className="shrink-0 text-bone/70 hover:text-bone"
        onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
        <Icon name={copied ? "check" : "copy"} className="size-4" />
      </button>
    </div>
  );
}
