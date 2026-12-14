-- Kits: templates (kit) and their gallery entries (component) from TEMPLATES_DIR.
-- visibility is owner data: the sync never sets it, except forcing 'private' when locked.
alter type item_kind add value if not exists 'kit';
alter type item_kind add value if not exists 'component';
alter table items
  add column visibility text not null default 'private' check (visibility in ('private','public')),
  add column locked text;                   -- reason it can never be public; null = switchable
create index items_public on items(visibility) where visibility = 'public';
