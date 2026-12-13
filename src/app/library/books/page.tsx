import type { Metadata } from "next";
import Link from "next/link";
import { Thumb } from "@/components/library/atoms/Thumb";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { collection } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Books" };

export default function BooksPage() {
  return (
    <Signed>
      {async () => {
        const { rows } = await collection(["book"]);
        return (
          <div className="pb-24">
            <CollectionHead title="Books" n={rows.length} />
            <ul className="mt-10 flex flex-wrap items-end gap-6 border-b-4 border-surface-2 pb-0">
              {rows.map((b) => (
                <li key={b.id} className="w-44">
                  <Link href={`/library/t/${b.slug}`} aria-label={b.title} className="block transition-transform duration-300 hover:-translate-y-2 motion-reduce:transition-none">
                    <Thumb id={b.id} hasImage={b.has_image} title={b.title} book author={String(b.meta?.author ?? "")} accent="bone" size="sm" className="!aspect-[2/3] rounded-xs shadow-2xl" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 flex flex-wrap gap-6">
              {rows.map((b) => (
                <li key={b.id} className="w-44 text-center">
                  <span className="inline-flex h-7 items-center rounded-full border border-bone/30 px-3 mono-label text-[0.62rem]">{b.read_status ?? "Not set"}</span>
                </li>
              ))}
            </ul>
            <p className="mt-10 max-w-xl text-sm text-bone/55">Add books in <span className="font-mono text-[0.8rem]">Tools/Books_MD/reading_list.md</span> and run <span className="font-mono text-[0.8rem]">npm run library:sync</span>.</p>
          </div>
        );
      }}
    </Signed>
  );
}
