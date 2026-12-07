# Notte di lavoro: log dettagliato

Ramo: `piattaforma-modulo-1` (da `correzioni-report`). Solo commit locali.

## Strumenti di verifica (valido per tutta la notte)
- Tipi: `npx tsc --noEmit` (eseguito).
- Test: `npm run test` (test runner di Node con i file `.ts`, nessuna dipendenza nuova). Aggiunti gli script `typecheck` e `test` in `package.json` e `allowImportingTsExtensions` in `tsconfig.json` (serve perché Node richiede le estensioni negli import).
- Lint: **nel progetto non c'è nessuna configurazione di lint** (né ESLint né altro). Non l'ho aggiunta (regola: zero dipendenze nuove). Il "lint" della notte è quindi solo il controllo dei tipi.
- Nota: `node --test ...` diretto e `npm test` richiedono approvazione nell'ambiente; `npm run test` no.

## Fase 1: struttura a moduli — FINITA
- File: `src/lib/modules/types.ts`, `engine.ts`, `validate.ts`, `engine.test.ts`.
- Motore: condizioni (`is`, `isNot`, `answered`), avanzamento per sezione e totale (conta risposte e «Non lo so», non le saltate), badge, sezioni per piano.
- Validazione server-side delle risposte (`sanitizeAnswers`): scarta domande inventate, tipi e opzioni sbagliati, link non http/https, tronca i testi a 2000 caratteri.
- Test: 11 test, tutti verdi (eseguiti con `npm run test`).

## Fase 2: contenuto del modulo 1 — FINITA
- File: `src/lib/modules/idea-360.ts`, `idea-360.test.ts`.
- 41 domande in 8 sezioni (5-6-6-5-4-5-5-5), IT e EN, con "?" e un esempio per ogni domanda e una spiegazione per ogni opzione.
- Test: 23 totali, tutti verdi. Controllano numero domande, spiegazioni IT/EN, esempio in ogni spiegazione, spiegazioni delle opzioni, forma impersonale (nessun tu/Lei/you), niente emoji né promesse, avvisi «professionista» su regole e dati personali.
- Decisioni: B6 (parlato con persone) è nascosta se A5 = «Solo un'idea»; F4 (clienti per coprire i costi) compare solo se F3 (costi) ha una risposta vera. Così il percorso è «circa 41» domande come da specifica.
- E3 (mercato) e F2 (prezzo) hanno numero + testo + fonte; B6 numero + testo, senza fonte, e il numero è «dato dell'utente».
