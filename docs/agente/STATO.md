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
