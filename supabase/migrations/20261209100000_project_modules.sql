-- Dati dei moduli del percorso (per ora: Idea a 360°). Una riga per modulo e per progetto.
-- NON ancora applicata. Da applicare al database di sviluppo, provare con
-- supabase/tests/project_modules_rls.sql e solo dopo accendere MODULES_DB_ENABLED.

create table public.project_modules (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  -- Solo moduli del percorso (il Prodotto resta nei progetti). Al massimo 6 righe per progetto.
  module_key text not null check (module_key in ('idea', 'validation', 'brand', 'marketing', 'funnel', 'pitch')),
  answers jsonb not null default '{}'::jsonb
    check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) <= 131072),
  progress smallint not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, module_key)
);
create index project_modules_user_idx on public.project_modules (user_id);

-- La data di ultima modifica si aggiorna da sola (funzione gia' esistente).
create trigger project_modules_touch
  before update on public.project_modules
  for each row execute function public.touch_updated_at();

alter table public.project_modules enable row level security;

-- Nessun accesso a chi non e' collegato; chi e' collegato ha i permessi minimi,
-- poi le regole di riga decidono quali righe.
revoke all on public.project_modules from anon;
grant select, insert, update, delete on public.project_modules to authenticated;

create policy "moduli: leggo i miei" on public.project_modules
  for select to authenticated using (user_id = (select auth.uid()));

-- Si scrive solo dentro un proprio progetto.
create policy "moduli: creo nei miei progetti" on public.project_modules
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

create policy "moduli: modifico i miei" on public.project_modules
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

create policy "moduli: elimino i miei" on public.project_modules
  for delete to authenticated using (user_id = (select auth.uid()));

-- Eliminazione: a cascata col progetto (project_id) e con l'account (user_id).
-- Il codice di eliminazione dell'account non richiede modifiche.
