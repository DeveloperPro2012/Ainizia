-- Abbonamenti Stripe (solo modalita' test per ora).
-- Le tabelle le scrive solo il server (webhook, service role): gli utenti leggono.

-- Una riga per utente, creata al primo pagamento avviato.
create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text not null unique,
  stripe_subscription_id text unique,
  status text,                       -- stato Stripe: active, past_due, canceled, ...
  price_id text,
  interval text check (interval in ('month', 'year')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  payment_failed_at timestamptz,     -- primo pagamento fallito (avviso e tolleranza)
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
revoke all on public.subscriptions from anon;
grant select on public.subscriptions to authenticated;
create policy "abbonamento: leggo il mio" on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()));

-- Eventi Stripe gia' ricevuti. "completato" si imposta solo a elaborazione
-- finita: un evento non completato viene rielaborato.
create table public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now(),
  completed boolean not null default false,
  completed_at timestamptz
);
alter table public.stripe_events enable row level security;
revoke all on public.stripe_events from anon, authenticated;
-- Nessuna policy: nessun accesso per gli utenti.

-- Il webhook gira sul server con il service role: permessi minimi.
grant select, insert, update, delete on public.subscriptions to service_role;
grant select, insert, update, delete on public.stripe_events to service_role;
grant select, update on public.profiles to service_role;
grant select on public.projects to service_role;
