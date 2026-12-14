"use server";
import { execFile } from "node:child_process";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { PUBLIC_KINDS } from "@/content/library/groups";
import { requireOwner, verifySession, visibleKinds } from "@/lib/library/dal";
import { sql } from "@/lib/library/db";

// Mutations reject foreign origins on top of Next's own Server Action checks.
async function sameOrigin() {
  const h = await headers();
  const o = h.get("origin");
  if (o && new URL(o).host !== h.get("host")) throw new Error("Bad origin");
}

const id = (v: unknown) => {
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n <= 0) throw new Error("Bad id");
  return n;
};

async function upsert(itemId: number, set: Record<string, unknown>) {
  await sameOrigin();
  const u = await verifySession();
  // only items the user may see
  const [ok] =
    await sql`select 1 from items i where i.id = ${itemId} and i.missing_at is null
    and (${u.role === "owner"} or (not i.owner_only and i.kind::text = any(${visibleKinds(u) ?? []})))`;
  if (!ok) throw new Error("Not found");
  await sql`insert into user_item ${sql({ user_id: u.id, item_id: itemId, ...set, updated_at: new Date() } as never)}
    on conflict (user_id, item_id) do update set ${sql({ ...set, updated_at: new Date() } as never)}`;
}

export async function togglePin(itemId: number, pinned: boolean) {
  await upsert(id(itemId), { pinned: Boolean(pinned) });
}

export async function setRating(itemId: number, rating: number) {
  const r = Math.round(Number(rating));
  if (!(r >= 0 && r <= 3)) throw new Error("Bad rating");
  await upsert(id(itemId), { rating: r || null });
}

export async function setFlag(itemId: number, flag: string | null) {
  if (flag !== null && !["try", "using", "dropped"].includes(flag))
    throw new Error("Bad flag");
  await upsert(id(itemId), { flag });
}

export async function markUsed(itemId: number) {
  const n = id(itemId);
  await upsert(n, {}); // visibility check + row
  const u = await verifySession();
  await sql`update user_item set used_count = used_count + 1, last_used = current_date, updated_at = now()
    where user_id = ${u.id} and item_id = ${n}`;
}

export async function saveNote(itemId: number, note: string) {
  await upsert(id(itemId), { note: String(note).slice(0, 20_000) || null });
}

export async function setReadStatus(itemId: number, s: string | null) {
  if (s !== null && !["want", "reading", "read"].includes(s))
    throw new Error("Bad status");
  await upsert(id(itemId), { read_status: s });
}

export async function setWatched(itemId: number, watched: boolean) {
  await upsert(id(itemId), { watched: Boolean(watched) });
}

export async function setApplied(itemId: number, on: string | null) {
  await requireOwner();
  if (on !== null && !/^\d{4}-\d{2}-\d{2}$/.test(on))
    throw new Error("Bad date");
  await upsert(id(itemId), { applied_on: on });
}

// ---------- owner: remove / restore / delete (Tools/ markdown is never touched)

export async function removeItem(itemId: number, reason?: string) {
  await sameOrigin();
  await requireOwner();
  const n = id(itemId);
  await sql.begin(async (tx) => {
    const [it] = await tx<
      {
        source_path: string;
        title: string;
        kind: string;
        parent_id: number | null;
      }[]
    >`
      select source_path, title, kind, parent_id from items where id = ${n}`;
    if (!it) throw new Error("Not found");
    await tx`insert into item_removals (source_path, title, kind, reason)
      values (${it.source_path}, ${it.title}, ${it.kind}, ${reason?.slice(0, 300) || null})
      on conflict (source_path) do update set removed_at = now(), reason = excluded.reason`;
    // children (platforms of a learning list) go with their parent
    await tx`update items set missing_at = now() where id = ${n} or parent_id = ${n}`;
  });
  updateTag("library");
}

export async function restoreItem(sourcePath: string) {
  await sameOrigin();
  await requireOwner();
  const [r] = await sql<
    { n: number }[]
  >`with d as (delete from item_removals where source_path = ${sourcePath} returning 1)
    select count(*)::int n from d`;
  if (!r?.n) return { restored: false };
  const back =
    await sql`update items set missing_at = null where source_path = ${sourcePath} returning id`;
  if (back.length)
    await sql`update items set missing_at = null where parent_id = ${back[0].id}`;
  else await resync(); // row was deleted for good → the next sync recreates it
  updateTag("library");
  return { restored: true };
}

/** Drops the row (and the owner's notes on it). The removal record stays, so sync won't bring it back. */
export async function deleteForGood(sourcePath: string) {
  await sameOrigin();
  await requireOwner();
  const [r] =
    await sql`select 1 from item_removals where source_path = ${sourcePath}`;
  if (!r) throw new Error("Remove it first");
  await sql`delete from items where source_path = ${sourcePath}`;
  updateTag("library");
}

// shortcut: re-sync runs the CLI in-process on the server; move to a job queue if the library is deployed serverless.
function resync() {
  return new Promise<void>((res) =>
    execFile(
      process.execPath,
      ["--no-warnings", "scripts/library/sync.ts"],
      { env: process.env, timeout: 60_000 },
      (e) => {
        if (e) console.error("[library] resync failed", e.message);
        res();
      },
    ),
  );
}

