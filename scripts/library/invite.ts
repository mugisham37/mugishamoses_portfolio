// npm run library:invite -- <email> [owner|guest] [kind,kind,...]
// shortcut: invites via CLI, no invite UI; add an admin page if you invite people often.
import "../db/env.ts";
import postgres from "postgres";

const [email, role = "guest", cols] = process.argv.slice(2);
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !["owner", "guest"].includes(role)) {
  console.error("usage: library:invite <email> [owner|guest] [tool,repo,...]");
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {} });
const collections = cols?.split(",").map((s) => s.trim()).filter(Boolean);
await sql`
  insert into users (email, role ${collections ? sql`, collections` : sql``})
  values (${email.toLowerCase()}, ${role} ${collections ? sql`, ${collections}` : sql``})
  on conflict (email) do update set role = excluded.role
    ${collections ? sql`, collections = excluded.collections` : sql``}`;
console.log(`invited ${email} as ${role}${collections ? ` (${collections.join(", ")})` : ""}`);
await sql.end();
