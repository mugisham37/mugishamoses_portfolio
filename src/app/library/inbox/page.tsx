import type { Metadata } from "next";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { InboxList } from "@/components/library/organisms/InboxList";
import { Signed } from "@/components/library/organisms/Signed";
import { sql } from "@/lib/library/db";

export const metadata: Metadata = { title: "Inbox" };

/** D20 — links you meant to look at. Turn one into a card by writing it into Tools, then sync. */
export default function InboxPage({ searchParams }: PageProps<"/library/inbox">) {
  return (
    <Signed owner>
      {async () => {
        const add = (await searchParams).add;
        const rows = await sql<{ id: number; input: string; domain: string | null; source: string | null; created_at: string; done_at: string | null }[]>`
          select id::int, input, domain, source, created_at::text, done_at::text from inbox order by done_at nulls first, created_at desc limit 300`;
        const open = rows.filter((r) => !r.done_at).length;
        return (
          <div className="pb-24">
            <CollectionHead title="Inbox" n={open} eyebrow="Owner" />
            <InboxList rows={JSON.parse(JSON.stringify(rows))} initial={typeof add === "string" ? add.slice(0, 500) : ""} />
          </div>
        );
      }}
    </Signed>
  );
}
