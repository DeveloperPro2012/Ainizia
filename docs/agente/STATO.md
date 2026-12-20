# Chat con l'agente: stato

Fatto (ramo chat-agente):
- Il questionario iniziale non genera più il report: salva le risposte e apre /chat.
- Schermata /chat: messaggi, risposte rapide, scheda che si riempie, contatore messaggi (Free 20, Pro 500 provvisorio), limite raggiunto, ricomincia, versione telefono, stato vuoto.
- Agente di prova a scaletta (src/lib/chat/mock-agent.ts): nessuna AI, nessuna chiamata esterna.
- Home senza tappe, con il widget dell'agente. Guida iniziale aggiornata.
- Backend: migrazione 20261210100000_chat_agente.sql (NON applicata), /api/chat spento (503), variabili CHAT_AI_ENABLED e CHAT_DB_ENABLED.

Da fare:
- Applicare la migrazione al database di sviluppo e salvare conversazioni nell'account.
- Collegare Anthropic (chiave, modello, costi, prompt definitivo).
- Rimuovere dal codice le tappe e i moduli non più usati (percorso/idea, prodotto, ProductGate, usePath) dopo il via.


Fatto dopo (stesso ramo):
- Accesso con email, password e codice; registrazione con nome, cognome, paese, azienda, provenienza e consensi; recupero password; cookie firmato per dispositivo (30 giorni) controllato nel proxy; AUTH_COOKIE_SECRET compilato in .env.local.
- Email Resend (pagamento ricevuto, fallito, disdetta) dal webhook Stripe, spente senza chiave.
- Utenti già esistenti (senza password): usare "Password dimenticata" una volta.

Verifica di sicurezza e punti aperti (10 dicembre): vedi docs/VERIFICA-10-DIC.md

## Siti scritti dall'agente (20 dic, branch siti-agente)
- Pagina `/progetti/<id>/sito`: scelta stile (7 stili, 4 movimenti, riferimento libero), generazione del codice in streaming (`/api/site/generate`), anteprima in iframe con sandbox e CSP, modifiche a parole (2 messaggi), ultime 15 versioni, download.
- Costi provvisori: sito nuovo 5 messaggi, modifica 2. Modello come la chat (Haiku Free, Sonnet Pro), ragionamento spento (`thinkingOff` in `src/lib/site/prompt.ts`: Sonnet "between_tools", Haiku "disabled"). Prova reale: 57-77 s, circa 10k token in uscita.
- Sicurezza: il codice generato è codice di terzi. Difesa = CSP (solo font Google, three.js e GSAP da jsdelivr; niente connect, form, frame) + sandbox senza allow-same-origin. Pagina pubblica `/s/<indirizzo>` con CSP in intestazione, fascia "Segnala" e pagina `/segnala`. Interruttore `SITES_PUBLISH_ENABLED=true` (spento = nessuna pagina raggiungibile).
- DA FARE prima di usarla: applicare `supabase/migrations/20261220100000_siti.sql` (tabelle project_sites, published_sites, site_reports). Finché non c'è, la route risponde "non ancora attiva" e non spende.
- Aperto: dominio separato per le pagine pubbliche (oggi stesso dominio ma origine opaca), moderazione delle segnalazioni, piano per la pubblicazione, immagini (oggi solo disegnate in SVG/CSS/canvas).
