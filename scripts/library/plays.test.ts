import { test } from "node:test";
import assert from "node:assert/strict";
import { PLAYS, CAMPAIGNS } from "../../src/content/library/plays.ts";
import { candidates, playItems, playLinks, type Tool } from "./plays.ts";
import { parseReel } from "./reels.ts";

test("plays: unique slugs, campaigns point at real plays, every play has stages", () => {
  const slugs = new Set(PLAYS.map((p) => p.slug));
  assert.equal(slugs.size, PLAYS.length);
  for (const c of CAMPAIGNS) for (const p of c.plays) assert.ok(slugs.has(p), `${c.slug} → ${p}`);
  for (const p of PLAYS) assert.ok(p.stages.length > 0, p.slug);
  assert.equal(playItems().length, PLAYS.length + CAMPAIGNS.length);
  assert.ok(playLinks().some((l) => l.relation === "evidence" && l.to.startsWith("reels/")));
});

test("engine: fills each role once with distinct tools, skips chains already written", () => {
  const t = (slug: string, subcategory: string, extra: Partial<Tool> = {}): Tool => ({ slug, title: slug, kind: "tool", subcategory, pricing: null, reelProven: false, using: false, ...extra });
  const tools = [
    t("a", "Blender addons"), t("m", "3D CAD modeling", { using: true }), t("r", "3D webGL engines"), t("v", "Video generation"),
  ];
  const c = candidates(tools, new Set());
  const scene = c.filter((x) => x.template === "3d-scene");
  assert.ok(scene.length > 0);
  for (const x of scene) assert.equal(new Set(x.chain.map((s) => s.slug)).size, x.chain.length);
  assert.ok(!c.some((x) => x.chain.some((s) => s.slug === "v") && x.template === "3d-scene"), "video tool must not fill a 3D chain");
  const written = new Set(scene.map((x) => x.chain.map((s) => s.slug).sort().join("+")));
  assert.equal(candidates(tools, written).filter((x) => x.template === "3d-scene").length, 0);
});

test("reels: reel and pasted formats", () => {
  const r = parseReel("X", "# Transcription\n\n- Source: https://instagram.com/p/X/\n- Caption: Video by someone\n\n## Text\n\nHello there.\n\n## Timestamped\n\n- [0] Hello");
  assert.deepEqual([r.url, r.creator, r.text], ["https://instagram.com/p/X/", "someone", "Hello there."]);
  const p = parseReel("pasted-a", "Body text here.\n## Analysis\n- point");
  assert.equal(p.text, "Body text here.");
  assert.equal(p.analysis, "- point");
});
