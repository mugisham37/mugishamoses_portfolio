import { test } from "node:test";
import assert from "node:assert/strict";
import { deindent, parseWhen, slugify, splitFrontmatter, splitSections } from "./parse/md.ts";
import { readAll } from "./sources.ts";

test("frontmatter: scalars, quoted, lists", () => {
  const { data, body } = splitFrontmatter('---\ntitle: "A: b"\ntags: [x, "y"]\n---\nhi');
  assert.equal(data.title, "A: b");
  assert.deepEqual(data.tags, ["x", "y"]);
  assert.equal(body, "hi");
});

test("sections ignore ## inside fences", () => {
  const { sections } = splitSections("pre\n## One\na\n```\n## not\n```\n## Two\nb");
  assert.deepEqual(sections.map((s) => s.heading), ["One", "Two"]);
});

test("deindent only when most lines are indented", () => {
  assert.equal(deindent("    a\n    b"), "a\nb");
  assert.equal(deindent("a\nb\n    c"), "a\nb\n    c");
});

test("when/avoid bullets", () => {
  const r = parseWhen("- **Need X** → use it\n- Avoid when offline");
  assert.deepEqual(r.when, [{ situation: "Need X", action: "use it" }]);
  assert.deepEqual(r.avoid, ["offline"]);
});

test("slugify", () => assert.equal(slugify("Café & Co!"), "cafe-and-co"));

test("real Tools folder: every item has a slug base and recall", { skip: !process.env.TOOLS_DIR && "TOOLS_DIR unset" }, () => {
  const { items } = readAll(process.env.TOOLS_DIR!);
  assert.ok(items.length > 900);
  // films may lack a blurb (watchlist rows); the UI falls back to genres
  for (const i of items) assert.ok(i.slugBase && (i.recall || i.kind === "film"), i.sourcePath);
});
