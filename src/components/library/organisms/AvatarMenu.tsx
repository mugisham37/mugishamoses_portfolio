"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/atoms/Icon";

export type Me = { name: string; email: string; owner: boolean; inbox: number; sync: string | null };

/** D12-07: avatar → menu with role, inbox, attention, removed, sync date, sign out. */
export function AvatarMenu({ me }: { me: Me }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener("pointerdown", off);
    addEventListener("keydown", off);
    return () => {
      removeEventListener("pointerdown", off);
      removeEventListener("keydown", off);
    };
  }, [open]);
  const item = "flex items-center gap-3 rounded-xs px-3 py-2 text-sm text-bone/85 hover:bg-bone/[.06] hover:text-bone";
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${me.name}`}
        onClick={() => setOpen((o) => !o)}
        className="grid size-10 place-items-center rounded-full border border-bone/25 bg-surface-2 font-serif text-lg uppercase hover:border-bone/60"
      >
        {me.name[0]}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 w-64 rounded-md border border-bone/15 bg-surface p-2 shadow-2xl">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="truncate text-sm">{me.name}</span>
            <span className="rounded-full border border-bone/30 px-2 mono-label text-[0.6rem]">{me.owner ? "Owner" : "Guest"}</span>
          </div>
          <div className="my-1 h-px bg-bone/10" />
          {me.owner && (
            <>
              <Link role="menuitem" href="/library/inbox" className={item}>
                <Icon name="inbox" /> Inbox <span className="ml-auto mono-label">{me.inbox}</span>
              </Link>
              <Link role="menuitem" href="/library/attention" className={item}>
                <Icon name="warn" /> Needs attention
              </Link>
              <Link role="menuitem" href="/library/removed" className={item}>
                <Icon name="trash" /> Removed
              </Link>
              <Link role="menuitem" href="/library/jobs" className={item}>
                <Icon name="table" /> Jobs
              </Link>
            </>
          )}
          <Link role="menuitem" href="/library/browse" className={item}>
            <Icon name="grid" /> Browse
          </Link>
          <div className="my-1 h-px bg-bone/10" />
          {me.sync && <p className="px-3 py-1.5 mono-label text-[0.65rem] text-bone/55">Sync: {me.sync}</p>}
          <form action="/library/auth/sign-out" method="post">
            <button role="menuitem" className={`${item} w-full`}>
              <Icon name="sign-out" /> Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
