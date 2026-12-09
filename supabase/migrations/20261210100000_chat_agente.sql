-- Chat con l'agente: conversazioni, messaggi e consumo mensile.
-- NON ancora applicata. Da mostrare, applicare al database di sviluppo e provare prima di accendere CHAT_DB_ENABLED.
-- Principio: l'utente LEGGE le sue conversazioni, ma non scrive mai direttamente messaggi e conteggi.
-- Li scrive solo il server (service role) dopo aver controllato piano e limite mensile.

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null default 'Nuovo progetto' check (char_length(title) <= 120),
  -- Risposte al questionario iniziale: il punto di partenza dell'agente.
  brief jsonb not null default '{}'::jsonb check (jsonb_typeof(brief) = 'object' and pg_column_size(brief) <= 65536),
  -- Scheda del progetto, riempita dalla conversazione: elenco di {key,label,value}.
  sheet jsonb not null default '[]'::jsonb check (jsonb_typeof(sheet) = 'array' and pg_column_size(sheet) <= 131072),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index chat_conversations_user_idx on public.chat_conversations (user_id, updated_at desc);

create trigger chat_conversations_touch
  before update on public.chat_conversations
  for each row execute function public.touch_updated_at();

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'agent')),
  content text not null check (char_length(content) between 1 and 20000),
  -- Solo per i messaggi dell'agente: serve a calcolare il costo.
  input_tokens integer check (input_tokens is null or input_tokens >= 0),
  output_tokens integer check (output_tokens is null or output_tokens >= 0),
  model text,
  created_at timestamptz not null default now()
);
create index chat_messages_conv_idx on public.chat_messages (conversation_id, created_at);

-- Consumo per utente e mese (mese = primo giorno, UTC). Una riga sola per utente e mese.
create table public.chat_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null check (month = date_trunc('month', month)::date),
  messages integer not null default 0 check (messages >= 0),
  input_tokens bigint not null default 0 check (input_tokens >= 0),
  output_tokens bigint not null default 0 check (output_tokens >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_usage enable row level security;

revoke all on public.chat_conversations, public.chat_messages, public.chat_usage from anon, authenticated;
grant select on public.chat_conversations, public.chat_messages, public.chat_usage to authenticated;
-- Si possono cancellare le proprie conversazioni (diritto alla cancellazione).
grant delete on public.chat_conversations to authenticated;

create policy "chat: leggo le mie conversazioni" on public.chat_conversations
  for select to authenticated using (user_id = (select auth.uid()));
create policy "chat: cancello le mie conversazioni" on public.chat_conversations
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "chat: leggo i miei messaggi" on public.chat_messages
  for select to authenticated using (user_id = (select auth.uid()));
create policy "chat: leggo il mio consumo" on public.chat_usage
  for select to authenticated using (user_id = (select auth.uid()));

-- Conta un messaggio in modo atomico e dice se il limite del mese lo permette.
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
