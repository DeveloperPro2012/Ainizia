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
- Accesso con password e codice (azioni già pensate, file auth-flow.ts non ancora scritto).
