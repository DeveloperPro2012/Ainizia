-- Siti scritti dall'agente: le versioni di ogni progetto e la pagina pubblicata.
-- NON ancora applicata. Da mostrare, applicare dall'SQL Editor di Supabase e provare.
-- Principio come per la chat: l'utente LEGGE e CANCELLA i suoi dati, ma non li scrive direttamente.
-- Versioni e pubblicazione le scrive solo il server (service role), dopo aver controllato accesso e proprietà.
-- Cancellando un progetto si cancellano anche versioni e pagina pubblicata.

create table public.project_sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  version integer not null check (version > 0),
  -- Il sito completo (un solo file HTML). Tetto di dimensione.
  html text not null check (char_length(html) between 500 and 300000),
  -- Scelte di stile con cui è stato generato: {mood, motion, reference, notes}.
  style jsonb not null default '{}'::jsonb check (jsonb_typeof(style) = 'object' and pg_column_size(style) <= 4096),
  -- Cosa è cambiato: "Prima versione" oppure la richiesta di modifica.
  note text not null default '' check (char_length(note) <= 400),
  created_at timestamptz not null default now(),
  unique (project_id, version)
);
create index project_sites_user_idx on public.project_sites (user_id);

-- La pagina pubblicata: una per progetto. Tiene una COPIA del codice al momento della pubblicazione,
-- così cancellare o rifare le versioni non cambia ciò che è online.
create table public.published_sites (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$' and slug !~ '--'),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null unique references public.projects(id) on delete cascade,
  html text not null check (char_length(html) between 500 and 300000),
  title text not null default '' check (char_length(title) <= 120),
  -- Spegnibile da noi (segnalazioni) senza cancellare niente.
  active boolean not null default true,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index published_sites_user_idx on public.published_sites (user_id);

create trigger published_sites_touch
  before update on public.published_sites
  for each row execute function public.touch_updated_at();

-- Segnalazioni dei visitatori. Scrive solo il server.
create table public.site_reports (
  id uuid primary key default gen_random_uuid(),
  slug text not null check (char_length(slug) between 3 and 30),
  reason text not null check (char_length(reason) between 1 and 600),
  created_at timestamptz not null default now()
);
create index site_reports_slug_idx on public.site_reports (slug, created_at desc);

alter table public.project_sites enable row level security;
alter table public.published_sites enable row level security;
alter table public.site_reports enable row level security;

revoke all on public.project_sites, public.published_sites, public.site_reports from anon, authenticated;
grant select, delete on public.project_sites to authenticated;
grant select on public.published_sites to authenticated;

create policy "siti: leggo le mie versioni" on public.project_sites
  for select to authenticated using (user_id = (select auth.uid()));
create policy "siti: cancello le mie versioni" on public.project_sites
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "siti: leggo la mia pagina pubblicata" on public.published_sites
  for select to authenticated using (user_id = (select auth.uid()));
-- site_reports: nessuna policy, nessun permesso per gli utenti. Solo il server.

grant select, insert, update, delete on public.project_sites, public.published_sites, public.site_reports to service_role;
