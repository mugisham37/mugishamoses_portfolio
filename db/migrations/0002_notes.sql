-- Long-form notes kept from index files (watchlist analysis, job tracker notes, READMEs).
create table library_notes (key text primary key, body text not null, updated_at timestamptz not null default now());
