# Verifica di Ainizia, 10 dicembre 2026

Fatta da Claude su sito online (https://ainizia-zk46.netlify.app) e codice (branch main = chat-agente).
Non è stato possibile provare i percorsi che richiedono un accesso vero (password + codice via email):
quelli sono nella lista "Da provare a mano" in fondo.

## Corretto in questa verifica

| # | Problema | Cosa è stato fatto |
|---|---|---|
| 1 | Il piano Pro dipendeva solo dal webhook di Stripe: pagamento riuscito ma utente rimasto Free | `reconcileSubscription` in `src/lib/subscription.ts`, chiamata da `/abbonamento` dopo il pagamento e per chi è Free con un cliente Stripe |
| 2 | Redirect aperto: `?next=/\sito.com` passava `safeNext` e il browser va su `sito.com` | `src/lib/safe-next.ts` (+ test) rifiuta `\`, caratteri di controllo e qualsiasi cosa che cambi origine |
| 3 | Mancavano gli header di sicurezza | `next.config.mjs`: X-Frame-Options DENY, CSP `frame-ancestors 'none'`, Referrer-Policy, Permissions-Policy, niente X-Powered-By |
| 4 | `/questionario` si poteva compilare senza accesso e falliva a fine domande | `requireUser` nella pagina |
| 5 | Risposta dell'agente tagliata a metà (tetto 700 token) | `MAX_REPLY_TOKENS = 2000`, testo di riserva se manca |

## Aperto, da decidere (in ordine di gravità)

1. **Configurazione Netlify: `NEXT_PUBLIC_SITE_URL` vale ancora `http://127.0.0.1:4000`.**
   Verificato: `GET /api/stripe/checkout` online rimanda a `127.0.0.1:4000`. Dopo il pagamento Stripe riporta al computer di chi sviluppa.
   Va messo `https://ainizia-zk46.netlify.app` e rifatto il deploy. Non è nel codice, è una variabile.
2. **Webhook Stripe non creato per il sito online.** Va creato in Stripe (modalità test) verso
   `/api/stripe/webhook`, con i 6 eventi gestiti, e il suo `whsec_` messo su Netlify in `STRIPE_WEBHOOK_SECRET`.
3. **Il codice via email non è un vero secondo fattore.** `loginAction` fa `signInWithPassword` sul client del
   browser: la sessione Supabase esiste già dopo la sola password. Il gate sul codice (cookie firmato) protegge le pagine e le
   azioni dell'app, ma chi ha solo la password può usare il suo token direttamente sull'API REST di Supabase
   (la chiave pubblica è nel browser) e leggere/modificare progetti, report, chat e documenti, perché la RLS lo permette.
   Soluzione: validare la password con un client senza memoria, spedire il codice, e creare la sessione solo con `verifyOtp`
   riuscito (cookie "in attesa" firmato tra i due passi). Da fare con test dedicati.
4. **Il piano Free legge tutto via API.** Il report salvato nel database ha il testo completo (tutti i prompt a passi);
   `limitMarkdown` taglia solo in lettura nelle pagine. Un utente Free può leggere `reports.markdown` intero dall'API Supabase.
   Soluzione: salvare nel database solo ciò che il piano consente, oppure una vista/funzione con il taglio per piano e togliere
   il `select` diretto sulla colonna.
5. **Costi dell'AI.** Ogni account Free nuovo ha 20 messaggi (Haiku): registrazioni multiple = consumo moltiplicato.
   Mitigazioni: limite di spesa mensile nella console Anthropic (da fare subito), controllo anti-bot alla registrazione,
   limite per indirizzo IP. I prezzi in `estimateCost` sono provvisori.
6. **Stripe live.** `getStripe()` rifiuta apposta chiavi non `sk_test_`. Per il lancio vanno cambiate: chiavi live,
   prodotto e prezzi live, secondo webhook live, IVA (`STRIPE_AUTOMATIC_TAX`) con il commercialista.
7. **Un solo progetto Supabase** per sviluppo e produzione (si chiama "main PRODUCTION" ma i dati sono di prova). Prima del lancio
   vero: progetto separato, migrazioni applicate da zero, backup.
8. **Privacy e legale.** Le conversazioni e i dati del progetto sono salvati nel database e inviati ad Anthropic per generare le risposte;
   la Privacy deve dirlo (finalità, base giuridica, conservazione, trasferimenti extra UE) e va rivista da un professionista, come i Termini
   e i testi su pagamenti, recesso e rimborsi. Il repository GitHub ora è pubblico: decidere se tenerlo così.
9. **Minori.** `robots.txt` e `sitemap.xml` assenti (404). Nel log di sviluppo di Next gli argomenti delle server action
   (password comprese) compaiono: solo in dev.

## Verificato e a posto

- Nessun segreto nella storia di Git (pattern Stripe, Anthropic, Resend, Supabase, GitHub): 0 risultati. `.env.local` fuori da Git.
- `npm audit --omit=dev`: 0 vulnerabilità.
- Senza accesso: `/progetti`, `/documenti`, `/chat`, `/impostazioni`, percorso di un progetto → login con `next`. `POST /api/chat` e
  `/api/chat/package` → 401. Download report → 401. Webhook senza firma → 400. `.env`, `.git/config`, source map → 404.
- RLS: profilo e abbonamenti in sola lettura per l'utente (il piano non si cambia da soli); report non modificabili; chat, documenti e conteggi
  scritti solo dal server (service role) dopo il controllo di proprietà del progetto; funzioni `chat_take_message` / `chat_refund_message`
  riservate al service role; limiti di progetti e report applicati da trigger nel database.
- Webhook: firma verificata, eventi idempotenti (`stripe_events`), il database si allinea allo stato reale su Stripe, non ai dati dell'evento.
- Eliminazione account: prima si annulla l'abbonamento Stripe, poi si cancella; chat e documenti seguono a cascata.
- Contenuti dell'utente passati all'agente dentro `<dati>`, trattati come dati e non come istruzioni; tetti su dimensione richiesta, cronologia e risposta.

## Da provare a mano (serve un account vero)

1. Registrazione con email nuova: codice dal mittente `noreply@ainizia.com`, consenso, ingresso.
2. Accesso su un secondo browser: deve chiedere il codice; senza, `/progetti` rimanda al login.
3. Reset password: il link atterra su `/nuova-password` sul dominio Netlify.
4. Questionario → progetto creato → chat → scheda a 8/8 → pacchetto → PDF → "Salva nei miei progetti" → report in `/progetti/<id>`.
5. Secondo progetto con account Free: messaggio chiaro sul limite; con Pro: selettore di progetto nella chat.
6. Cancella progetto: chat e documenti spariscono. Cancella account: abbonamento annullato su Stripe.
7. Pagamento con carta di test `4242 4242 4242 4242`: ritorno sul sito Netlify, piano Pro subito, email di conferma, "Gestisci abbonamento" apre il portale.
8. Pagamento fallito (carta `4000 0000 0000 0341`): avviso e piano mantenuto per il periodo di tolleranza.
9. Il piano Free non scarica il `.md` (403) e il Pro sì.
