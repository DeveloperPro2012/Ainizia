import { sanitizeAnswers } from "./validate.ts";
import type { Answers, ModuleDef } from "./types.ts";

// La bozza di un modulo resta nel browser, anche da ospite, come quella del questionario.
export const moduleDraftKey = (moduleId: string) => `ainizia-module-${moduleId}`;

export type ModuleDraft = { answers: Answers; at?: string };

// Unisce le risposte dell'account con la bozza del browser (per esempio quella fatta da
// ospite prima di registrarsi): per ogni domanda con una risposta nella bozza vince la
// bozza, le altre restano quelle dell'account. Nulla va perso.
export function mergeAnswers(remote: Answers, local: Answers): Answers {
  return { ...remote, ...local };
}

export function serializeDraft(draft: ModuleDraft): string {
  return JSON.stringify(draft);
}

// Legge una bozza salvata. Tutto cio' che non e' valido viene scartato: la bozza
// puo' essere vecchia, modificata a mano o rovinata.
export function parseDraft(mod: ModuleDef, raw: string | null, allowedSectionIds?: string[]): ModuleDraft {
  if (!raw) return { answers: {} };
  try {
    const d = JSON.parse(raw) as { answers?: unknown; at?: unknown };
    return {
      answers: sanitizeAnswers(mod, d.answers, allowedSectionIds),
      at: typeof d.at === "string" ? d.at : undefined,
    };
  } catch {
    return { answers: {} };
  }
}
