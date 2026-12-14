import assert from "node:assert/strict";
import { test } from "node:test";
import { capOf, expand } from "../../src/content/library/artifacts.ts";
import { coverage, graph, paths, type Tool } from "./combine.ts";

const t = (id: number, slug: string, subcategory: string, text = ""): Tool => ({ id, slug, title: slug, kind: "tool", subcategory, text, score: 0 });

test("expand splits alternatives and drops unknown artifacts", () => {
  assert.deepEqual(expand(["a|idea>script", "idea>nope"]), [["idea", "script"]]);
});

test("hand-set edges replace the shelf and the card keywords", () => {
  const c = capOf({ slug: "vercel", kind: "tool", subcategory: "Backend infrastructure", text: "Use when you need payments" });
  assert.equal(c.basis, "set");
  assert.ok(c.edges.some(([a, b, s]) => a === "codebase" && b === "site" && s === "set"));
  assert.ok(!c.edges.some(([a, b]) => a === "idea" && b === "backend"));
  assert.ok(!c.edges.some(([, b]) => b === "revenue"));
  const k = capOf({ slug: "t-unknown", kind: "tool", subcategory: "Backend infrastructure", text: "Use when you need payments" });
  assert.ok(k.edges.some(([, b, s]) => b === "revenue" && s === "card"));
});

test("paths: shortest first, via enforced, every capable tool in the step, orphans reported", () => {
  const tools = [
    t(1, "t-llm", "LLMs playgrounds"), t(2, "t-tts", "Audio music voice"), t(3, "t-tts2", "Audio music voice"),
    t(4, "t-editor", "Video editing multimedia"), t(5, "t-lonely", "Legal business"),
  ];
  const g = graph(tools);
  const r = paths({ from: ["idea"], goal: "cut", via: ["voice"] }, g);
  assert.ok(r.total > 0);
  const best = r.top[0];
  assert.deepEqual([best.steps[0].from, ...best.steps.map((s) => s.to)], ["idea", "script", "voice", "cut"]);
  assert.deepEqual(best.steps[1].tools.sort(), ["t-tts", "t-tts2"]);
  assert.equal(best.combos, 2);
  const cov = coverage(tools, g, new Map([["x", r]]));
  assert.deepEqual(cov.c1_orphans.map((o) => o.slug), ["t-lonely"]);
});
