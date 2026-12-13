-- Library schema. Items come from ~/Desktop/Tools via scripts/library/sync.ts.
-- Owner data (user_item, inbox, item_removals) is never written by the sync.
create extension if not exists pg_trgm;
create extension if not exists unaccent;

-- unaccent() is STABLE; generated columns need IMMUTABLE.
create or replace function lib_unaccent(text) returns text
  language sql immutable parallel safe as $$ select public.unaccent('public.unaccent', $1) $$;
create or replace function lib_join(text[]) returns text
  language sql immutable parallel safe as $$ select array_to_string($1, ' ') $$;

create type item_kind as enum
  ('tool','repo','prompt','guide','video','book','film','game','learning_list','platform','job');

create table items (
  id            bigserial primary key,
  slug          text unique not null,
  kind          item_kind not null,
  title         text not null,
  recall        text,
  grp           text,                       -- design|web|motion|ai|dev|career|learning
  subcategory   text,
  source_path   text unique not null,       -- relative path in Tools (+ #anchor for sub-items)
  url           text,
  github        jsonb,
  industries    text[] not null default '{}',
  tags          text[] not null default '{}',
  pricing       text,
  pricing_detail text,
  status        text,
  verified_on   date,
  verified_kind text,                       -- live|excel_only|excel_knowledge|none
  source        jsonb not null default '{}',
  sections      jsonb not null default '{}',
  meta          jsonb not null default '{}',
  warnings      text[] not null default '{}',
  family        text,
  parent_id     bigint references items(id) on delete cascade,
  owner_only    boolean not null default false,
  position      int,
  content_hash  text not null,
  search        tsvector generated always as (
                  setweight(to_tsvector('simple', lib_unaccent(coalesce(title,''))), 'A') ||
                  setweight(to_tsvector('english', coalesce(recall,'')), 'A') ||
                  setweight(to_tsvector('simple', lib_join(tags)), 'B') ||
                  setweight(to_tsvector('english', coalesce(subcategory,'') || ' ' || coalesce(sections->>'what','')), 'C')
                ) stored,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  missing_at    timestamptz                 -- file disappeared from Tools
);
create index items_search on items using gin(search);
create index items_title_trgm on items using gin(title gin_trgm_ops);
create index items_grp on items(grp, subcategory);
create index items_kind on items(kind);

create table links (
  from_id  bigint not null references items(id) on delete cascade,
  to_id    bigint not null references items(id) on delete cascade,
  relation text not null default 'related',
  primary key (from_id, to_id)
);

create table tasks (
  slug     text primary key,
  title    text not null,
  accent   text not null,
  position int not null,
  stages   text[] not null,
  blurb    text
);
create table task_items (
  task    text not null references tasks(slug) on delete cascade,
  stage   text not null,
  item_id bigint not null references items(id) on delete cascade,
  rank    int not null default 0,
  primary key (task, item_id)
);

create table images (
  item_id    bigint primary key references items(id) on delete cascade,
  source     text,                         -- og|github|screenshot|cover|youtube|upload|none
  large      bytea,
  small      bytea,
  fetched_at timestamptz,
  failed     text
);

create table users (
  id          bigserial primary key,
  email       text unique not null,
  github_id   bigint unique,
  name        text,
  role        text not null check (role in ('owner','guest')),
  collections text[] not null default '{tool,repo,prompt,guide,video,book,learning_list,platform}',
  invited_at  timestamptz not null default now(),
  last_seen   timestamptz
);
create table sessions (
  token_hash text primary key,
  user_id    bigint not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table magic_links (
  token_hash text primary key,
  email      text not null,
  expires_at timestamptz not null,
  used_at    timestamptz,
  created_at timestamptz not null default now()
);

create table user_item (
  user_id     bigint not null references users(id) on delete cascade,
  item_id     bigint not null references items(id) on delete cascade,
  pinned      boolean not null default false,
  rating      smallint check (rating between 0 and 3),
  flag        text check (flag in ('try','using','dropped')),
  note        text,
  used_count  int not null default 0,
  last_used   date,
  opened_at   timestamptz,
  read_status text check (read_status in ('want','reading','read')),
  watched     boolean,
  applied_on  date,
  updated_at  timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- Owner "delete from library": keyed by source_path so a re-sync never brings it back.
create table item_removals (
  source_path text primary key,
  title       text not null,
  kind        item_kind not null,
  reason      text,
  removed_at  timestamptz not null default now()
);

create table inbox (
  id         bigserial primary key,
  input      text not null,
  title      text,
  domain     text,
  source     text,
  created_at timestamptz not null default now(),
  done_at    timestamptz
);

create table sync_runs (
  id          bigserial primary key,
  started_at  timestamptz not null default now(),
  finished_at timestamptz,
  report      jsonb
);
