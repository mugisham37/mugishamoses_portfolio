"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/atoms/Icon";

/** D9 · 05 pill toast: green dot + label + check, auto-hides. Re-shows when `id` changes. */
export function Toast({ id, children }: { id: number; children: string }) {
  const [shownId, setShownId] = useState(0);
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => setShownId(-id), 4200); // hide (negative = dismissed for this id)
    return () => clearTimeout(t);
  }, [id]);
  const open = id > 0 && shownId !== -id;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center">
      <span
        className={`glass inline-flex items-center gap-2.5 rounded-full border border-ok/40 px-4 py-2.5 mono-label text-bone transition-[opacity,translate] duration-500 ease-out ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
      >
        <span className="size-2 rounded-full bg-ok shadow-[0_0_10px_var(--color-ok)]" />
        {open ? children : ""}
        <Icon name="check" className="size-3.5" />
      </span>
    </div>
  );
}
