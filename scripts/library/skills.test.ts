import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { flatPrompt, skillMd, tar, type SkillSource } from "../../src/lib/library/skillpack.ts";
import { coupling, frontMatter, unlinkMissing, independence } from "./skills.ts";

const s: SkillSource = { name: "demo", description: "Use when testing.", core: "# Demo\n\nDo it.", adapters: "### Claude Code\n/demo", files: [{ path: "references/a.md", body: "Ref A" }], credit: { author: "x", licence: "MIT", repo: null } };

test("front-matter: block scalars, nested keys, quotes", () => {
  const { data, body } = frontMatter('---\nname: a\ndescription: >\n  one\n  two\nmetadata:\n  version: 1.1.0\nrisk: "safe"\n---\n# Body');
  assert.equal(data.description, "one two");
  assert.equal(data["metadata.version"], "1.1.0");
  assert.equal(data.risk, "safe");
  assert.equal(body, "# Body");
});

test("coupling flags MCP, Composio, named tools and required skills", () => {
  const c = coupling("Connect the MCP server. Use Composio. Call generate_image. Then use the @seo-audit skill.", new Set(["seo-audit", "me"]), "me", false);
  for (const x of ["mcp", "composio", "tool:generate_image", "needs-skill:seo-audit"]) assert.ok(c.includes(x as never), x);
});

test("SKILL.md keeps name, description, credit and adapters; flat prompt inlines references", () => {
  const md = skillMd(s);
  assert.match(md, /^---\nname: demo\ndescription: "Use when testing."/);
  assert.match(md, /licence: MIT/);
  assert.match(md, /## Adapters\n\n### Claude Code/);
  assert.match(flatPrompt(s), /Reference: references\/a.md\n\nRef A/);
});

test("tar extracts with the system tar", () => {
  const dir = mkdtempSync(join(tmpdir(), "skilltar-"));
  writeFileSync(join(dir, "x.tar"), tar("demo", [{ path: "SKILL.md", body: skillMd(s) }, { path: "references/" + "deep/".repeat(25) + "a.md", body: "Ref A" }]));
  execFileSync("tar", ["-xf", join(dir, "x.tar"), "-C", dir]);
  assert.match(readFileSync(join(dir, "demo/SKILL.md"), "utf8"), /name: demo/);
  assert.equal(readFileSync(join(dir, "demo/references/" + "deep/".repeat(25) + "a.md"), "utf8"), "Ref A");
});

test("dead local links become text; example keys are not secrets", () => {
  const files = [{ path: "references/a.md", body: "x", bytes: 1 }];
  assert.equal(unlinkMissing("[A](references/a.md) [R](../../tools/REGISTRY.md) [W](https://x.io/a.md)", files), "[A](references/a.md) R [W](https://x.io/a.md)");
  const ok = independence({ coupled: false, adapted: false, requires: [], core: "AKIAIOSFODNN7EXAMPLE\n-----BEGIN PRIVATE KEY-----\n...", files, origin: true });
  assert.equal(ok.ok, true);
  assert.equal(independence({ coupled: true, adapted: false, requires: [], core: "", files, origin: true }).I1, false);
});
