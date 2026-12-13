import { test } from "node:test";
import assert from "node:assert/strict";
import { csv, parse } from "../../src/lib/library/pure.ts";

test("search prefixes: kind:, free:, oss:, #tag, synonyms, kind hints", () => {
  assert.deepEqual(parse("kind:prompt headshot"), { kinds: ["prompt"], pricing: [], tags: [], words: ["headshot"] });
  assert.deepEqual(parse("oss: #local bg remover").pricing, ["free_open_source"]);
  assert.deepEqual(parse("oss: #local bg remover").tags, ["local"]);
  assert.deepEqual(parse("oss: #local bg remover").words, ["background", "remover"]);
  assert.deepEqual(parse("whisper repo").kinds, ["repo"]); // trailing kind word = hint
  assert.deepEqual(parse("repo").words, ["repo"]); // alone it's a search word
});

test("csv quotes and defuses formula cells", () => {
  const row = { stage: "Make", title: '=HYPERLINK("x")', recall: 'a, "b"', pricing: "free", license: null, stars: "12", verified_on: null, url: "https://x.y", slug: "s" };
  const [head, line] = csv([row as never]).split("\n");
  assert.equal(head.split(",")[0], "stage");
  assert.ok(line.includes(`"'=HYPERLINK(""x"")"`), line);
  assert.ok(line.includes('"a, ""b"""'), line);
});
