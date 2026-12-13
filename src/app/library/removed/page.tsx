import type { Metadata } from "next";
import { RemovedList } from "@/components/library/organisms/RemovedList";
import { Signed } from "@/components/library/organisms/Signed";
import { sql } from "@/lib/library/db";
import { KIND_LABEL } from "@/content/library/groups";

export const metadata: Metadata = { title: "Removed" };

/** Owner-only: everything removed from the Library. Restore puts it back; Delete drops the row for good. */
export default function RemovedPage() {
  return (
    <Signed owner>
      {async () => {
        const rows = await sql<{ source_path: string; title: string; kind: string; reason: string | null; removed_at: string; slug: string | null }[]>`
          select r.source_path, r.title, r.kind::text, r.reason, r.removed_at::text, i.slug
          from item_removals r left join items i on i.source_path = r.source_path order by r.removed_at desc`;
        return (
          <section className="pt-6 pb-24">
            <p className="mono-label text-bone/60">Owner · {rows.length} removed</p>
            <h1 className="mt-3 font-serif text-[clamp(3rem,7vw,6rem)] leading-none">Removed</h1>
            <p className="mt-4 max-w-xl text-bone/70">Hidden from every list, search and task, and skipped by sync. The markdown in Tools is untouched. Restore brings an item back with its notes and ratings.</p>
            <RemovedList rows={rows.map((r) => ({ ...r, kind: KIND_LABEL[r.kind] ?? r.kind, removed_at: r.removed_at.slice(0, 10), kept: Boolean(r.slug) }))} />
          </section>
        );
      }}
    </Signed>
  );
}
