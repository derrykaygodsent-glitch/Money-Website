-- Kaa Motors — storage schema
--
-- The app talks to Postgres through Supabase's REST API. Everything lives in a
-- single document table so the data layer stays small; the payload column holds
-- the same shapes as lib/types.ts.
--
-- Run this in the Supabase SQL editor (or as a migration) before pointing the
-- app at the project.

create table if not exists public.kaa_documents (
  id text primary key,
  kind text not null check (kind in ('dealer', 'listing', 'lead', 'deal', 'application')),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists kaa_documents_kind_idx on public.kaa_documents (kind);

-- Row level security is on and there are no policies, so anon and authenticated
-- roles can read nothing. Only the service role key (used server-side, never in
-- the browser) can read or write. That is deliberate: the dealer floors live in
-- these rows.
alter table public.kaa_documents enable row level security;

comment on table public.kaa_documents is
  'Kaa Motors documents: dealers, listings, buyer leads, deals and dealer applications.';
