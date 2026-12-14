// npm run library:images [-- --shots] [--retry] — fetches one image per item into Postgres (bytea).
// Order: og:image → GitHub preview → YouTube thumb → Open Library cover → (--shots) Playwright screenshot.
// Fresh rows (<180 days, not failed) are skipped. Nothing is hotlinked at runtime.
import "../db/env.ts";
import postgres from "postgres";
import sharp from "sharp";

const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {}, max: 6 });
const SHOTS = process.argv.includes("--shots");
const RETRY = process.argv.includes("--retry");
const ONLY = Number(process.argv[process.argv.indexOf("--id") + 1]) || 0; // --id N: just this item (owner "Retry fetch")
const RESHOOT = process.argv.includes("--reshoot"); // redo screenshots with the junk-page guard
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

type Row = {
  id: number;
  kind: string;
  title: string;
  url: string | null;
  github: { full_name?: string; url?: string } | null;
  meta: Record<string, unknown>;
};

async function get(url: string, ms = 5000): Promise<Response | null> {
  try {
    const r = await fetch(url, {
      headers: { "user-agent": UA },
      signal: AbortSignal.timeout(ms),
      redirect: "follow",
    });
    return r.ok ? r : null;
  } catch {
    return null;
  }
}

async function bytes(url: string): Promise<Buffer | null> {
  const r = await get(url, 8000);
  if (!r || !/^image\//.test(r.headers.get("content-type") ?? "image/"))
    return null;
  const b = Buffer.from(await r.arrayBuffer());
  return b.length > 2000 && b.length < 15_000_000 ? b : null; // tiny = tracking pixel / placeholder
}

async function og(url: string): Promise<Buffer | null> {
  const r = await get(url);
  if (!r || !(r.headers.get("content-type") ?? "").includes("html"))
    return null;
  const html = (await r.text()).slice(0, 300_000);
  const m =
    html.match(
      /<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*content=["']([^"']+)/i,
    ) ??
    html.match(
      /<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["']/i,
    );
  if (!m) return null;
  try {
    return await bytes(new URL(m[1].replace(/&amp;/g, "&"), r.url).href);
  } catch {
    return null;
  }
}

const ghRepo = (i: Row) =>
  i.github?.full_name?.match(/^[\w.-]+\/[\w.-]+$/)?.[0] ??
  [i.github?.url, i.url]
    .map((u) => u?.match(/github\.com\/([\w.-]+\/[\w.-]+)/)?.[1])
    .find(Boolean);

async function sources(
  i: Row,
): Promise<[string, () => Promise<Buffer | null>][]> {
  const s: [string, () => Promise<Buffer | null>][] = [];
  // kits/components: their gallery page is the only picture (needs the template's dev server running)
  if (i.kind === "kit" || i.kind === "component")
    return i.url ? [["screenshot", () => Promise.race([shot(i.url!), new Promise<null>((r) => setTimeout(() => r(null), 40_000))])]] : [];
  const yt =
    (i.meta?.youtube as string | null) ??
    i.url?.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];
  if (yt)
    s.push([
      "youtube",
      () =>
        bytes(`https://i.ytimg.com/vi/${yt}/maxresdefault.jpg`).then(
          (b) => b ?? bytes(`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`),
        ),
    ]);
  if (i.kind === "book")
    s.push([
      "cover",
      async () => {
        const r = await get(
          `https://openlibrary.org/search.json?limit=1&fields=cover_i&title=${encodeURIComponent(i.title)}`,
        );
        const id =
          r &&
          ((await r.json()) as { docs?: { cover_i?: number }[] }).docs?.[0]
            ?.cover_i;
        return id
          ? bytes(`https://covers.openlibrary.org/b/id/${id}-L.jpg`)
          : null;
      },
    ]);
  if (i.url && !/github\.com/.test(i.url)) s.push(["og", () => og(i.url!)]);
  const gh = ghRepo(i);
  if (gh)
    s.push([
      "github",
      () => bytes(`https://opengraph.githubassets.com/1/${gh}`),
    ]);
  if (SHOTS && i.url)
    s.push(["screenshot", () => Promise.race([shot(i.url!), new Promise<null>((r) => setTimeout(() => r(null), 40_000))])]);
  return s;
}

const JUNK = /page not found|\b404\b|access denied|you have been blocked|attention required|just a moment|verify you are human|captcha|forbidden|domain (is )?for sale|this site can.t be reached|account suspended/i;

let browser: import("playwright").Browser | null = null;
async function shot(url: string): Promise<Buffer | null> {
  const { chromium } = await import("playwright");
  browser ??= await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  try {
    const res = await page.goto(url, { timeout: 20000, waitUntil: "load" });
    if (!res || res.status() >= 400) return null;
    await page.waitForTimeout(1500);
    // error / bot-wall / parked pages make worse covers than the generated one
    const text = `${await page.title()} ${(await page.locator("body").innerText().catch(() => "")).slice(0, 600)}`;
    if (JUNK.test(text)) return null;
    return await page.screenshot({ type: "png" });
  } catch {
    return null;
  } finally {
    await page.close();
  }
}

async function one(i: Row) {
  const portrait = i.kind === "book" || i.kind === "film"; // covers / posters
  for (const [source, run] of await sources(i)) {
    const raw = await run();
    if (!raw) continue;
    try {
      const img = sharp(raw, { failOn: "none" }).rotate();
      const large = await img
        .clone()
        .resize(...(portrait ? [800, 1200] : [1200, 750]) as [number, number], { fit: "cover", position: "top" })
        .webp({ quality: 78 })
        .toBuffer();
      const small = await img
        .clone()
        .resize(...(portrait ? [300, 450] : [400, 250]) as [number, number], { fit: "cover", position: "top" })
        .webp({ quality: 70 })
        .toBuffer();
      await sql`insert into images (item_id, source, large, small, fetched_at, failed)
        values (${i.id}, ${source}, ${large}, ${small}, now(), null)
        on conflict (item_id) do update set source = excluded.source, large = excluded.large,
          small = excluded.small, fetched_at = now(), failed = null`;
      return source;
    } catch {
      /* undecodable (svg/ico) → next source */
    }
  }
  await sql`insert into images (item_id, source, fetched_at, failed) values (${i.id}, 'none', now(), 'no source worked')
    on conflict (item_id) do update set fetched_at = now(), failed = excluded.failed
    where images.source <> 'upload'`;
  return "none";
}

const rows = await sql<Row[]>`
  select i.id, i.kind::text, i.title, i.url, i.github, i.meta from items i
  left join images im on im.item_id = i.id
  where i.missing_at is null and i.kind not in ('job')
    and (${ONLY} = 0 or i.id = ${ONLY})
    and (${ONLY} > 0 or im.item_id is null
      or (${RETRY} and im.failed is not null)
      or (${RESHOOT} and im.source = 'screenshot')
      or (${process.argv.includes("--covers")} and i.kind::text = any(${["book", "film"]}))
      or (im.source <> 'upload' and im.fetched_at < now() - interval '180 days'))
  order by i.id`;

const tally: Record<string, number> = {};
let next = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (next < rows.length) {
      const i = rows[next++];
      const s = await one(i);
      tally[s] = (tally[s] ?? 0) + 1;
      if ((next & 31) === 0) process.stdout.write(`\r${next}/${rows.length}`);
    }
  }),
);
await (browser as import("playwright").Browser | null)?.close();
console.log(`\nimages: ${rows.length} tried →`, tally);
await sql.end();
