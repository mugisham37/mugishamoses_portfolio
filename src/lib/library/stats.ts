import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";

/** Counts only — safe for the logged-out gate and the teaser. Owner-only kinds are excluded. */
export async function publicStats() {
  "use cache";
  cacheTag("library");
  cacheLife("hours");
  const rows = await sql<{ kind: string; n: number }[]>`
    select kind::text, count(*)::int n from items where missing_at is null and not owner_only group by 1`;
  const groups = await sql<{ grp: string; n: number }[]>`
    select grp, count(*)::int n from items where missing_at is null and not owner_only and grp is not null
      and kind::text = any(${["tool", "repo", "learning_list"]}) group by 1`;
  const k = Object.fromEntries(rows.map((r) => [r.kind, r.n])) as Record<string, number>;
  return {
    tools: (k.tool ?? 0) + (k.repo ?? 0) + (k.learning_list ?? 0),
    prompts: k.prompt ?? 0,
    guides: k.guide ?? 0,
    videos: k.video ?? 0,
    films: (k.film ?? 0) + (k.game ?? 0),
    groups: Object.fromEntries(groups.map((g) => [g.grp, g.n])) as Record<string, number>,
  };
}
