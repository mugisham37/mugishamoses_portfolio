import { currentUser } from "@/lib/library/dal";
import { search } from "@/lib/library/search";

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 120).trim();
  if (!q) return Response.json({ groups: [], didYouMean: null });
  const t = performance.now();
  const res = await search(user, q);
  const ms = Math.round(performance.now() - t);
  return Response.json({ ...res, ms }, { headers: { "server-timing": `db;dur=${ms}`, "cache-control": "private, no-store" } });
}
