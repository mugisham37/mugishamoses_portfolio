"use client";
import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/atoms/Icon";

/** D21 — inline filters on desktop; a bottom sheet behind a "Filters" button on phones. */
export function FilterSheet({ active, children }: { active: number; children: ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <div className="hidden md:block">{children}</div>
      <button type="button" onClick={() => dlg.current?.showModal()}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-bone/30 px-5 mono-label text-[0.7rem] md:hidden">
        <Icon name="filter" className="size-3.5" /> Filters{active > 0 && <span className="text-yellow">· {active}</span>}
      </button>
      <dialog ref={dlg} aria-label="Filters"
        onClick={(e) => { if (e.target === dlg.current || (e.target as HTMLElement).closest("a")) dlg.current?.close(); }}
        className="m-0 mt-auto max-h-[85svh] w-full max-w-none overflow-y-auto rounded-t-xl border-t border-bone/15 bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-bone backdrop:bg-void/70 open:animate-[fade-up_.3s_ease-out] md:hidden">
        <div className="mb-2 flex items-center justify-between">
          <span className="mx-auto h-1 w-10 rounded-full bg-bone/25" aria-hidden />
        </div>
        <div className="flex items-center justify-between">
          <p className="mono-label text-bone/80">Filters</p>
          <button type="button" onClick={() => dlg.current?.close()} aria-label="Close filters"><Icon name="close" className="size-5" /></button>
        </div>
        {children}
      </dialog>
    </>
  );
}
