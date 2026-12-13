import "server-only";
import postgres from "postgres";

// One pool per server process (dev HMR re-evaluates modules, so keep it on globalThis).
const g = globalThis as { libSql?: postgres.Sql };
export const sql =
  g.libSql ??
  (g.libSql = postgres(process.env.DATABASE_URL!, {
    max: 8,
    idle_timeout: 30,
    onnotice: () => {},
  }));
