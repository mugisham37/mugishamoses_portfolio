-- Combinations (COMBINATIONS_PLAN §6): capability profiles, the outcome catalogue, every path to each outcome, coverage runs.
-- All rebuilt by `npm run library:combine` (also run at the end of library:sync); nothing here is owner data.
create table capabilities (
  item_id bigint primary key references items(id) on delete cascade,
  ins     text[] not null,               -- artifacts it takes in
  outs    text[] not null,               -- artifacts it puts out
  edges   jsonb not null,                -- [[in, out], ...]
  basis   text not null check (basis in ('set','card','shelf','none'))
);
create index capabilities_ins on capabilities using gin (ins);
create index capabilities_outs on capabilities using gin (outs);

create table outcomes (
  key      text primary key,
  title    text not null,
  domain   text not null,
  pitch    text not null,
  goal     text not null,
  position int not null,
  paths    int not null,                 -- every valid path found
  combos   double precision not null,    -- every concrete tool combination across those paths
  plays    text[] not null default '{}'  -- signature plays (slugs)
);

create table outcome_paths (
  outcome text not null references outcomes(key) on delete cascade,
  rank    int not null,
  steps   jsonb not null,                -- [{from, to, tools: [slug, ...]}]
  polish  jsonb not null,                -- [{at, tools: [slug, ...]}]
  combos  double precision not null,
  score   real not null,
  primary key (outcome, rank)
);

create table combine_runs (
  id     serial primary key,
  at     timestamptz not null default now(),
  report jsonb not null
);
