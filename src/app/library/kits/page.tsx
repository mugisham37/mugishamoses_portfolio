import type { Metadata } from "next";
import { ItemCard } from "@/components/library/molecules/ItemCard";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Signed } from "@/components/library/organisms/Signed";
import { collection } from "@/lib/library/queries";

export const metadata: Metadata = { title: "Kits" };

/** Every template in TEMPLATES_DIR; each opens to its components grouped by gallery category. */
export default function KitsPage() {
  return (
    <Signed>
      {async () => {
        const { rows } = await collection(["kit"]);
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="Reusable building blocks" title="Kits" n={rows.length} />
            {rows.length === 0 && (
              <p className="mt-8 text-bone/70">No kits yet. Put a template with a registry.json in TEMPLATES_DIR and run <code>npm run library:sync</code>.</p>
            )}
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((k) => (
                <li key={k.id}>
                  <ItemCard c={k} eyebrow={`${Number(k.meta?.count ?? 0)} components · ${((k.meta?.stack as string[] | undefined) ?? []).join(" · ")}`} className="h-full" />
                </li>
              ))}
            </ul>
          </div>
        );
      }}
    </Signed>
  );
}
