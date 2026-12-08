import { QUESTIONS, TYPE_LABELS, optionLabel, visibleQuestions } from "../questions.ts";
import type { Answers } from "../questions.ts";
import type { SheetField } from "./types.ts";

// Le risposte del questionario iniziale diventano le prime voci della scheda del progetto.
// Sono "fatti già noti": l'agente non li richiede.
export function briefFields(answers: Answers): SheetField[] {
  const out: SheetField[] = [];
  for (const q of visibleQuestions(answers)) {
    const v = answers[q.id];
    if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) continue;
    const value = Array.isArray(v) ? v.map((x) => optionLabel(q, x)).join(", ") : q.kind === "text" ? v : optionLabel(q, v);
    out.push({ key: q.id, label: q.text.replace(/\?$/, ""), value, source: "brief" });
  }
  return out;
}

export function productTypeLabel(answers: Answers): string | null {
  const t = answers.type;
  return typeof t === "string" ? (TYPE_LABELS[t] ?? t) : null;
}

export function hasBrief(answers: Answers | null | undefined): boolean {
  return !!answers && typeof answers.type === "string" && QUESTIONS.some((q) => q.id === "type");
}
