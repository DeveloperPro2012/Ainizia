# Consegna del mattino

## 1. Stato
- Ultima fase finita: 7. Tutte le fasi (1-7) sono finite.
- Fase in corso: nessuna. Mi sono fermato.
- Incompleto: le versioni del prompt «Mettimi alla prova» per i singoli strumenti (segnaposto, come previsto).
- Bloccato: niente. Una cosa non fatta per permessi: aggiungere `MODULES_DB_ENABLED=` a `.env.example`.
- Verificato con comandi: tipi puliti, 45 test verdi, build di produzione riuscita. **Non verificato: browser (nessuna schermata vista), SQL (mai eseguito).**
- Ramo `piattaforma-modulo-1`, solo commit locali. Dettagli in `docs/notte/NOTTE-STATO.md`.

## 2. Cosa controllare nel browser
Avvio: `npm run dev` (porta 4000). Per ogni punto, provare in **italiano e inglese** (IT/EN in alto) e a **375 px** di larghezza (niente parti tagliate, niente scorrimento orizzontale della pagina).

**Ospite (non collegato)**
1. `/percorso`: sette tappe; la 1 e la 6 hanno il pulsante, le altre sono «In arrivo» e non cliccabili. Nel menu NON compare «Il mio percorso» (solo per chi è collegato).
2. `/percorso/idea`: introduzione con nota Free, «Inizia». Rispondere a una domanda, ricaricare la pagina: deve comparire «Riprendi» dalla domanda giusta.
3. Domande: provare testo, scelta singola, scelta multipla; il «?» accanto alla domanda e quello accanto a **ogni** risposta si aprono con click/tocco e si chiudono con un secondo click o Escape. «Non lo so» (si evidenzia), «Salta questa domanda», «Salta la sezione», «Indietro».
4. Solo con la tastiera: Tab, frecce sulle scelte, Invio sui pulsanti; il focus deve essere sempre visibile e passare al titolo a ogni domanda.
5. Domande con numeri: E3 (mercato) e F2 (prezzo) hanno «Fonte (link), facoltativa»: con un numero compare il badge «Ipotesi non verificata», anche con un link. Nella sezione B (non da Free) B6 mostra «Dato dell'utente» se il numero è maggiore di 0.
6. Fine sezione A: arriva la schermata finale con il riquadro «Le altre sezioni sono incluse nel piano Pro». «Vedi l'anteprima della scheda» porta a `/percorso/idea/scheda`: anteprima senza ipotesi, rischi, copia e prompt, con il riquadro che rimanda ai piani.
7. `/percorso/prodotto` senza aver concluso la tappa 1: avviso con i rischi, «Torna all'idea» e «Proseguire comunque» (porta a `/questionario`). `/questionario` aperto direttamente funziona come prima.

**Free (account collegato)**
8. Come sopra, e nel menu compare «Il mio percorso» (anche nel menu a tendina su telefono) e nell'area account.
9. Nel wizard le sezioni B-H appaiono tratteggiate «Piano Pro», non cliccabili. Nel codice della pagina (visualizza sorgente / Network) non devono comparire i testi delle domande B-H.