export async function runSync() {
  await sameOrigin();
  await requireOwner();
  await resync();
  updateTag("library");
}

// ---------- inbox (owner)

export async function addToInbox(_: unknown, form: FormData) {
  await sameOrigin();
  await requireOwner();
  const input = String(form.get("input") ?? "")
    .trim()
    .slice(0, 2000);
  if (!input) return { error: "Paste a link or a name." };
  let domain: string | null = null;
  try {
    domain = new URL(input).hostname.replace(/^www\./, "");
  } catch {}
  await sql`insert into inbox (input, domain, source) values (${input}, ${domain}, ${String(form.get("source") ?? "") || null})`;
  return { ok: true as const };
}

export async function inboxDone(inboxId: number, done: boolean) {
  await sameOrigin();
  await requireOwner();
  await sql`update inbox set done_at = ${done ? new Date() : null} where id = ${id(inboxId)}`;
}

export async function inboxDelete(inboxId: number) {
  await sameOrigin();
  await requireOwner();
  await sql`delete from inbox where id = ${id(inboxId)}`;
}

export async function saveLibraryNote(key: string, body: string) {
  await sameOrigin();
  await requireOwner();
  if (!/^owner:[\w-]{1,40}$/.test(key)) throw new Error("Bad key");
  await sql`insert into library_notes (key, body) values (${key}, ${body.slice(0, 50_000)})
    on conflict (key) do update set body = excluded.body, updated_at = now()`;
}

// ---------- owner: item image (stored in Postgres, never hotlinked)

const MAGIC: [string, (b: Buffer) => boolean][] = [
  ["png", (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ["jpg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["webp", (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP"],
];

export async function uploadImage(itemId: number, form: FormData) {
  await sameOrigin();
  await requireOwner();
  const n = id(itemId);
  const f = form.get("file");
  if (!(f instanceof File) || f.size === 0) return { error: "Choose an image." };
  if (f.size > 2 * 1024 * 1024) return { error: "Max 2 MB." };
  const buf = Buffer.from(await f.arrayBuffer());
  // trust the bytes, not the filename or the browser's content-type
  if (!MAGIC.some(([, ok]) => ok(buf))) return { error: "PNG, JPG or WebP only." };
  const [it] = await sql<{ kind: string }[]>`select kind::text from items where id = ${n}`;
  if (!it) return { error: "Not found." };
  const portrait = it.kind === "book" || it.kind === "film";
  const { default: sharp } = await import("sharp");
  const img = sharp(buf, { failOn: "error" }).rotate();
  const [large, small] = await Promise.all([
    img.clone().resize(portrait ? 800 : 1200, portrait ? 1200 : 750, { fit: "cover", position: "top" }).webp({ quality: 80 }).toBuffer(),
    img.clone().resize(portrait ? 300 : 400, portrait ? 450 : 250, { fit: "cover", position: "top" }).webp({ quality: 72 }).toBuffer(),
  ]).catch(() => [null, null]);
  if (!large || !small) return { error: "That file couldn't be read as an image." };
  await sql`insert into images (item_id, source, large, small, fetched_at, failed) values (${n}, 'upload', ${large}, ${small}, now(), null)
    on conflict (item_id) do update set source = 'upload', large = excluded.large, small = excluded.small, fetched_at = now(), failed = null`;
  return { ok: true as const };
}

export async function retryImage(itemId: number) {
  await sameOrigin();
  await requireOwner();
  const n = id(itemId);
  await new Promise<void>((res) =>
    execFile(process.execPath, ["--no-warnings", "scripts/library/images.ts", "--id", String(n)], { env: process.env, timeout: 90_000 }, (e) => {
      if (e) console.error("[library] image retry failed", e.message);
      res();
    }),
  );
  const [r] = await sql<{ failed: string | null }[]>`select failed from images where item_id = ${n}`;
  return { ok: !r?.failed };
}

// ---------- visibility (owner): what /toolkit shows

export async function setVisibility(itemIds: number[], visibility: "private" | "public") {
  await sameOrigin();
  await requireOwner();
  if (visibility !== "private" && visibility !== "public") throw new Error("Bad visibility");
  if (!Array.isArray(itemIds) || itemIds.length > 1000) throw new Error("Bad ids");
  const ids = itemIds.map(id);
  // locked items and non-public kinds are refused by the query itself, so a forged id can't publish them
  const rows = await sql`update items set visibility = ${visibility}
    where id = any(${ids}) and locked is null and not owner_only and kind::text = any(${PUBLIC_KINDS}) returning id`;
  updateTag("library");
  updateTag("toolkit");
  return rows.length;
}

// ---------- combination engine (owner): keep or drop a candidate play

export async function setCandidate(key: string, status: "new" | "promoted" | "dismissed") {
  await sameOrigin();
  await requireOwner();
  if (!["new", "promoted", "dismissed"].includes(status) || typeof key !== "string" || key.length > 600) throw new Error("Bad candidate");
  await sql`update play_candidates set status = ${status} where key = ${key}`;
  updateTag("library");
}
