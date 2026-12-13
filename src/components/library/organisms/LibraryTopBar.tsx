"use client";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Signature } from "@/components/atoms/Signature";
import { Kbd } from "@/components/library/atoms/Badges";
import { AvatarMenu, type Me } from "./AvatarMenu";

export const openSearch = () => dispatchEvent(new CustomEvent("lib:search"));

export function LibraryTopBar({ me }: { me: Me }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-bone/10 bg-void/80 backdrop-blur-lg">
      <div className="gutter flex h-16 items-center gap-4 md:h-20 md:gap-6">
        <Link href="/" aria-label="Portfolio home" className="shrink-0">
          <Signature className="text-3xl md:text-4xl" />
        </Link>
        <span aria-hidden className="hidden h-8 w-px bg-bone/20 md:block" />
        <Link href="/library" className="mono-label whitespace-nowrap text-bone hover:text-white">The Library</Link>
        <button
          type="button"
          onClick={openSearch}
          className="mx-auto hidden h-11 w-full max-w-md items-center gap-3 rounded-full border border-bone/20 bg-surface/60 px-4 text-left text-bone/60 transition-colors hover:border-bone/40 md:flex"
        >
          <Icon name="search" className="size-4" />
          <span className="flex-1">Search everything…</span>
          <Kbd>⌘K</Kbd>
        </button>
        <div className="ml-auto flex items-center gap-5 md:ml-0">
          {me.owner && (
            <Link href="/library/inbox" className="hidden mono-label text-bone/85 hover:text-bone sm:inline">
              Inbox {me.inbox > 0 && <span className="ml-1 text-yellow">{me.inbox}</span>}
            </Link>
          )}
          <AvatarMenu me={me} />
        </div>
      </div>
    </header>
  );
}
