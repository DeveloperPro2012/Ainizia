-- Progetto "solo idea": chi ha compilato il modulo Idea a 360° ma non ancora il questionario
-- tecnico puo' salvare il lavoro. Il tipo diventa quello vero quando si salva il primo report
-- (la funzione add_report_version aggiorna gia' il tipo).
-- NON ancora applicata. Da applicare dopo 20261209100000_project_modules.sql, solo in sviluppo.

alter table public.projects drop constraint projects_product_type_check;
alter table public.projects add constraint projects_product_type_check
  check (product_type in ('sito', 'webapp', 'ecom', 'mobile', 'auto', 'ext', 'idea'));
