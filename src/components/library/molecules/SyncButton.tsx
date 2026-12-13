"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { runSync } from "@/app/library/actions";

export function SyncButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(async () => { await runSync(); router.refresh(); })}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-bone/30 px-4 mono-label text-[0.65rem] hover:border-bone disabled:opacity-60">
      <Icon name="restore" className={pending ? "size-3.5 animate-spin" : "size-3.5"} /> {pending ? "Syncing…" : "Sync Tools now"}
    </button>
  );
}
