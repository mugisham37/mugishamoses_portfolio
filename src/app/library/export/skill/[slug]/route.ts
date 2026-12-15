import { currentUser } from "@/lib/library/dal";
import { flatPrompt, folderFiles, skillMd, tar } from "@/lib/library/skillpack";
import { skillFor } from "@/lib/library/skills";

/** ?format=tar (folder for any agent, default) · md (SKILL.md only) · flat (one prompt for chat apps). */
export async function GET(req: Request, ctx: RouteContext<"/library/export/skill/[slug]">) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const s = await skillFor(user, (await ctx.params).slug);
  if (!s) return new Response(null, { status: 404 });
  const format = new URL(req.url).searchParams.get("format") ?? "tar";
  const name = s.name.replace(/[^\w.-]/g, "-");
  const headers = { "cache-control": "private, no-store" };
  if (format === "md" || format === "flat")
    return new Response(format === "md" ? skillMd(s) : flatPrompt(s), {
      headers: { ...headers, "content-type": "text/markdown; charset=utf-8", "content-disposition": `attachment; filename="${name}${format === "flat" ? ".prompt" : ""}.md"` },
    });
  return new Response(tar(name, folderFiles(s)) as BodyInit, {
    headers: { ...headers, "content-type": "application/x-tar", "content-disposition": `attachment; filename="${name}.tar"` },
  });
}