**Pro simulato** (impostare `plan = 'pro'` sul profilo di un utente di **sviluppo**, in un modo che già usi per provare Pro)
10. Compaiono tutte le sezioni A-H e le 41 domande (B6 solo se A5 non è «Solo un'idea»; F4 solo se F3 ha una risposta).
11. `/percorso/idea/scheda`: sintesi, indice di completezza, cosa è chiaro, lacune, ipotesi con badge, rischi e avvisi, prossimo passo, avviso fisso. «Copia la scheda» e «Copia il prompt» (incollare in un editor e controllare il testo). Cambiando lingua la scheda si ricalcola.
12. Cambiare la lingua a metà wizard: domande, "?" e opzioni cambiano lingua.

## 3. Cosa devo fare io
1. **Leggere i diff dei file toccati fuori dai nuovi**: `package.json`, `tsconfig.json`, `SiteHeader.tsx`, `AccountNav.tsx`.
2. Aggiungere a mano a `.env.example` la riga `MODULES_DB_ENABLED=` (valore vuoto).
3. **Migrazione** (solo database di **sviluppo** di Ainizia, mai `planner-s07`): applicare `supabase/migrations/20261209100000_project_modules.sql` dopo le quattro esistenti (è l'ultima in ordine di nome), con il comando che usi di solito per le migrazioni di sviluppo.
4. **Test RLS**: incollare ed eseguire `supabase/tests/project_modules_rls.sql` nell'editor SQL del database di sviluppo. Finisce in `ROLLBACK`. Se dà "TUTTO OK" le regole tengono; se fallisce prima di arrivare alle verifiche potrebbe essere il test (non l'ho potuto provare) e va corretto.
5. **Accendere l'interruttore** in sviluppo: `MODULES_DB_ENABLED=true` in `.env.local`, riavviare, provare da collegato che le risposte tornano anche cancellando il browser. Con l'interruttore spento il sito funziona solo con il browser.
6. **Push**: `git push -u origin piattaforma-modulo-1` quando hai guardato tutto. Ricorda che il ramo parte da `correzioni-report`, che aveva modifiche non viste nel browser.

## 4. Decisioni prese al posto mio
- 41 domande in un solo percorso con sezioni saltabili; registro impersonale; Free = sezione A + anteprima; Pro = tutto (default della sezione 6).
- B6 nascosta se A5 = «Solo un'idea»; F4 visibile solo se F3 ha risposta. Motivo: evitare domande prive di senso («circa 41», alcune condizionali).
- Avanzamento = risposte + «Non lo so»; le domande saltate non contano. Completezza della scheda = solo risposte vere. Motivo: un «Non lo so» è una risposta onesta, ma non descrive l'idea.
- Un numero con link resta «ipotesi non verificata»: «Fonte verificata» arriva solo con il modulo 2.
- B6 è «dato dell'utente» solo se il numero è maggiore di 0 (zero conversazioni non sono un dato).
- «Copia la scheda» e il prompt «Mettimi alla prova» sono solo Pro; l'anteprima Free mostra sintesi, completezza, lacune.
- Blocco morbido: l'avviso sul Prodotto compare se la tappa 1 non è al 100% (per un Free il 100% è la sola sezione A). Il link «Questionario» del menu esistente resta diretto e non passa dall'avviso, per non cambiare il flusso attuale.
- Voce «Il mio percorso» solo per chi è collegato, come da istruzioni; gli ospiti ci arrivano da un link diretto. Valutare se mostrarla a tutti.
- Un progetto, una scheda: il salvataggio nell'account usa il progetto modificato più di recente. Chiavi dei moduli ammesse nel database: idea, validation, brand, marketing, funnel, pitch (massimo 6 righe per progetto).
- Passaggio ospite → account: avviene alla prima apertura di `/percorso/idea` dopo l'accesso (unione, vince la bozza del browser). Non ho toccato `SaveHandoff` del questionario.
- Test con il test runner di Node per non aggiungere dipendenze; `allowImportingTsExtensions` in `tsconfig.json`.

## 5. Rischi e dubbi
- **Nessuna schermata vista.** Stili, gerarchia visiva, contrasto, layout a 375 px e uso con screen reader sono solo scritti: aspettarsi ritocchi.
- **Il test SQL è scritto senza poterlo eseguire**: può contenere errori, per esempio l'inserimento in `auth.users` o il cambio di ruolo.
- **Utente senza progetti**: il salvataggio nell'account richiede un progetto (`projects.product_type` è obbligatorio), quindi chi ha solo risposte del modulo 1 e nessun progetto resta sulla bozza del browser. Serve decidere se permettere progetti "solo idea" (tipo di prodotto vuoto) o se creare il progetto alla fine del questionario.
- Chi è Free può comunque scrivere direttamente su `project_modules` saltando il server (RLS permette di scrivere nel proprio progetto): lo fa solo con le proprie risposte, nessun contenuto riservato si ottiene, ma il limite «solo sezione A» è applicato dal server, non dal database.
- Se la bozza locale e quella dell'account divergono, vince la bozza del browser per le domande presenti in entrambe: su un secondo dispositivo con una bozza vecchia potrebbe sovrascrivere risposte più nuove.
- La pagina `/percorso/prodotto` fa il controllo nel browser (legge la bozza): chi ha cancellato i dati del browser vede di nuovo l'avviso.
- Testi legali/privacy: il modulo chiede idee di business e testi liberi, che possono contenere dati personali. Le pagine Privacy e il testo di eliminazione account non menzionano ancora i dati dei moduli (non li ho toccati).
- Nessun lint nel progetto: la qualità del codice è controllata solo da tipi e test.

## 6. Passo successivo: tappa 2, Analisi e validazione
Prende le ipotesi della Scheda dell'idea (mercato, clienti, prezzo, concorrenza) e per ciascuna chiede o cerca una fonte, controllando che il link esista davvero prima di assegnare «Fonte verificata».
Parte da un solo servizio fatto bene (per esempio la verifica delle fonti per le ipotesi sul mercato), riusando la stessa struttura a moduli, il motore dei badge e la scheda.
