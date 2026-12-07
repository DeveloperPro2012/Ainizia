-- Prova delle regole di sicurezza di public.project_modules con due utenti.
-- DA ESEGUIRE DOMANI sul database di SVILUPPO (mai su produzione), dopo aver applicato
-- 20261209100000_project_modules.sql. NON eseguito stanotte: e' solo scritto.
--
-- Come usarlo: incollare tutto nell'editor SQL del database di sviluppo ed eseguire.
-- Tutto avviene dentro una transazione che finisce con ROLLBACK: non lascia nulla.
-- Se una verifica fallisce compare un errore che inizia con "FALLITO". Se si arriva
-- in fondo senza errori, la riga finale dice "TUTTO OK".
-- Gli utenti sono inventati (esempio.test).

begin;

-- Due utenti di prova. Il profilo nasce da solo (trigger on_auth_user_created).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'utente-a@esempio.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'utente-b@esempio.test');

-- Ogni utente crea un progetto come se fosse collegato.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
insert into public.projects (id, name, product_type) values ('11111111-1111-1111-1111-1111111111a1', 'Progetto A', 'sito');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
insert into public.projects (id, name, product_type) values ('22222222-2222-2222-2222-2222222222b2', 'Progetto B', 'sito');

-- 1. A scrive nel proprio progetto e lo rilegge.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
insert into public.project_modules (project_id, module_key, answers, progress)
values ('11111111-1111-1111-1111-1111111111a1', 'idea', '{"a1":{"status":"answered","text":"Esempio Srl"}}', 20);
do $$ begin
  if (select count(*) from public.project_modules) <> 1 then raise exception 'FALLITO 1: A deve vedere la propria riga'; end if;
end $$;

-- 2. B non vede la riga di A.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
do $$ begin
  if (select count(*) from public.project_modules) <> 0 then raise exception 'FALLITO 2: B non deve vedere righe di A'; end if;
end $$;

-- 3. B non puo' scrivere dentro il progetto di A.
do $$ begin
  begin
    insert into public.project_modules (project_id, module_key) values ('11111111-1111-1111-1111-1111111111a1', 'brand');
    raise exception 'FALLITO 3: B ha scritto nel progetto di A';
  exception when insufficient_privilege then null; -- atteso: violazione della regola di riga
  end;
end $$;

-- 4. B non puo' scrivere a nome di A.
do $$ begin
  begin
    insert into public.project_modules (project_id, user_id, module_key)
    values ('22222222-2222-2222-2222-2222222222b2', '00000000-0000-0000-0000-0000000000a1', 'brand');
    raise exception 'FALLITO 4: B ha scritto con user_id di A';
  exception when insufficient_privilege then null;
  end;
end $$;

-- 5. B non modifica ne' elimina la riga di A (0 righe toccate, nessun errore).
do $$ declare n int; begin
  update public.project_modules set progress = 99 where module_key = 'idea';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALLITO 5a: B ha modificato la riga di A'; end if;
  delete from public.project_modules where module_key = 'idea';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALLITO 5b: B ha eliminato la riga di A'; end if;
end $$;

-- 6. Limiti: chiave non valida, risposte troppo grandi, avanzamento fuori scala, doppione.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
do $$ begin
  begin
    insert into public.project_modules (project_id, module_key) values ('11111111-1111-1111-1111-1111111111a1', 'altro');
    raise exception 'FALLITO 6a: chiave non valida accettata';
  exception when check_violation then null; end;
  begin
    insert into public.project_modules (project_id, module_key, answers)
    values ('11111111-1111-1111-1111-1111111111a1', 'brand', jsonb_build_object('x', repeat('a', 140000)));
    raise exception 'FALLITO 6b: risposte troppo grandi accettate';
  exception when check_violation then null; end;
  begin
    insert into public.project_modules (project_id, module_key, progress) values ('11111111-1111-1111-1111-1111111111a1', 'brand', 101);
    raise exception 'FALLITO 6c: avanzamento 101 accettato';
  exception when check_violation then null; end;
  begin
    insert into public.project_modules (project_id, module_key) values ('11111111-1111-1111-1111-1111111111a1', 'idea');
    raise exception 'FALLITO 6d: doppione accettato';
  exception when unique_violation then null; end;
end $$;

-- 7. Chi non e' collegato non ha accesso.
reset role;
set local role anon;
do $$ begin
  begin
    perform count(*) from public.project_modules;
    raise exception 'FALLITO 7: anon ha letto la tabella';
  exception when insufficient_privilege then null; end;
end $$;

-- 8. Cascata: eliminando il progetto di A sparisce la sua riga; eliminando l'utente B spariscono progetti e righe.
reset role;
insert into public.project_modules (project_id, user_id, module_key)
values ('22222222-2222-2222-2222-2222222222b2', '00000000-0000-0000-0000-0000000000b2', 'idea');
delete from public.projects where id = '11111111-1111-1111-1111-1111111111a1';
do $$ begin
  if exists (select 1 from public.project_modules where project_id = '11111111-1111-1111-1111-1111111111a1') then
    raise exception 'FALLITO 8a: la riga non e'' sparita con il progetto';
  end if;
end $$;
delete from auth.users where id = '00000000-0000-0000-0000-0000000000b2';
do $$ begin
  if exists (select 1 from public.project_modules where user_id = '00000000-0000-0000-0000-0000000000b2')
     or exists (select 1 from public.projects where user_id = '00000000-0000-0000-0000-0000000000b2') then
    raise exception 'FALLITO 8b: eliminando l''account restano progetti o righe';
  end if;
end $$;

select 'TUTTO OK' as risultato;
rollback;
