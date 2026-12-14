-- Plays (tools in stages → outcome), campaigns (plays in order) and reels (Instagram transcripts).
alter type item_kind add value if not exists 'play';
alter type item_kind add value if not exists 'campaign';
alter type item_kind add value if not exists 'reel';
alter table links add column stage text;    -- which play stage a tool sits in (relation 'step')

-- Combination-engine output. status is owner data: the sync never resets it.
create table play_candidates (
  key        text primary key,              -- template + slugs
  template   text not null,
  title      text not null,
  chain      jsonb not null,                -- [{role, slug, title}]
  score      real not null,
  status     text not null default 'new' check (status in ('new','promoted','dismissed')),
  seen_at    timestamptz not null default now()
);
create index play_candidates_status on play_candidates(status, score desc);
