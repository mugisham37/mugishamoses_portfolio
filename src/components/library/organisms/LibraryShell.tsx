import type { ReactNode } from "react";
import { sql } from "@/lib/library/db";
import type { SessionUser } from "@/lib/library/session";
import { Reveal } from "@/components/effects/Reveal";
import { BottomBar } from "./BottomBar";
import { CommandPalette } from "./CommandPalette";
import { LibraryTopBar } from "./LibraryTopBar";

/** Signed-in chrome. Rendered inside each page's Suspense boundary (it needs the session). */
export async function LibraryShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  const owner = user.role === "owner";
  const [[inbox], [sync]] = await Promise.all([
    owner ? sql<{ n: number }[]>`select count(*)::int n from inbox where done_at is null` : Promise.resolve([{ n: 0 }]),
    sql<{ at: string | null }[]>`select max(finished_at)::date::text at from sync_runs`,
  ]);
  const me = { name: user.name ?? user.email.split("@")[0], email: user.email, owner, inbox: inbox.n, sync: sync?.at ?? null };
  return (
    <div data-lib-app className="min-h-svh pb-24 md:pb-0">
      <LibraryTopBar me={me} />
      <Reveal className="gutter pt-24 md:pt-28 animate-[lib-in_.45s_ease-out] motion-reduce:animate-none">{children}</Reveal>
      <BottomBar />
      <CommandPalette owner={owner} />
    </div>
  );
}
