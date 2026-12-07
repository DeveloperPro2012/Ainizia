# Notte di lavoro: log dettagliato

Ramo `piattaforma-modulo-1` (da `correzioni-report`). Solo commit locali, niente push. Fasi 1-7 finite.

## Come ho verificato (e cosa no)
- Tipi: `npx tsc --noEmit` (eseguito, pulito; eseguito anche con `--noUnusedLocals` sui file nuovi).
- Test: `npm run test` (test runner di Node sui file `.ts`, **nessuna dipendenza nuova**). 45 test, tutti verdi.
- Build di produzione: `npm run build` (eseguita a fine di ogni fase, riuscita). Le nuove rotte compaiono: `/percorso`, `/percorso/idea`, `/percorso/idea/scheda`, `/percorso/prodotto`.
- Controllo sul JavaScript mandato al browser (`.next/static`): le domande riservate al Pro (testi di G1 e H3) e il corpo del prompt non ci sono.
- **Lint: non esiste nel progetto** (nessuna configurazione ESLint). Non l'ho aggiunta (zero dipendenze nuove). Il "lint" è solo il controllo dei tipi.
- **Browser: mai usato.** Nessuna schermata vista: layout, 375 px, contrasto reale, tastiera e screen reader sono scritti con cura ma **non verificati**.
- **SQL: mai eseguito.** Migrazione e test RLS sono solo scritti.
- Modifiche al progetto fuori dai file nuovi: `package.json` (script `typecheck` e `test`), `tsconfig.json` (`allowImportingTsExtensions`, serve ai test di Node), `SiteHeader.tsx` e `AccountNav.tsx` (voce «Il mio percorso»).
- Nell'ambiente `node --test ...`, `npm test` e gli script `node -e` richiedono approvazione; `npm run test` no. Per questo i file `golden/*.md` li ho scritti a mano (il test li confronta ed è passato).
- Non sono riuscito ad aggiungere `MODULES_DB_ENABLED=` a `.env.example` (scrittura negata dall'ambiente, giustamente per i file `.env*`). Va aggiunto a mano (vedi MATTINA).

## Fase 1: struttura a moduli
`src/lib/modules/`: `types.ts`, `engine.ts` (condizioni `is`/`isNot`/`answered`, avanzamento per sezione e totale, badge, sezioni per piano), `validate.ts` (`sanitizeAnswers`: scarta domande inventate, tipi e opzioni sbagliati, link non http/https, testi troncati a 2000 caratteri, tetto di 128 KB), `engine.test.ts`.
Avanzamento = risposte vere + «Non lo so» sulle domande visibili; le saltate non contano.

## Fase 2: contenuto del modulo 1
`idea-360.ts`: 41 domande, 8 sezioni (5-6-6-5-4-5-5-5), IT e EN, forma impersonale, "?" con esempio su ogni domanda, "?" su ogni opzione, avvisi «consultare un professionista» su E4 e H1. `idea-360.test.ts` controlla numeri, spiegazioni IT/EN, esempi, opzioni, assenza di tu/Lei/you, emoji e promesse.
Domande condizionali: B6 nascosta se A5 = «Solo un'idea»; F4 compare solo se F3 ha una risposta vera. Quindi il percorso è «circa 41» domande.
Numeri: B6 (numero + testo, «dato dell'utente» se > 0), E3 (numero + testo + fonte), F2 (numero + testo + fonte), F4 (numero).

## Fase 3: wizard (`/percorso/idea`)
`ModuleWizard.tsx`, `parts.tsx` (Badge, HelpButton), `modules.css`, `gating.ts`, `storage.ts`.
- Una domanda alla volta, indietro/avanti, salta domanda, salta sezione, «Non lo so», avanzamento per sezione e totale, ripresa da dove si era (localStorage `ainizia-module-idea`, anche da ospite).
- "?" è un `<button>` (`aria-expanded`, `aria-controls`, Escape chiude, area da toccare 44 px). Opzioni con input nativi. Focus sul titolo a ogni cambio domanda. `prefers-reduced-motion` rispettato.
- Il server filtra il modulo per piano: al Free arriva la sezione A con le domande, B-H solo come titoli (test: nessun testo riservato nel JSON).
- Badge: «Ipotesi non verificata», «Dato dell'utente», «Fonte verificata» (solo componente: il modulo 1 non lo assegna mai, c'è un test). Un numero con link resta «ipotesi non verificata», con nota «fonte indicata, da verificare nel modulo 2».

## Fase 4: Scheda dell'idea (`/percorso/idea/scheda`)
`scheda.ts` (funzione pura `buildScheda`), `scheda.fixtures.ts` (dati inventati), `scheda.test.ts`, `golden/`, `prompts.ts`, `actions/modules.ts` (`buildSchedaAction`), `SchedaView.tsx`.
- Contenuto: sintesi, cosa è chiaro (per sezione), lacune, ipotesi con badge, indice di completezza, rischi e avvisi (dati personali, regole e licenze), prossimo passo, avviso fisso. Nessun giudizio e nessun punteggio di successo.
- Free = anteprima (solo sezione A, niente ipotesi/rischi/avvisi/testo da copiare/prompt). Il server rilegge il piano e ricontrolla le risposte; il prompt arriva alla pagina solo se Pro.
- Test golden: completo, parziale, molti «Non lo so», dati senza fonte; più anteprima Free, inglese, avviso fisso, purezza della funzione.
- Segnaposto: `TOOL_PROMPTS_PENDING` (versioni del prompt per strumento: da fare).

## Fase 5: Il mio percorso (`/percorso`)
`path.ts` (tappe, avanzamento del questionario tecnico dalla bozza, blocco morbido), `PathView.tsx`, `ProductGate.tsx`, `usePath.ts`, pagine `/percorso` e `/percorso/prodotto`.
- Sette tappe; 2-5 e 7 «In arrivo» e non cliccabili. La tappa 6 apre `/percorso/prodotto`: se la tappa 1 non è conclusa mostra l'avviso sui rischi con «Torna all'idea» e «Proseguire comunque»; se è conclusa va dritto a `/questionario`. `/questionario` resta raggiungibile direttamente, invariato.
- Voce «Il mio percorso» nel menu (solo per chi è collegato) e in `AccountNav`. Home e Prezzi non toccate.

## Fase 6: persistenza nell'account (scritta, non attivata)
- `supabase/migrations/20261209100000_project_modules.sql`: tabella `project_modules` (progetto, chiave modulo tra sei valori ammessi, risposte jsonb ≤ 128 KB, avanzamento 0-100, date), RLS con quattro policy (si scrive solo nei propri progetti), `revoke` da `anon` e `grant` minimi a `authenticated`, cascata col progetto e con l'account, trigger della data. **Non applicata.**
- `supabase/tests/project_modules_rls.sql`: test con due utenti inventati, dentro una transazione che finisce in `ROLLBACK`. **Non eseguito, e scritto senza poterlo provare: potrebbe aver bisogno di aggiustamenti (per esempio colonne obbligatorie di `auth.users` nella versione del database).**
- `src/lib/modules-db.ts` e `saveModuleAction` / `loadModuleAction` in `actions/modules.ts`: spenti finché `MODULES_DB_ENABLED` non è `"true"`. Con la variabile assente il sito non fa nessuna chiamata in più (nemmeno `getUser`). Se la tabella non esiste le funzioni rispondono con un codice (`unavailable`), senza errori.
- Passaggio dall'ospite all'account: quando l'utente è collegato e l'interruttore è acceso, il wizard legge le risposte dell'account e le unisce alla bozza del browser (vince la bozza per le domande presenti in entrambe, `mergeAnswers`, con test); poi salva. Il passaggio avviene quindi alla prima apertura di `/percorso/idea` dopo l'accesso.
- Eliminazione account: la cascata (`project_id` e `user_id` con `on delete cascade`) copre la nuova tabella, `deleteAccountAction` non ha richiesto modifiche. Il test SQL lo verifica (punto 8).

## Fase 7: rifinitura
- Tolto il codice morto introdotto da me (parametro `lang` nel wizard, campi inutilizzati in `scheda.ts`).
- Rilettura dei testi IT/EN: forma impersonale nei testi del modulo (test automatico), nessuna promessa di risultati (test automatico sui contenuti e sulle schede). I pulsanti ripresi dal sito («Torna al percorso», «Vedi i piani») usano l'imperativo come il resto del sito.
- Controllo finale eseguito: tipi, 45 test, build.
