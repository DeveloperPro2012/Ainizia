import type { Answers } from "../questions.ts";
import { briefFields, productTypeLabel } from "./brief.ts";
import type { ChatMessage, ChatState } from "./types.ts";

// AGENTE DI PROVA. Non usa nessuna AI: segue una scaletta fissa per poter provare tutta la
// schermata (messaggi, risposte rapide, scheda che si riempie, limite del piano) senza chiavi.
// Quando c'è la chiave questo file viene sostituito dal percorso server (/api/chat).
type Turn = { key: string; label: string; ask: string; suggestions?: string[] };

const COMMON: Turn[] = [
  { key: "name", label: "Nome del progetto", ask: "Come si chiama il progetto? Se non ha ancora un nome, scrivi un nome provvisorio." },
  { key: "audience", label: "Per chi è", ask: "Chi lo userà? Descrivi la persona che ne ha più bisogno.", suggestions: ["Privati", "Piccole aziende", "Professionisti", "Studenti"] },
  { key: "problem", label: "Problema che risolve", ask: "Qual è il problema principale che risolve? Scrivilo come lo direbbe chi lo vive." },
  { key: "core", label: "Funzioni essenziali", ask: "Quali sono le tre cose senza cui il progetto non avrebbe senso?" },
];

const BY_TYPE: Record<string, Turn> = {
  webapp: { key: "first-screen", label: "Prima schermata", ask: "Cosa deve vedere e poter fare una persona appena entra nell'app?" },
  sito: { key: "goal", label: "Azione del visitatore", ask: "Qual è l'unica azione che un visitatore deve compiere sul sito?", suggestions: ["Contattarmi", "Prenotare", "Chiamare", "Iscriversi"] },
  ecommerce: { key: "catalog", label: "Catalogo iniziale", ask: "Quanti prodotti avrà il negozio al lancio, e che cosa li rende diversi da quelli degli altri?" },
  mobile: { key: "daily", label: "Uso quotidiano", ask: "Quante volte al giorno o alla settimana immagini che si apra l'app, e per fare cosa?" },
  automazione: { key: "trigger", label: "Quando parte", ask: "Che cosa fa partire l'automazione, e che risultato deve lasciare alla fine?" },
  estensione: { key: "pages", label: "Dove agisce", ask: "Su quali siti o pagine deve funzionare l'estensione?" },
};

const LAST: Turn = {
  key: "when",
  label: "Tempi",
  ask: "Entro quando vorresti una prima versione funzionante?",
  suggestions: ["Entro un mese", "Entro tre mesi", "Non ho fretta"],
};

export function script(answers: Answers): Turn[] {
  const t = typeof answers.type === "string" ? BY_TYPE[answers.type] : undefined;
  return [...COMMON, ...(t ? [t] : []), LAST];
}

let seq = 0;
const mid = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

function agent(text: string, suggestions?: string[]): ChatMessage {
  return { id: mid(), role: "agent", text, at: Date.now(), suggestions };
}

export function openingState(answers: Answers, month: string, used = 0): ChatState {
  const type = productTypeLabel(answers);
  const first = script(answers)[0];
  const intro = type
    ? `Ciao, sono il tuo agente. Ho letto le tue risposte: il tipo di prodotto è: ${type.toLowerCase()}. Quello che hai già indicato non te lo richiedo, lo trovi nella scheda a destra. Lo costruiamo insieme, una domanda alla volta.`
    : "Ciao, sono il tuo agente. Costruiamo insieme il tuo progetto, una domanda alla volta.";
  return {
    messages: [agent(intro), agent(first.ask, first.suggestions)],
    sheet: briefFields(answers),
    step: 0,
    used,
    month,
  };
}

// Registra la risposta dell'utente e prepara la domanda successiva.
export function reply(state: ChatState, answers: Answers, userText: string): ChatState {
  const turns = script(answers);
  const text = userText.trim();
  const user: ChatMessage = { id: mid(), role: "user", text, at: Date.now() };
  const current = turns[state.step];
  const sheet = current
    ? [...state.sheet.filter((f) => f.key !== current.key), { key: current.key, label: current.label, value: text.slice(0, 400), source: "chat" as const }]
    : state.sheet;
  const nextStep = Math.min(state.step + 1, turns.length);
  const next = turns[nextStep];
  const messages = [...state.messages.map((m) => ({ ...m, suggestions: undefined })), user];
  messages.push(
    next
      ? agent(next.ask, next.suggestions)
      : agent("Per ora ho quello che serve per una prima bozza. Puoi continuare a scrivermi: aggiungere dettagli, cambiare idea o chiedermi un parere su una scelta."),
  );
  return { ...state, messages, sheet, step: nextStep, used: state.used + 1 };
}

export function progress(state: ChatState, answers: Answers): { done: number; total: number } {
  const total = script(answers).length;
  return { done: Math.min(state.step, total), total };
}
