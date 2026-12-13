import "server-only";
import { sql } from "./db";
import { CARD, scope, type Card } from "./queries";
import type { SessionUser } from "./session";

export type TaskRow = Card & { stage: string; url: string | null; license: string | null; family: string | null; pinned: boolean | null };

export const TASK_FILTERS = [
  ["free", "Free only"],
  ["oss", "Open source"],
  ["local", "Local / self-hosted"],
  ["nosignup", "No signup"],
  ["fresh", "Hide stale"],
] as const;

export async function taskData(u: SessionUser, slug: string, on: Set<string>) {
  const [task] = await sql<{ slug: string; title: string; accent: string; stages: string[]; blurb: string | null; position: number }[]>`
    select slug, title, accent, stages, blurb, position from tasks where slug = ${slug}`;
  if (!task) return null;
  const rows = await sql<TaskRow[]>`
    select ${CARD}, ti.stage, i.url, i.github->>'license' license, i.family, ui.pinned
    from task_items ti join items i on i.id = ti.item_id
    left join user_item ui on ui.item_id = i.id and ui.user_id = ${u.id}
    where ti.task = ${slug} and ${scope(u)}
      ${on.has("free") ? sql`and i.pricing = any(${["free", "free_open_source", "freemium"]})` : sql``}
      ${on.has("oss") ? sql`and i.pricing = 'free_open_source'` : sql``}
      ${on.has("local") ? sql`and (i.kind = 'repo' or i.tags && ${["local", "self-hosted", "offline", "open-model"]})` : sql``}
      ${on.has("nosignup") ? sql`and (i.tags && ${["no-signup", "no-login"]} or i.pricing = 'free_open_source')` : sql``}
      ${on.has("fresh") ? sql`and i.verified_on > now() - interval '365 days'` : sql``}
    order by coalesce(ui.pinned, false) desc, coalesce(ui.rating, 0) desc, ti.rank, i.title`;
  const [{ total }] = await sql<{ total: number }[]>`select count(*)::int total from task_items ti join items i on i.id = ti.item_id where ti.task = ${slug} and ${scope(u)}`;
  return JSON.parse(JSON.stringify({ task, rows, total })) as { task: typeof task; rows: TaskRow[]; total: number };
}

export { csv } from "./pure";
