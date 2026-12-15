import { skillMd } from "@/lib/library/skillpack";
import { publicSkill } from "@/lib/library/skills";

/** A public skill's SKILL.md, fetchable by any agent: `curl -sL …/raw > SKILL.md`. Credit travels in its front-matter. */
export async function GET(_: Request, ctx: RouteContext<"/toolkit/[slug]/raw">) {
  const s = await publicSkill((await ctx.params).slug).catch(() => null);
  if (!s) return new Response("Not found\n", { status: 404 });
  return new Response(skillMd(s), { headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=300" } });
}
