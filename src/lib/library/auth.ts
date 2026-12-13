import "server-only";
import { sql } from "./db";
import { createSession, sha256, token } from "./session";

const MIN = 60_000;

export const findInvited = async (email: string) =>
  (await sql<{ id: number }[]>`select id::int from users where lower(email) = lower(${email})`)[0] ?? null;

/** Always resolves the same way for invited and uninvited emails (no invite discovery). */
export async function sendMagicLink(email: string, origin: string) {
  const user = await findInvited(email);
  if (!user) return;
  const [{ n }] = await sql<{ n: number }[]>`
    select count(*)::int n from magic_links where lower(email) = lower(${email}) and created_at > now() - interval '1 hour'`;
  if (n >= 5) return;
  const t = token();
  await sql`insert into magic_links (token_hash, email, expires_at) values (${sha256(t)}, ${email}, ${new Date(Date.now() + 15 * MIN)})`;
  const link = `${origin}/library/auth/verify?token=${t}`;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`\n[library] magic link for ${email}: ${link}\n`);
    return;
  }
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.LIBRARY_MAIL_FROM ?? "Library <onboarding@resend.dev>",
      to: email,
      subject: "Your link to the Library",
      text: `Open the Library (valid 15 minutes, works once):\n\n${link}\n\nIf you didn't ask for this, ignore it.`,
    }),
    signal: AbortSignal.timeout(8000),
  }).catch((e) => console.error("[library] resend failed", e));
}

/** Uses a magic-link token once. Returns true if a session was created. */
export async function redeemMagicLink(t: string) {
  if (!t || t.length > 64) return false;
  const [row] = await sql<{ email: string }[]>`
    update magic_links set used_at = now()
    where token_hash = ${sha256(t)} and used_at is null and expires_at > now()
    returning email`;
  const user = row && (await findInvited(row.email));
  if (!user) return false;
  await createSession(user.id);
  return true;
}
