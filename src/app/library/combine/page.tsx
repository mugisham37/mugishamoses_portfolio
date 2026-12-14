import type { Metadata } from "next";
import { CollectionHead } from "@/components/library/molecules/CollectionHead";
import { Builder } from "@/components/library/organisms/Builder";
import { CombineTabs } from "@/components/library/organisms/CombineViews";
import { Signed } from "@/components/library/organisms/Signed";
import { builderData } from "@/lib/library/combos";

export const metadata: Metadata = { title: "What can I make?" };

/** The reverse question: pick tools, see every outcome they reach together and what's missing. */
export default function CombinePage() {
  return (
    <Signed>
      {async (u) => {
        const d = await builderData();
        return (
          <div className="pb-24">
            <CollectionHead eyebrow="Pick tools, see what they make together" title="What can I make?" n={d.tools.length}>
              <CombineTabs active="combine" owner={u.role === "owner"} />
            </CollectionHead>
            <Builder tools={d.tools} paths={d.paths} outcomes={d.outcomes} />
          </div>
        );
      }}
    </Signed>
  );
}
