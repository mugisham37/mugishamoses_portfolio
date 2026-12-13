import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Thumb } from "@/components/library/atoms/Thumb";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { cn } from "@/lib/cn";
import { renderMd } from "@/lib/library/markdown";
import { collection, libraryNote } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Films" };

export default function FilmsPage({ searchParams }: PageProps<"/library/films">) {
  return (
    <Signed owner>
      {async () => {
        const q = await searchParams;
        const genre = typeof q.genre === "string" ? q.genre : "";
        const seen = q.seen === "1";
        const [{ rows }, note] = await Promise.all([collection(["film", "game"]), libraryNote("films")]);
        const genres = [...new Set(rows.flatMap((r) => (r.meta?.genres as string[] | undefined) ?? []))].sort();
        const list = rows.filter((r) => (!genre || ((r.meta?.genres as string[]) ?? []).includes(genre)) && (!seen || r.watched));
        return (
          <div className="pb-24">
            <CollectionHead title="Films" n={rows.length} eyebrow="Owner only">
              <nav aria-label="Genre" className="mt-5 flex flex-wrap gap-2">
                {["", ...genres].map((gn) => (
                  <Link key={gn || "all"} href={gn ? `/library/films?genre=${encodeURIComponent(gn)}` : "/library/films"} aria-current={genre === gn ? "page" : undefined}
                    className={cn("inline-flex h-8 items-center rounded-full border px-3.5 mono-label text-[0.65rem]", genre === gn ? "border-bone bg-bone text-void" : "border-bone/30 text-bone/80 hover:border-bone")}>
                    {gn || "All"}
                  </Link>
                ))}
                <Link href={seen ? "/library/films" : "/library/films?seen=1"} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 mono-label text-[0.65rem]", seen ? "border-ok text-ok" : "border-bone/30 text-bone/80")}>
                  <Icon name="check" className="size-3" /> Watched
                </Link>
              </nav>
            </CollectionHead>
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
              {list.map((f) => (
                <li key={f.id}>
                  <Link href={`/library/t/${f.slug}`} className="group block">
                    <div className="relative overflow-hidden rounded-sm">
                      <Thumb id={f.id} hasImage={f.has_image} title={f.title} author={String(f.meta?.year ?? "")} book accent="lilac" size="sm" className="!aspect-[2/3]" />
                      {f.watched && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-void/80 px-2 py-0.5 mono-label text-[0.55rem] text-ok"><span className="size-1.5 rounded-full bg-ok" />Watched</span>}
                      {f.recall && (
                        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-void/90 p-3 transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none">
                          <p className="mono-label text-[0.55rem] text-bone/60">Why it lands</p>
                          <p className="mt-1 line-clamp-4 text-xs text-bone/85">{f.recall}</p>
                        </div>
                      )}
                    </div>
                    <p className="mt-2 truncate text-bone">{f.title}</p>
                    <p className="mono-label text-[0.6rem] text-bone/55">{String(f.meta?.year ?? "")}{f.kind === "game" ? " · game" : ""}</p>
                  </Link>
                </li>
              ))}
            </ul>
            {note && (
              <details className="mt-12 max-w-3xl rounded-md border border-bone/10 p-5">
                <summary className="cursor-pointer mono-label text-[0.7rem] text-bone/70">About this list</summary>
                <div className="lib-prose mt-4" dangerouslySetInnerHTML={{ __html: renderMd(note) }} />
              </details>
            )}
          </div>
        );
      }}
    </Signed>
  );
}
