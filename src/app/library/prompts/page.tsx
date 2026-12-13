import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { CollectionHead, Tabs } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { cn } from "@/lib/cn";
import { collection } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Prompts" };
const GROUPS = ["image", "video", "writing", "career"] as const;

export default function PromptsPage({ searchParams }: PageProps<"/library/prompts">) {
  return (
    <Signed>
      {async () => {
        const g = String((await searchParams).g ?? "career");
        const { rows } = await collection(["prompt"]);
        const by = (k: string) => rows.filter((r) => r.meta?.group === k);
        const list = by(g).sort((a, b) => Number(a.meta?.number) - Number(b.meta?.number));
        const career = g === "career";
        const next = career ? list.find((r) => !r.used_count) : undefined;
        return (
          <div className="pb-24">
            <CollectionHead title="Prompts" n={rows.length}>
              <Tabs active={g} tabs={GROUPS.map((k) => ({ key: k, label: k, n: by(k).length, href: `/library/prompts?g=${k}` }))} />
            </CollectionHead>
            {career && <p className="mt-6 mono-label text-[0.7rem] text-bone/65">Job-search chain · follow in order</p>}
            <ol className="mt-4 max-w-3xl divide-y divide-bone/10 border-y border-bone/10">
              {list.map((p) => {
                const used = (p.used_count ?? 0) > 0;
                const isNext = p.id === next?.id;
                return (
                  <li key={p.id} className={cn("relative grid grid-cols-[auto_3rem_1fr_auto] items-center gap-4 px-3 py-3.5", isNext && "border-l-2 border-orange bg-bone/[.04]")}>
                    {career ? <span aria-hidden className={cn("size-4 rounded-full border", used ? "border-ok bg-ok" : "border-bone/50")} /> : <span />}
                    <span className="font-mono text-bone/70">{String(p.meta?.number ?? "").padStart(2, "0")}</span>
                    <Link href={`/library/t/${p.slug}`} className="truncate text-lg after:absolute after:inset-0 hover:underline">{p.title}</Link>
                    <span className="relative z-10 flex items-center gap-3 mono-label text-[0.65rem]">
                      {used && <span className="flex items-center gap-1 text-ok"><Icon name="check" className="size-3.5" /> Used</span>}
                      {isNext && <span className="rounded-full border border-bone/50 px-2.5 py-1">Next</span>}
                      {!career && Array.isArray(p.meta?.models) && <span className="hidden text-bone/55 sm:inline">{String((p.meta.models as string[])[0] ?? "").replace(/[()]/g, "")}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
            {career && <p className="mt-4 max-w-3xl text-sm text-bone/55">“Used” comes from <span className="mono-label text-[0.65rem]">Mark used today</span> on each prompt.</p>}
          </div>
        );
      }}
    </Signed>
  );
}
