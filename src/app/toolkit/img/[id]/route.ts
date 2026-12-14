import { sql } from "@/lib/library/db";
import { PUBLIC_KINDS } from "@/content/library/groups";

// Public image bytes: only for items switched public (and never locked).
export async function GET(req: Request, ctx: RouteContext<"/toolkit/img/[id]">) {
  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id)) return new Response(null, { status: 404 });
  const small = new URL(req.url).searchParams.get("s") === "1";
  const [row] = await sql<{ b: Buffer | null }[]>`
    select ${small ? sql`im.small` : sql`im.large`} as b from images im join items i on i.id = im.item_id
    where im.item_id = ${id} and im.failed is null and i.visibility = 'public' and i.locked is null
      and i.missing_at is null and not i.owner_only and i.kind::text = any(${PUBLIC_KINDS})`;
  if (!row?.b) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.b), {
    headers: { "content-type": "image/webp", "cache-control": "public, max-age=3600" },
  });
}
