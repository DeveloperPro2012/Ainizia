-- Limiti dei piani, applicati nel database (non aggirabili chiamando l'API).
-- Free: 1 progetto, 3 report al mese. Pro e Team: tetti alti contro gli abusi.

-- Unico punto dove stanno i numeri.
create function public.plan_limits(p_plan text)
returns table (max_projects int, max_reports int)
language sql immutable set search_path = '' as $$
  select case when p_plan = 'free' then 1 else 500 end,
         case when p_plan = 'free' then 3 else 1000 end;
$$;

-- Report generati per mese (mese di calendario, fuso Europe/Rome).
-- Non scende mai: cancellare progetti o report non libera il limite.
create table public.usage_monthly (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  reports integer not null default 0 check (reports >= 0),
  primary key (user_id, month)
);
alter table public.usage_monthly enable row level security;
revoke all on public.usage_monthly from anon;
grant select on public.usage_monthly to authenticated;
create policy "uso: leggo il mio" on public.usage_monthly
  for select to authenticated using (user_id = (select auth.uid()));
-- Nessuna policy di scrittura: la scrive solo il trigger qui sotto.

-- Nuovo progetto: blocca oltre il limite del piano.
-- Il blocco della riga del profilo mette in fila le richieste simultanee
-- dello stesso utente, quindi non si puo' superare il limite di corsa.
create function public.enforce_project_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_plan text;
  v_max int;
  v_count int;
begin
  select plan into v_plan from public.profiles where id = new.user_id for update;
  select max_projects into v_max from public.plan_limits(coalesce(v_plan, 'free'));
  select count(*) into v_count from public.projects where user_id = new.user_id;
  if v_count >= v_max then
    raise exception 'limit_projects' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.enforce_project_limit() from public, anon, authenticated;

create trigger projects_limit
  before insert on public.projects
  for each row execute function public.enforce_project_limit();

-- Nuovo report: controllo e incremento del contatore in un solo comando.
-- Se l'inserimento del report poi fallisce, la transazione torna indietro
-- e il contatore non cambia. Richieste simultanee: la riga del contatore
-- e' bloccata, quindi passano una alla volta.
create function public.enforce_report_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_plan text;
  v_max int;
  v_month date := (date_trunc('month', now() at time zone 'Europe/Rome'))::date;
  v_count int;
begin
  select plan into v_plan from public.profiles where id = new.user_id;
  select max_reports into v_max from public.plan_limits(coalesce(v_plan, 'free'));
  insert into public.usage_monthly as u (user_id, month, reports)
  values (new.user_id, v_month, 1)
  on conflict (user_id, month) do update set reports = u.reports + 1
    where u.reports < v_max
  returning u.reports into v_count;
  if v_count is null then
    raise exception 'limit_reports' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.enforce_report_limit() from public, anon, authenticated;

create trigger reports_limit
  before insert on public.reports
  for each row execute function public.enforce_report_limit();

-- Salvare un progetto con il suo primo report: una sola operazione.
-- Se il report supera il limite, non resta nemmeno il progetto.
-- Gira con i permessi di chi chiama: valgono RLS e trigger.
create function public.create_project_with_report(
  p_name text, p_type text, p_answers jsonb, p_markdown text
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid;
begin
  insert into public.projects (name, product_type, answers)
  values (p_name, p_type, p_answers) returning id into v_id;
  insert into public.reports (project_id, markdown, answers)
  values (v_id, p_markdown, p_answers);
  return v_id;
end $$;

-- Nuova versione: aggiorna le risposte e aggiunge il report insieme.
-- Se il report e' bloccato dal limite, le risposte restano com'erano.
create function public.add_report_version(
  p_project uuid, p_type text, p_answers jsonb, p_markdown text
) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  update public.projects set product_type = p_type, answers = p_answers
  where id = p_project;
  if not found then
    raise exception 'project_not_found' using errcode = 'P0002';
  end if;
  insert into public.reports (project_id, markdown, answers)
  values (p_project, p_markdown, p_answers);
end $$;

revoke execute on function public.create_project_with_report(text, text, jsonb, text) from public, anon;
revoke execute on function public.add_report_version(uuid, text, jsonb, text) from public, anon;
grant execute on function public.create_project_with_report(text, text, jsonb, text) to authenticated;
grant execute on function public.add_report_version(uuid, text, jsonb, text) to authenticated;

-- Quanto ha usato l'utente (per la pagina Abbonamento e per i messaggi).
create function public.my_usage()
returns table (plan text, projects int, max_projects int, reports int, max_reports int)
language sql stable security invoker set search_path = '' as $$
  select coalesce(p.plan, 'free'),
         (select count(*)::int from public.projects),
         l.max_projects,
         coalesce((select u.reports from public.usage_monthly u
                   where u.month = (date_trunc('month', now() at time zone 'Europe/Rome'))::date), 0),
         l.max_reports
  from (select 1) s
  left join public.profiles p on true
  cross join public.plan_limits(coalesce(p.plan, 'free')) l
  limit 1;
$$;
revoke execute on function public.my_usage() from public, anon;
grant execute on function public.my_usage() to authenticated;
