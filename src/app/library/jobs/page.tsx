import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { AppliedDate } from "@/components/library/molecules/Toggles";
import { Signed } from "@/components/library/organisms/Signed";
import { cn } from "@/lib/cn";
import { renderMd } from "@/lib/library/markdown";
import { collection, libraryNote } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Job tracker" };
const STATUS = { open: "bg-ok", parsed: "bg-bone", closed: "bg-orange", unknown: "bg-yellow" } as const;

/** D19/D26 — owner only, never shown to guests. */
export default function JobsPage({ searchParams }: PageProps<"/library/jobs">) {
  return (
    <Signed owner>
      {async () => {
        const st = String((await searchParams).status ?? "");
        const [{ rows }, note] = await Promise.all([collection(["job"]), libraryNote("jobs")]);
        const count = (k: string) => rows.filter((r) => r.meta?.job_status === k).length;
        const list = rows.filter((r) => !st || r.meta?.job_status === st).sort((a, b) => Number(a.meta?.number) - Number(b.meta?.number));
        return (
          <div className="pb-24">
            <CollectionHead title="Job tracker" n={rows.length}>
              <p className="mt-3 flex items-center gap-2 mono-label text-[0.65rem] text-bone/60"><Icon name="lock" className="size-3.5" /> Never shared with guests</p>
              <nav aria-label="Status" className="mt-5 flex flex-wrap gap-5 mono-label text-[0.75rem]">
                {(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((k) => (
                  <Link key={k} href={st === k ? "/library/jobs" : `/library/jobs?status=${k}`} aria-current={st === k ? "page" : undefined} className={cn("flex items-center gap-2", st === k ? "text-bone underline underline-offset-4" : "text-bone/70 hover:text-bone")}>
                    <span className={cn("size-2.5 rounded-full", STATUS[k])} />{k} {count(k)}
                  </Link>
                ))}
              </nav>
            </CollectionHead>
            <div className="mt-8 overflow-x-auto rounded-md border border-bone/10">
              <table className="w-full min-w-[64rem] text-sm">
                <thead className="bg-surface text-left mono-label text-[0.62rem] text-bone/60">
                  <tr>{["#", "Company", "Role", "Location", "ATS", "Pay", "Status", "Applied", "Link"].map((h, i) => <th key={i} scope="col" className={i === 8 ? "sr-only" : "px-3 py-3 font-normal"}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {list.map((j) => {
                    const s = String(j.meta?.job_status ?? "unknown") as keyof typeof STATUS;
                    return (
                      <tr key={j.id} className="border-t border-bone/10 hover:bg-bone/[.03]">
                        <td className="px-3 py-2.5 font-mono text-bone/60">{String(j.meta?.number ?? "").padStart(2, "0")}</td>
                        <td className="px-3 py-2.5"><Link href={`/library/t/${j.slug}`} className="hover:underline">{j.title}</Link></td>
                        <td className="max-w-[16rem] truncate px-3 py-2.5 text-bone/80">{String(j.meta?.role ?? "")}</td>
                        <td className="px-3 py-2.5 text-bone/70">{String(j.meta?.location ?? "")}</td>
                        <td className="px-3 py-2.5 text-bone/70">{String(j.meta?.ats ?? "")}</td>
                        <td className="px-3 py-2.5 text-bone/70">{String(j.meta?.pay ?? "—")}</td>
                        <td className="px-3 py-2.5"><span className="inline-flex items-center gap-2 mono-label text-[0.6rem]"><span className={cn("size-2 rounded-full", STATUS[s] ?? "bg-mute")} />{s}</span></td>
                        <td className="px-3 py-2.5"><AppliedDate itemId={j.id} value={j.applied_on} /></td>
                        <td className="px-3 py-2.5">{j.url && <a href={j.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${j.title} posting`}><Icon name="arrow-up-right" /></a>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {note && (
              <details className="mt-10 max-w-4xl rounded-md border border-bone/10 p-5">
                <summary className="cursor-pointer mono-label text-[0.7rem] text-bone/70">Patterns & how to use</summary>
                <div className="lib-prose mt-4" dangerouslySetInnerHTML={{ __html: renderMd(note) }} />
              </details>
            )}
          </div>
        );
      }}
    </Signed>
  );
}
