import "server-only";
import { CARD, scope, type Card } from "./queries";
import { verifySession } from "./dal";
import { sql } from "./db";

export type Linked = Card & { relation: string; stage: string | null; visibility: string };
const json = <T>(v: unknown) => JSON.parse(JSON.stringify(v)) as T;

/** What a play/campaign/reel points at: tools by stage, evidence reels, plays in a campaign. */
export async function linksFrom(id: number) {
  const u = await verifySession();
  return json<Linked[]>(await sql`
    select ${CARD}, l.relation, l.stage, i.visibility from links l join items i on i.id = l.to_id
    where l.from_id = ${id} and ${scope(u)} order by l.stage nulls last, l.relation desc, i.title`);
}

/** Plays and campaigns that use this item, and reels that introduced it. */
export async function linksTo(id: number) {
  const u = await verifySession();
  return json<Linked[]>(await sql`
    select ${CARD}, l.relation, l.stage, i.visibility from links l join items i on i.id = l.from_id
    where l.to_id = ${id} and i.kind::text = any(${["play", "campaign", "reel"]}) and ${scope(u)}
    order by i.kind, i.title`);
}

export async function playsForTask(task: string) {
  const u = await verifySession();
  return json<Card[]>(await sql`select ${CARD} from items i where i.kind = 'play' and i.meta->>'task' = ${task} and ${scope(u)} order by i.position`);
}

export type Candidate = { key: string; template: string; title: string; chain: { role: string; slug: string; title: string }[]; score: number; status: string };

export async function discover() {
  const [cands, gaps, unplayed] = await Promise.all([
    sql<Candidate[]>`select key, template, title, chain, score, status from play_candidates where status <> 'dismissed' order by status desc, score desc, key`,
    sql<{ gaps: string[] | null; missing: string[] | null }[]>`
      select (select report->'play_gaps' from sync_runs order by id desc limit 1) as gaps,
        (select array_agg(distinct m) from items p, jsonb_array_elements_text(p.meta->'missing') m where p.kind = 'play' and p.missing_at is null) as missing`,
    sql<{ subcategory: string | null; n: number; sample: string[] }[]>`
      select i.subcategory, count(*)::int n, (array_agg(i.title order by i.title))[1:6] sample
      from items i where i.kind::text = any(${["tool", "repo"]}) and i.missing_at is null
        and not exists (select 1 from links l join items p on p.id = l.from_id where l.to_id = i.id and p.kind = 'play')
      group by 1 order by 2 desc`,
  ]);
  return json<{ cands: Candidate[]; gaps: string[]; missing: string[]; unplayed: typeof unplayed }>({
    cands, gaps: gaps[0]?.gaps ?? [], missing: gaps[0]?.missing ?? [], unplayed,
  });
}
