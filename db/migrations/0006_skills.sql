-- Skills (SKILLS_PLAN): agent skills as items, plus the files each one ships with (references, scripts, evals).
alter type item_kind add value if not exists 'skill';
create table item_files (
  item_id bigint not null references items(id) on delete cascade,
  path    text not null,          -- relative to the skill folder, e.g. references/schema.md
  body    text not null,
  bytes   int not null,
  primary key (item_id, path)
);
