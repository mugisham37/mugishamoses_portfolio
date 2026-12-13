"use client";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { setApplied, setReadStatus, setWatched } from "@/app/library/actions";
import { cn } from "@/lib/cn";

export function ReadToggle({ itemId, value }: { itemId: number; value: "want" | "reading" | "read" | null }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [v, set] = useOptimistic(value);
  return (
    <div role="radiogroup" aria-label="Reading status" className="inline-flex rounded-full border border-bone/25 p-0.5">
      {(["want", "reading", "read"] as const).map((s) => (
        <button key={s} type="button" role="radio" aria-checked={v === s}
          onClick={() => start(async () => { set(v === s ? null : s); await setReadStatus(itemId, v === s ? null : s); router.refresh(); })}
          className={cn("h-8 rounded-full px-5 mono-label text-[0.65rem]", v === s ? "bg-bone text-void" : "text-bone/75 hover:text-bone")}>
          {s}
        </button>
      ))}
    </div>
  );
}

export function WatchedToggle({ itemId, value }: { itemId: number; value: boolean }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [v, set] = useOptimistic(value);
  return (
    <button type="button" aria-pressed={v}
      onClick={() => start(async () => { set(!v); await setWatched(itemId, !v); router.refresh(); })}
      className={cn("inline-flex h-10 items-center gap-2 rounded-full border px-6 mono-label text-[0.7rem]", v ? "border-bone bg-bone text-void" : "border-bone/40 hover:border-bone")}>
      {v ? <>Watched <Icon name="check" className="size-3.5" /></> : "Mark watched"}
    </button>
  );
}

export function AppliedDate({ itemId, value }: { itemId: number; value: string | null }) {
  const router = useRouter();
  const [, start] = useTransition();
  return (
    <label className="inline-flex items-center gap-3 mono-label text-[0.7rem] text-bone/75">
      Applied on
      <input type="date" defaultValue={value ?? ""}
        onChange={(e) => start(async () => { await setApplied(itemId, e.target.value || null); router.refresh(); })}
        className="h-9 rounded-full border border-bone/25 bg-transparent px-3 text-bone [color-scheme:dark]" />
    </label>
  );
}
