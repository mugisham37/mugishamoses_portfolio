import { Suspense } from "react";
import { currentUser } from "@/lib/library/dal";
import { Gate } from "@/components/library/sections/Gate";
import { LibraryHome } from "@/components/library/sections/LibraryHome";
import { LibraryShell } from "@/components/library/organisms/LibraryShell";
import { PageSkeleton } from "@/components/library/organisms/Signed";

export default function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <GateOrHome q={searchParams} />
    </Suspense>
  );
}

async function GateOrHome({ q }: { q: PageProps<"/library">["searchParams"] }) {
  const user = await currentUser();
  if (!user) return <Gate />;
  const seed = (await q).seed;
  return (
    <LibraryShell user={user}>
      <LibraryHome user={user} seed={typeof seed === "string" ? seed.slice(0, 12) : new Date().toISOString().slice(0, 10)} />
    </LibraryShell>
  );
}
