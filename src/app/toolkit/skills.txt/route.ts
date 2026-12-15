import { publicSkillIndex } from "@/lib/library/skills";

/** Plain-text index of public skills for agents to discover: name — one line — raw URL. */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const rows = await publicSkillIndex().catch(() => []);
  const body = rows.map((r) => `${r.title} — ${(r.recall ?? "").replace(/\s+/g, " ").slice(0, 160)}\n${origin}/toolkit/${r.slug}/raw`).join("\n\n");
  return new Response(`# Public agent skills (${rows.length})\n\n${body}\n`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
}
