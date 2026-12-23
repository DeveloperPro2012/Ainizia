import type { Answers, Question } from "@/lib/questions";
import type { SheetField } from "@/lib/chat/types";

// Questionario per la sola landing page (pivot del 22 dicembre, vedi
// docs/agente/STATO.md): sostituisce, per questo percorso, il questionario
// tecnico generico di src/lib/questions.ts, che resta intatto e raggiungibile
// a /questionario per gli altri tipi di prodotto.
// Stile e riferimento visivo si chiedono dopo, nello style picker di
// /progetti/[id]/sito: qui si raccolgono solo i fatti sull'attività.
export const SITE_QUESTIONS: Question[] = [
  {
    id: "nome",
    section: "La tua attività",
    text: "Come si chiama la tua attività?",
    kind: "text",
  },
  {
    id: "offerta",
    section: "La tua attività",
    text: "Cosa offri?",
    help: "Poche righe, con parole semplici: cosa fai, in pratica.",
    kind: "text",
  },
  {
    id: "target",
    section: "La tua attività",
    text: "A chi ti rivolgi?",
    kind: "text",
  },
  {
    id: "differenziatore",
    section: "La tua attività",
    text: "Perché un cliente dovrebbe scegliere te?",
    kind: "text",
    optional: true,
  },
  {
    id: "zona",
    section: "La tua attività",
    text: "In quale zona operi?",
    help: "Lascia vuoto se non conta, per esempio se lavori online.",
    kind: "text",
    optional: true,
  },
  {
    id: "contatti",
    section: "La tua attività",
    text: "Come possono contattarti?",
    help: "Scrivi telefono, WhatsApp e/o email reali: il sito userà solo questi. Se manca un contatto, resta un segnaposto invece di uno inventato.",
    kind: "text",
  },
];

function cleanValue(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function missingRequiredSite(answers: Answers): string[] {
  return SITE_QUESTIONS.filter((q) => !q.optional)
    .filter((q) => !cleanValue(answers[q.id]))
    .map((q) => q.id);
}

export function pruneSiteAnswers(answers: Answers): Answers {
  const clean: Answers = {};
  for (const q of SITE_QUESTIONS) {
    const v = cleanValue(answers[q.id]);
    if (v) clean[q.id] = v;
  }
  return clean;
}

const MAX_SITE_ANSWERS_BYTES = 8 * 1024;

export type CheckedSite = { ok: true; answers: Answers } | { ok: false; error: string };

// Controllo lato server delle risposte del questionario sito: solo le
// domande note qui sopra, solo testo, dimensioni contenute.
export function validateSiteAnswers(raw: unknown): CheckedSite {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Risposte non valide" };
  }
  if (new TextEncoder().encode(JSON.stringify(raw)).length > MAX_SITE_ANSWERS_BYTES) {
    return { ok: false, error: "Risposte troppo grandi" };
  }
  const byId = new Set(SITE_QUESTIONS.map((q) => q.id));
  const input: Answers = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!byId.has(k)) return { ok: false, error: `Domanda sconosciuta: ${k}` };
    if (typeof v !== "string" || v.length > 2000) return { ok: false, error: `Valore non valido: ${k}` };
    input[k] = v;
  }
  const answers = pruneSiteAnswers(input);
  if (missingRequiredSite(answers).length) return { ok: false, error: "Mancano risposte" };
  return { ok: true, answers };
}

// Le risposte di questo questionario diventano i fatti noti passati al
// generatore del sito (stesso ruolo di briefFields in lib/chat/brief.ts, ma
// per queste domande). Nessuna condizione da valutare: le domande sono
// sempre tutte le stesse.
export function siteBriefFields(answers: Answers): SheetField[] {
  const out: SheetField[] = [];
  for (const q of SITE_QUESTIONS) {
    const v = cleanValue(answers[q.id]);
    if (!v) continue;
    out.push({ key: q.id, label: q.text.replace(/\?$/, ""), value: v, source: "brief" });
  }
  return out;
}

// Un progetto creato dal questionario della sola landing page ha sempre
// almeno uno di questi campi; il questionario tecnico generico (lib/questions.ts)
// non usa mai questi id. Serve a /api/site/generate per scegliere quale dei
// due questionari ha generato project.answers, senza una colonna in più nel
// database.
export function isSiteQuestionnaire(answers: Answers): boolean {
  return ["offerta", "target", "contatti", "differenziatore", "zona"].some((k) => !!cleanValue(answers[k]));
}
