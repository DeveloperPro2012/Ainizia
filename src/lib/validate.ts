import { QUESTIONS, missingRequired, pruneAnswers } from "./questions";
import type { Answers } from "./questions";

// Tipo di prodotto: valore del questionario <-> codice salvato nel database.
export const TYPE_TO_DB: Record<string, string> = {
  sito: "sito",
  webapp: "webapp",
  ecommerce: "ecom",
  mobile: "mobile",
  automazione: "auto",
  estensione: "ext",
};
export const DB_TO_TYPE: Record<string, string> = Object.fromEntries(
  Object.entries(TYPE_TO_DB).map(([k, v]) => [v, k]),
);

export const MAX_ANSWERS_BYTES = 50 * 1024;
export const MAX_MARKDOWN_BYTES = 200 * 1024;

export type Checked =
  | { ok: true; answers: Answers }
  | { ok: false; error: string; missing?: string[] };

// Controlla le risposte arrivate dal browser: solo domande note, solo valori
// ammessi, dimensioni contenute. Con complete=true devono esserci tutte le
// risposte obbligatorie (serve per generare il report).
export function validateAnswers(raw: unknown, complete: boolean): Checked {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Risposte non valide" };
  }
  if (new TextEncoder().encode(JSON.stringify(raw)).length > MAX_ANSWERS_BYTES) {
    return { ok: false, error: "Risposte troppo grandi" };
  }
  const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
  const input: Answers = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const q = byId.get(k);
    if (!q) return { ok: false, error: `Domanda sconosciuta: ${k}` };
    const allowed = new Set(q.options?.map((o) => o.value) ?? []);
    if (q.kind === "text") {
      if (typeof v !== "string" || v.length > 4000) return { ok: false, error: `Valore non valido: ${k}` };
      input[k] = v;
    } else if (q.kind === "single") {
      if (typeof v !== "string" || !allowed.has(v)) return { ok: false, error: `Valore non valido: ${k}` };
      input[k] = v;
    } else {
      if (!Array.isArray(v) || v.length > allowed.size || new Set(v).size !== v.length || !v.every((x) => typeof x === "string" && allowed.has(x))) {
        return { ok: false, error: `Valore non valido: ${k}` };
      }
      input[k] = v as string[];
    }
  }
  const answers = pruneAnswers(input);
  if (complete) {
    const missing = missingRequired(answers);
    if (missing.length) return { ok: false, error: "Mancano risposte", missing };
  }
  return { ok: true, answers };
}
