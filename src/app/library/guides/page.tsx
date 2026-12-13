import type { Metadata } from "next";
import { ItemCard } from "@/components/library/molecules/ItemCard";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { collection } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Guides" };

export default function GuidesPage() {
  return (
    <Signed>
      {async () => {
        const { rows } = await collection(["guide"]);
        return (
          <div className="pb-24">
            <CollectionHead title="Guides" n={rows.length} />
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {rows.map((g) => {
                const v = g.meta?.verdict as { keep?: number; skip?: number; verify?: number } | undefined;
                return <li key={g.id}><ItemCard c={g} eyebrow={v ? `Keep ${v.keep ?? 0} · Skip ${v.skip ?? 0} · Verify ${v.verify ?? 0}` : "Guide"} className="h-full" /></li>;
              })}
            </ul>
          </div>
        );
      }}
    </Signed>
  );
}
