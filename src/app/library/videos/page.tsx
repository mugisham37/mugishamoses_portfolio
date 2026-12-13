import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Thumb } from "@/components/library/atoms/Thumb";
import { CollectionHead, Tabs } from "@/components/library/molecules/CollectionHead";
import { WatchedToggle } from "@/components/library/molecules/Toggles";
import { Signed } from "@/components/library/organisms/Signed";
import { accentOf } from "@/lib/library/format";
import { collection } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Video notes" };

export default function VideosPage({ searchParams }: PageProps<"/library/videos">) {
  return (
    <Signed>
      {async () => {
        const tab = String((await searchParams).tab ?? "queued") === "distilled" ? "distilled" : "queued";
        const { rows } = await collection(["video"]);
        const queued = rows.filter((r) => r.meta?.queued);
        const distilled = rows.filter((r) => !r.meta?.queued);
        const list = tab === "queued" ? queued : distilled;
        return (
          <div className="pb-24">
            <CollectionHead title="Video notes" n={rows.length}>
              <Tabs active={tab} tabs={[
                { key: "distilled", label: "Distilled", n: distilled.length, href: "/library/videos?tab=distilled" },
                { key: "queued", label: "Queued", n: queued.length, href: "/library/videos?tab=queued" },
              ]} />
            </CollectionHead>
            {tab === "queued" && <p className="mt-6 mono-label text-[0.7rem] text-bone/65">Suggested watch order</p>}
            <ol className="mt-4 max-w-4xl space-y-2">
              {list.map((v, i) => (
                <li key={v.id} className="grid grid-cols-[2rem_7rem_1fr] items-center gap-4 rounded-md border border-bone/10 p-3 sm:grid-cols-[2rem_8rem_1fr_auto]">
                  <span className="text-center font-serif text-3xl text-bone/80">{i + 1}</span>
                  <Thumb id={v.id} hasImage={v.has_image} title={v.title} accent={accentOf(v.grp)} size="sm" className="rounded-xs" />
                  <div className="min-w-0">
                    <Link href={`/library/t/${v.slug}`} className="line-clamp-2 text-bone hover:underline">{v.title}</Link>
                    <p className="mt-1 mono-label text-[0.62rem] text-bone/55">{[v.meta?.channel, v.meta?.duration].filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className="col-span-3 flex items-center gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                    {v.url && <a href={v.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-full border border-bone/40 px-4 mono-label text-[0.65rem] hover:border-bone">Watch <Icon name="arrow-up-right" className="size-3.5" /></a>}
                    <WatchedToggle itemId={v.id} value={Boolean(v.watched)} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        );
      }}
    </Signed>
  );
}
