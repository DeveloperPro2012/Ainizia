import { visibleQuestions } from "../questions.ts";
import type { Answers as QuestionnaireAnswers } from "../questions.ts";
import type { Text } from "./types.ts";

// Le tappe del percorso, in ordine. Il percorso e' consigliato, mai obbligato.
export type Stage = {
  n: number;
  id: "idea" | "validation" | "brand" | "marketing" | "funnel" | "product" | "pitch";
  title: Text;
  desc: Text;
  // "active": si puo' aprire. "soon": in arrivo, non cliccabile.
  status: "active" | "soon";
  href?: string;
};

export const STAGES: Stage[] = [
  {
    n: 1,
    id: "idea",
    title: { it: "Idea a 360°", en: "Idea in the round" },
    desc: { it: "Domande per descrivere a fondo l'idea, il problema e il cliente. Alla fine nasce la Scheda dell'idea.", en: "Questions to describe the idea, the problem and the customer in depth. At the end the Idea sheet is produced." },
    status: "active",
    href: "/percorso/idea",
  },
  {
    n: 2,
    id: "validation",
    title: { it: "Analisi e validazione", en: "Analysis and validation" },
    desc: { it: "Verifica delle ipotesi con fonti collegate.", en: "Checking the hypotheses against linked sources." },
    status: "soon",
  },
  {
    n: 3,
    id: "brand",
    title: { it: "Brand e promessa", en: "Brand and promise" },
    desc: { it: "Nome, posizionamento, promessa e tono.", en: "Name, positioning, promise and tone." },
    status: "soon",
  },
  {
    n: 4,
    id: "marketing",
    title: { it: "Piano di marketing e contenuti", en: "Marketing and content plan" },
    desc: { it: "Piano dei contenuti, calendario e copioni.", en: "Content plan, calendar and scripts." },
    status: "soon",
  },
  {
    n: 5,
    id: "funnel",
    title: { it: "Funnel e landing page", en: "Funnel and landing page" },
    desc: { it: "Testi, design e sviluppo della pagina di arrivo.", en: "Copy, design and development of the landing page." },
    status: "soon",
  },
  {
    n: 6,
    id: "product",
    title: { it: "Prodotto", en: "Product" },
    desc: { it: "Il questionario tecnico: stack consigliato, prompt e passi per costruirlo.", en: "The technical questionnaire: recommended stack, prompts and steps to build it." },
    status: "active",
    href: "/percorso/prodotto",
  },
  {
    n: 7,
    id: "pitch",
    title: { it: "Pitch", en: "Pitch" },
    desc: { it: "Presentazione dell'idea a chi ascolta.", en: "Presenting the idea to an audience." },
    status: "soon",
  },
];

function hasValue(v: unknown): boolean {
  return typeof v === "string" ? v.trim() !== "" : Array.isArray(v) && v.length > 0;
}

// Avanzamento del questionario tecnico esistente (tappa 6), dalla bozza salvata nel browser.
export function productProgress(raw: unknown): number {
  const answers: QuestionnaireAnswers = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as QuestionnaireAnswers) : {};
  const visible = visibleQuestions(answers);
  if (!visible.length) return 0;
  const done = visible.filter((q) => hasValue(answers[q.id])).length;
  return Math.round((done / visible.length) * 100);
}

// Il blocco morbido: niente e' bloccato, ma chi apre il Prodotto senza aver finito la
// tappa 1 vede un avviso. "none" = tappa 1 mai iniziata; "partial" = iniziata, non conclusa.
export function ideaGate(ideaPercent: number): "ok" | "partial" | "none" {
  if (ideaPercent >= 100) return "ok";
  return ideaPercent <= 0 ? "none" : "partial";
}
