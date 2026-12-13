import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { CollectionHead, Tabs } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { SyncButton } from "@/components/library/molecules/SyncButton";
import { cn } from "@/lib/cn";
import { attentionRows } from "@/lib/library/home";

export const metadata: Metadata = { title: "Needs attention" };

export default function AttentionPage({ searchParams }: PageProps<"/library/attention">) {
  return (
    <Signed owner>
      {async () => {
        const r = String((await searchParams).r ?? "");
        const rows = await attentionRows();
        const reasons = [...new Set(rows.map((x) => x.reason.replace(/\d+ months ago/, "months ago")))];
        const list = r ? rows.filter((x) => x.reason.replace(/\d+ months ago/, "months ago") === r) : rows;
        return (
          <div className="pb-24">
            <CollectionHead title="Needs attention" n={rows.length} eyebrow="Owner">
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <Tabs active={r} tabs={[{ key: "", label: "All", n: rows.length, href: "/library/attention" }, ...reasons.map((x) => ({ key: x, label: x, n: rows.filter((y) => y.reason.replace(/\d+ months ago/, "months ago") === x).length, href: `/library/attention?r=${encodeURIComponent(x)}` }))]} />
                <SyncButton />
              </div>
            </CollectionHead>
            <ul className="mt-8 max-w-4xl divide-y divide-bone/10 border-y border-bone/10">
              {list.map((a) => (
                <li key={`${a.id}-${a.reason}`}>
                  <Link href={`/library/t/${a.slug}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 px-2 py-3 hover:bg-bone/[.03]">
                    {a.tone === "red" ? <Icon name="warn" className="size-4 text-pink" /> : <span className={cn("size-2.5 rounded-full", a.tone === "amber" ? "bg-orange" : "bg-mute")} />}
                    <span className="truncate">{a.title}</span>
                    <span className="text-sm text-bone/60">{a.reason}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      }}
    </Signed>
  );
}
