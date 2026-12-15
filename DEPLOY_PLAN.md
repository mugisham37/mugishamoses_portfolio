# Deploy: portfolio + Library on Railway

> Status (2026-12-15): **live** at https://web-production-43a8c2ea.up.railway.app — project `mugishamoses_portfolio` (f9cbc8e1-…), services `web` (GitHub main, auto-deploy, pre-deploy `npm run db:migrate`) + `Postgres` (PG 18, data restored: 2,584 items, 885 images, 1,999 skill files). TCP proxy `crossover.proxy.rlwy.net:32283` kept for syncing from the laptop. Still to set by you: RESEND_API_KEY, LIBRARY_MAIL_FROM, LIBRARY_OWNER_EMAIL, CONTACT_TO/FROM, GITHUB_CLIENT_ID/SECRET (new OAuth app), LIBRARY_PUBLIC_TEASER.

## 0. What was checked

| Fact | Finding |
|---|---|
| Railway login (MCP) | MUGISHA MOSES; workspace "MUGISHA MOSES's Projects" (`d0ba6a92-…`), 1 project: `hebuza` (unrelated, left alone) |
| GitHub | `gh` logged in as `mugisham37`; repo `mugisham37/mugishamoses_portfolio`, **public**, branch `main`, all work pushed (`def1c90`) |
| App | Next.js 16.4.6, `npm run build` / `npm run start`, no Dockerfile: Railway's builder (Railpack) detects it |
| Build needs the DB? | **No.** Built with an unreachable `DATABASE_URL`: 61 pages generated. So the private DB address works (build containers can't reach the private network) |
| Database | local Postgres 16 (docker, port 5435), 95 MB: 2,584 items, 1 user, images (stored as bytes), skill files, combinations |
| Files on disk at runtime | only `public/` (472 KB, in the repo). Nothing reads `~/Desktop/...` at runtime |
| Sync | `library:sync` reads local folders (Tools, Skills, Instagram, Template) → **runs from this laptop against Railway's DB**, never on Railway |

## 1. Target shape

```
Railway project "mugishamoses-portfolio"  (env: production)
├── Postgres         (Railway template, PG 16, volume-backed)
└── web              (GitHub: mugisham37/mugishamoses_portfolio @ main, auto-deploy on push)
       DATABASE_URL = ${{Postgres.DATABASE_URL}}   (private network)
       domain: *.up.railway.app, later your own
```

One web service, one database. No Redis, no worker, no bucket: nothing in the code needs them.

## 2. Environment variables (web service)

| Var | Value | Needed for |
|---|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | everything in `/library`, `/toolkit` |
| `NEXT_PUBLIC_SITE_URL` | `https://<railway domain>` (then real domain) | links, sign-in emails, skill install curls. **Set before the first build**: it's baked in |
| `NODE_ENV` | `production` (Railway sets it) | sign-in origin uses `site.url` |
| `LIBRARY_OWNER_EMAIL` | your owner email | owner role on sign-in |
| `RESEND_API_KEY` | from Resend | magic-link email + contact form |
| `LIBRARY_MAIL_FROM` | verified sender | magic-link email |
| `CONTACT_TO`, `CONTACT_FROM` | as local | contact form |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | **new** OAuth app (see §4) | "Sign in with GitHub" |
| `LIBRARY_PUBLIC_TEASER` | as local | public teaser page |
| `NIXPACKS_NODE_VERSION`/engines | pin Node ≥ 23.6 (scripts use native TS stripping; local is 23.11) | `db:migrate` on Railway |

Values come from your `.env.local` (I'm not allowed to read it — you copy them, or paste them into Railway yourself). Not needed in prod: `TOOLS_DIR`, `SKILLS_DIR`, `TEMPLATES_DIR`, `INSTAGRAM_DIR`, `LIBRARY_DEV_ORIGIN`, `HOME`.

## 3. Steps

1. **Pin Node** — add `"engines": { "node": ">=23.6" }` to `package.json`, commit, push. (Without it the builder may pick Node 22, where `node scripts/*.ts` fails.)
2. **Create project** (MCP `create_project`, workspace above): `mugishamoses-portfolio`.
3. **Add Postgres** (MCP `deploy_template` postgres). Wait until healthy.
4. **Load the data** — copy the local DB as-is (schema, `schema_migrations`, users, images, skills, combinations), so nothing is rebuilt or lost:
   ```bash
   pg_dump --no-owner --no-acl -Fc postgres://library:library@localhost:5435/library > library.dump
   pg_restore --no-owner --no-acl -d "$DATABASE_PUBLIC_URL" library.dump   # public proxy URL, from Railway vars
   ```
   Check: `select count(*) from items` = 2584 on Railway. Then `DATABASE_URL=$DATABASE_PUBLIC_URL npm run db:migrate` → "migrations up to date".
   (`sessions` comes along: run `delete from sessions` after, so no local login carries over.)
5. **Create web service from GitHub** (MCP `create_service` + `connect_service_source` repo `mugisham37/mugishamoses_portfolio`, branch `main`). Railway needs its **GitHub App installed on `mugisham37`** with access to this repo — one browser click at railway.com → Account → GitHub; the `gh` token on this laptop can't do that for Railway.
6. **Set variables** (MCP `set_variables`, §2), including the `${{Postgres.DATABASE_URL}}` reference (MCP `add_reference_variable`).
7. **Pre-deploy command**: `npm run db:migrate` — every future migration applies before the new version goes live (the script is idempotent: one row per file in `schema_migrations`).
8. **Domain** (MCP `generate_domain`) → put it in `NEXT_PUBLIC_SITE_URL` → redeploy.
9. **Deploy** (MCP `deploy`), watch `get_logs` (build + deploy).
10. **Verify** (§5).
11. **Own domain** (later): `create`/`update_domain`, CNAME at your DNS, then update `NEXT_PUBLIC_SITE_URL` + GitHub OAuth URLs + Resend domain.

## 4. GitHub sign-in

The local OAuth app points at `localhost`. Create a second one (github.com → Settings → Developer settings → OAuth Apps):
- Homepage: `https://<domain>`
- Callback: `https://<domain>/library/auth/github/callback`

Put its id/secret in Railway. Keep the local one for dev.

## 5. Verify after deploy

- `/`, `/work/*`, `/contact` (send one message) — public site.
- `/library/sign-in` → magic link arrives → `/library` shows 2,584 items as owner.
- `/library/skills`, a skill page, a `.tar` download; `/library/outcomes/landing-page`; `/library/coverage` (C1–C9 same as local); `/library/img/<id>` renders.
- `/toolkit` and `/toolkit/skills.txt` (empty until you make something public — correct).
- Logged out: `/library/*` redirects to sign-in; `/library/export/skill/x` → 401.

## 6. Keeping it in sync afterwards

- **Code**: `git push origin main` → Railway builds and deploys; pre-deploy runs migrations.
- **Content** (new tools, skills, reels): run locally against Railway
  `DATABASE_URL=<DATABASE_PUBLIC_URL> npm run library:sync` (it also runs combine). Optional `library:images` the same way.
  shortcut: cache tags aren't cleared by a CLI sync, so new content shows within minutes (cacheLife); add a revalidate webhook if that lag matters.
- **Backups**: Railway Postgres volume backups on (project settings), plus an occasional `pg_dump` here.

## 7. Risks

- **Cost**: one web service + 95 MB Postgres fits the Hobby plan; the outcome pages are ~2.2 MB each (owner-only, low traffic).
- **Public DB URL** is only used from your laptop for restore/sync; keep it out of the repo.
- **Owner email / secrets** live only in Railway variables, never in git.
- `hebuza` is not touched.
