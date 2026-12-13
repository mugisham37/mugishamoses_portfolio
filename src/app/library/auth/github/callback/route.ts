import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "@/lib/library/db";
import { createSession } from "@/lib/library/session";

const gh = (path: string, t: string) =>
  fetch(`https://api.github.com${path}`, {
    headers: { authorization: `Bearer ${t}`, accept: "application/vnd.github+json", "user-agent": "library" },
    signal: AbortSignal.timeout(8000),
  }).then((r) => (r.ok ? r.json() : null));

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const jar = await cookies();
  const want = jar.get("lib_oauth_state")?.value ?? "";
  jar.delete({ name: "lib_oauth_state", path: "/library/auth" });
  const got = q.get("state") ?? "";
  if (!want || want.length !== got.length || !timingSafeEqual(Buffer.from(want), Buffer.from(got)))
    redirect("/library/sign-in?error=state");

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code: q.get("code"),
    }),
    signal: AbortSignal.timeout(8000),
  }).then((r) => r.json() as Promise<{ access_token?: string }>).catch(() => ({}) as { access_token?: string });
  const t = res.access_token;
  if (!t) redirect("/library/sign-in?error=github");

  const [me, emails] = await Promise.all([
    gh("/user", t) as Promise<{ id: number; name: string | null; login: string } | null>,
    gh("/user/emails", t) as Promise<{ email: string; verified: boolean }[] | null>,
  ]);
  if (!me) redirect("/library/sign-in?error=github");
  const verified = (emails ?? []).filter((e) => e.verified).map((e) => e.email.toLowerCase());

  // Match by linked GitHub id first, then by any verified email on the account.
  const [user] = await sql<{ id: number }[]>`
    select id::int from users
    where github_id = ${me.id} or (github_id is null and lower(email) = any(${verified}))
    order by (github_id = ${me.id}) desc nulls last limit 1`;
  if (!user) redirect("/library/denied");
  await sql`update users set github_id = ${me.id}, name = coalesce(name, ${me.name ?? me.login}) where id = ${user.id}`;
  await createSession(user.id);
  redirect("/library");
}
