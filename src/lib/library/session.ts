import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";

export const COOKIE = "lib_session";
const DAY = 86_400_000;
const TTL = 30 * DAY;

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const token = () => randomBytes(32).toString("base64url");

export async function createSession(userId: number) {
  const t = token();
  const expires = new Date(Date.now() + TTL);
  await sql`insert into sessions (token_hash, user_id, expires_at) values (${sha256(t)}, ${userId}, ${expires})`;
  await sql`update users set last_seen = now() where id = ${userId}`;
  (await cookies()).set(COOKIE, t, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/library",
    expires,
  });
}

export type SessionUser = {
  id: number;
  email: string;
  name: string | null;
  role: "owner" | "guest";
  collections: string[];
};

/** Reads the cookie, checks the row, slides expiry in the last 7 days. */
export async function readSession(): Promise<SessionUser | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t || t.length > 64) return null;
  const h = sha256(t);
  const [row] = await sql<(SessionUser & { expires_at: Date })[]>`
    select u.id::int, u.email, u.name, u.role, u.collections, s.expires_at
    from sessions s join users u on u.id = s.user_id
    where s.token_hash = ${h} and s.expires_at > now()`;
  if (!row) return null;
  if (row.expires_at.getTime() - Date.now() < 7 * DAY)
    await sql`update sessions set expires_at = ${new Date(Date.now() + TTL)} where token_hash = ${h}`;
  const { expires_at: _, ...user } = row;
  return user;
}

export async function deleteSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await sql`delete from sessions where token_hash = ${sha256(t)}`;
  jar.delete({ name: COOKIE, path: "/library" });
}
