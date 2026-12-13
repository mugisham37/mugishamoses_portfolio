// Applies db/migrations/*.sql once each, in name order.
import "./env.ts";
import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {} });
try {
  await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set(
    (await sql<{ name: string }[]>`select name from schema_migrations`).map(
      (r) => r.name,
    ),
  );
  for (const name of readdirSync("db/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    if (done.has(name)) continue;
    await sql.begin(async (tx) => {
      await tx.unsafe(readFileSync(`db/migrations/${name}`, "utf8"));
      await tx`insert into schema_migrations (name) values (${name}) on conflict do nothing`;
    });
    console.log("applied", name);
  }
  console.log("migrations up to date");
} finally {
  await sql.end();
}
