-- Chat con l'agente: una conversazione per progetto e per step, i documenti prodotti e il consumo mensile.
-- Il progetto è il contenitore: cancellando un progetto si cancellano anche conversazioni e documenti.
-- NON ancora applicata. Da mostrare, applicare al database di sviluppo e provare prima di accendere CHAT_DB_ENABLED.
-- Principio: l'utente LEGGE e CANCELLA i suoi dati, ma non scrive mai direttamente messaggi, documenti
-- e conteggi. Li scrive solo il server (service role) dopo aver controllato accesso, consenso e limite.

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  step text not null check (step in ('prodotto', 'idea', 'validazione', 'brand', 'marketing', 'funnel', 'pitch')),
  -- Elenco dei messaggi {id, role, text, at}. Tetto di dimensione: la conversazione non cresce all'infinito.
  messages jsonb not null default '[]'::jsonb check (jsonb_typeof(messages) = 'array' and pg_column_size(messages) <= 262144),
  -- Scheda dello step, riempita dalla conversazione: elenco di {key, label, value, source}.
  sheet jsonb not null default '[]'::jsonb check (jsonb_typeof(sheet) = 'array' and pg_column_size(sheet) <= 131072),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, step)
);
create index chat_conversations_user_idx on public.chat_conversations (user_id);

create trigger chat_conversations_touch
  before update on public.chat_conversations
  for each row execute function public.touch_updated_at();

-- Documenti prodotti dagli step (PDF rigenerabile dal testo). Il Prodotto si salva invece nei progetti.
create table public.chat_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  step text not null check (step in ('prodotto', 'idea', 'validazione', 'brand', 'marketing', 'funnel', 'pitch')),
  name text not null check (char_length(name) between 1 and 80),
  document text not null check (char_length(document) between 1 and 40000),
  technical text not null default '' check (char_length(technical) <= 200000),
  created_at timestamptz not null default now()
);
create index chat_documents_user_idx on public.chat_documents (user_id, created_at desc);
create index chat_documents_project_idx on public.chat_documents (project_id);

-- Consumo per utente e mese (mese = primo giorno, UTC). Una riga sola per utente e mese.
create table public.chat_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null check (month = date_trunc('month', month)::date),
  messages integer not null default 0 check (messages >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.chat_conversations enable row level security;
alter table public.chat_documents enable row level security;
alter table public.chat_usage enable row level security;

revoke all on public.chat_conversations, public.chat_documents, public.chat_usage from anon, authenticated;
grant select on public.chat_conversations, public.chat_documents, public.chat_usage to authenticated;
-- Si possono cancellare le proprie conversazioni e i propri documenti (diritto alla cancellazione).
grant delete on public.chat_conversations, public.chat_documents to authenticated;

create policy "chat: leggo le mie conversazioni" on public.chat_conversations
  for select to authenticated using (user_id = (select auth.uid()));
create policy "chat: cancello le mie conversazioni" on public.chat_conversations
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "chat: leggo i miei documenti" on public.chat_documents
  for select to authenticated using (user_id = (select auth.uid()));
create policy "chat: cancello i miei documenti" on public.chat_documents
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "chat: leggo il mio consumo" on public.chat_usage
  for select to authenticated using (user_id = (select auth.uid()));

-- Conta p_count messaggi in modo atomico e dice se il limite del mese lo permette.
-- Solo il server la chiama (service role): evita che due richieste insieme superino il limite.
create or replace function public.chat_take_message(p_user uuid, p_limit integer, p_count integer default 1)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  m date := date_trunc('month', now() at time zone 'utc')::date;
  n integer;
begin
  if p_count < 1 or p_count > 50 then
    return false;
  end if;
  insert into public.chat_usage (user_id, month, messages) values (p_user, m, 0)
    on conflict (user_id, month) do nothing;
  update public.chat_usage set messages = messages + p_count, updated_at = now()
    where user_id = p_user and month = m and messages + p_count <= p_limit
    returning messages into n;
  return n is not null;
end;
$$;
revoke all on function public.chat_take_message(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.chat_take_message(uuid, integer, integer) to service_role;

-- Il server legge e scrive con la service role.
grant select, insert, update, delete on public.chat_conversations, public.chat_documents, public.chat_usage to service_role;

-- Restituisce messaggi quando la chiamata all'agente fallisce (l'utente non paga un errore nostro).
create or replace function public.chat_refund_message(p_user uuid, p_count integer default 1)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.chat_usage
     set messages = greatest(0, messages - greatest(1, least(coalesce(p_count, 1), 50))), updated_at = now()
   where user_id = p_user and month = date_trunc('month', now() at time zone 'utc')::date;
$$;
revoke all on function public.chat_refund_message(uuid, integer) from public, anon, authenticated;
grant execute on function public.chat_refund_message(uuid, integer) to service_role;
