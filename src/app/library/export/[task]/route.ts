import { currentUser } from "@/lib/library/dal";
import { csv, taskData } from "@/lib/library/tasks";

export async function GET(req: Request, ctx: RouteContext<"/library/export/[task]">) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const slug = (await ctx.params).task;
  const f = new Set((new URL(req.url).searchParams.get("f") ?? "").split(",").filter(Boolean));
  const d = await taskData(user, slug, f);
  if (!d) return new Response(null, { status: 404 });
  return new Response(csv(d.rows), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${slug.replace(/[^\w-]/g, "")}.csv"`,
      "cache-control": "private, no-store",
    },
  });
}
