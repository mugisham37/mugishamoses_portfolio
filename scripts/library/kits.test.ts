import { test } from "node:test";
import assert from "node:assert/strict";
import { layerOf, lockReason, parseDemo, seedName } from "./kits.ts";

const SRC = `
const S = "components/blocks/shared";
const BASE = ["lib/utils.ts", \`\${S}/x.tsx\`];
export const demos = [
  { slug: "a", name: "A", category: "Blocks", description: "Says \\"hi\\".", files: [\`\${S}/a.tsx\`, ...BASE], demos: [{ render: () => "z.tsx" }] },
  { slug: "b", name: "B", category: "Marketing",
    description:
      'multi line',
    files: BASE,
    demos: [] },
];`;

test("parseDemo resolves consts, template paths, spreads and bare array refs", () => {
  const [a, b] = parseDemo(SRC);
  assert.equal(a.description, 'Says "hi".');
  assert.deepEqual(a.seeds, ["components/blocks/shared/a.tsx", "lib/utils.ts", "components/blocks/shared/x.tsx"]);
  assert.equal(b.description, "multi line");
  assert.deepEqual(b.seeds, ["lib/utils.ts", "components/blocks/shared/x.tsx"]);
});

test("layers, seed names and lock rules", () => {
  assert.equal(layerOf(["components/ui/button.tsx"]), "Primitives");
  assert.equal(seedName("components/composed/table/index.ts"), "table");
  const k = { lockPaths: ["components/marketing/"], lockCategories: ["Pages"] };
  assert.match(lockReason({ category: "Pages" }, [], k)!, /Pages/);
  assert.match(lockReason({ category: "Blocks" }, ["components/marketing/x.tsx"], k)!, /marketing/);
  assert.equal(lockReason({ category: "Blocks" }, ["components/ui/x.tsx"], k), null);
});
