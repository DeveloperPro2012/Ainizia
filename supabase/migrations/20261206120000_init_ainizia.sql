-- Ainizia: account, progetti salvati e storico dei report.
-- Da applicare identica su sviluppo e su produzione.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'team')),
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  product_type text not null check (product_type in ('sito', 'webapp', 'ecom', 'mobile', 'auto', 'ext')),
  answers jsonb not null default '{}'::jsonb check (pg_column_size(answers) <= 51200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_user_updated_idx on public.projects (user_id, updated_at desc);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  markdown text not null check (octet_length(markdown) <= 204800),
  answers jsonb not null check (pg_column_size(answers) <= 51200),
  created_at timestamptz not null default now()
);
create index reports_project_created_idx on public.reports (project_id, created_at desc);

-- Il profilo nasce da solo alla registrazione.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- La data di ultima modifica si aggiorna da sola.
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger projects_touch
  before update on public.projects
  for each row execute function public.touch_updated_at();

-- Sicurezza a livello di riga: ogni utente vede solo le sue righe.
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.reports enable row level security;

revoke all on public.profiles, public.projects, public.reports from anon;

-- profiles: solo lettura del proprio. Nessuna policy di scrittura:
-- il cliente non puo' cambiarsi il piano da solo.
create policy "profilo: leggo il mio" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "progetti: leggo i miei" on public.projects
  for select to authenticated using (user_id = (select auth.uid()));
create policy "progetti: creo i miei" on public.projects
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "progetti: modifico i miei" on public.projects
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "progetti: elimino i miei" on public.projects
  for delete to authenticated using (user_id = (select auth.uid()));

-- reports: leggibili e creabili solo nei propri progetti, mai modificabili.
-- Il limite del piano Free verra' aggiunto dopo con un trigger.
create policy "report: leggo i miei" on public.reports
  for select to authenticated using (user_id = (select auth.uid()));
create policy "report: creo nei miei progetti" on public.reports
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );
create policy "report: elimino i miei" on public.reports
  for delete to authenticated using (user_id = (select auth.uid()));
