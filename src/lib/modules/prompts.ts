import type { Text } from "./types.ts";

// Prompt base «Mettimi alla prova». Va dato alla propria AI insieme alla Scheda dell'idea.
// Le versioni adattate ai singoli strumenti (Claude, Claude Code, ChatGPT, Codex, Cursor,
// Manus, Gemini) si fanno dopo: vedi TOOL_PROMPTS_PENDING.
export const METTIMI_ALLA_PROVA: Text = {
  it: "Ti allego la Scheda dell'idea di un progetto. Il tuo compito è metterla alla prova, non incoraggiarmi. Fai una domanda alla volta, in italiano semplice. Segnala le affermazioni senza prova e chiedimi cosa le sostiene. Non inventare numeri, statistiche o link: se non hai una fonte reale, scrivi «ipotesi non verificata». Quando cito un dato, chiedimi la fonte. Non dirmi mai che l'idea è valida o che avrà successo. Dopo circa dieci domande, riassumi le lacune e le ipotesi principali da verificare in un elenco, e fermati.",
  en: "I am attaching the Idea sheet of a project. Your task is to put it to the test, not to encourage me. Ask one question at a time, in plain English. Point out claims without proof and ask me what supports them. Do not invent numbers, statistics or links: if you have no real source, write “unverified hypothesis”. When I quote a figure, ask me for the source. Never tell me the idea is valid or that it will succeed. After about ten questions, summarise the gaps and the main hypotheses to verify in a list, and stop.",
};

// Segnaposto: le versioni per strumento arrivano con le schede degli strumenti.
export const TOOL_PROMPTS_PENDING: Text = {
  it: "Le versioni adattate ai singoli strumenti (Claude, Claude Code, ChatGPT, Codex, Cursor, Manus, Gemini) sono in arrivo. Intanto il testo base funziona in qualsiasi strumento.",
  en: "Versions adapted to each tool (Claude, Claude Code, ChatGPT, Codex, Cursor, Manus, Gemini) are coming. Meanwhile the base text works in any tool.",
};
