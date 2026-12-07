-- Permessi base per gli utenti collegati. Le regole RLS decidono poi
-- quali righe si possono toccare. Il profilo e' solo in lettura (il piano
-- non si cambia da soli) e i report non si modificano.
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, delete on public.reports to authenticated;
