import { Suspense, type ReactNode } from "react";
import { Skeleton } from "@/components/library/atoms/Skeleton";
import { requireOwner, verifySession } from "@/lib/library/dal";
import type { SessionUser } from "@/lib/library/session";
import { LibraryShell } from "./LibraryShell";

type Render = (u: SessionUser) => ReactNode | Promise<ReactNode>;

/** Every signed-in page: session read + chrome behind one Suspense boundary (cache-components rule). */
export function Signed({ children, owner = false }: { children: Render; owner?: boolean }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Inner owner={owner} render={children} />
    </Suspense>
  );
}

async function Inner({ render, owner }: { render: Render; owner: boolean }) {
  const user = owner ? await requireOwner() : await verifySession();
  return <LibraryShell user={user}>{await render(user)}</LibraryShell>;
}

export function PageSkeleton() {
  return (
    <div data-lib-app className="gutter pt-28" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-16 w-2/3" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-64" />)}
      </div>
    </div>
  );
}
