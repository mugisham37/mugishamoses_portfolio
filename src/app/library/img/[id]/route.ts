import { currentUser, visibleKinds } from "@/lib/library/dal";
import { sql } from "@/lib/library/db";

// Private image bytes: session-checked, never cached by shared caches.
export async function GET(req: Request, ctx: RouteContext<"/library/img/[id]">) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id)) return new Response(null, { status: 404 });
  const small = new URL(req.url).searchParams.get("s") === "1";
  const kinds = visibleKinds(user);
  const [row] = await sql<{ b: Buffer | null }[]>`
    select ${small ? sql`im.small` : sql`im.large`} as b from images im join items i on i.id = im.item_id
    where im.item_id = ${id} and im.failed is null
      and ${kinds ? sql`i.kind::text = any(${kinds}) and not i.owner_only` : sql`true`}`;
  if (!row?.b) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.b), {
    headers: { "content-type": "image/webp", "cache-control": "private, max-age=86400, immutable" },
  });
}
