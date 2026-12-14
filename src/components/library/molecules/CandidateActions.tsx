"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setCandidate } from "@/app/library/actions";
import { CopyLine } from "./KitControls";

/** Keep (promote) or drop (dismiss) a generated play; a promoted one shows a plays.ts stub to write up. */
export function CandidateActions({ k, status, stub }: { k: string; status: string; stub: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (s: "new" | "promoted" | "dismissed") => start(async () => { await setCandidate(k, s); router.refresh(); });
  return (
    <div className="mt-3 space-y-2" aria-busy={pending}>
      <div className="flex gap-2">
        {status !== "promoted" ? (
          <button type="button" onClick={() => go("promoted")} className="h-8 rounded-full border border-bone/40 px-4 mono-label text-[0.6rem] hover:border-bone">Promote</button>
        ) : (
          <button type="button" onClick={() => go("new")} className="h-8 rounded-full bg-bone px-4 mono-label text-[0.6rem] text-void">Promoted · undo</button>
        )}
        <button type="button" onClick={() => go("dismissed")} className="h-8 rounded-full px-4 mono-label text-[0.6rem] text-bone/60 hover:text-bone">Dismiss</button>
      </div>
      {status === "promoted" && <CopyLine text={stub} />}
    </div>
  );
}
