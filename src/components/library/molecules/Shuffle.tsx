"use client";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";

export function Shuffle() {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => router.replace(`${path}?seed=${Math.random().toString(36).slice(2, 8)}`, { scroll: false }))}
      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-bone/30 px-4 mono-label text-[0.68rem] hover:border-bone disabled:opacity-60">
      <Icon name="shuffle" className="size-3.5" /> {pending ? "…" : "Shuffle"}
    </button>
  );
}
