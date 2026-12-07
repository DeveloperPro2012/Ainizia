"use server";

import { currentPlan } from "@/lib/plan";
import { openSectionIds } from "@/lib/modules/gating";
import { IDEA_360 } from "@/lib/modules/idea-360";
import { buildScheda } from "@/lib/modules/scheda";
import type { Scheda } from "@/lib/modules/scheda";
import { answersTooBig, sanitizeAnswers } from "@/lib/modules/validate";

export type SchedaResult = { ok: true; scheda: Scheda } | { ok: false; error: string };

// Costruisce la Scheda dell'idea dalle risposte del browser. Le risposte si ricontrollano
// qui e il piano si legge dal server: a un utente Free si calcola solo l'anteprima,
// qualunque cosa il browser mandi.
export async function buildSchedaAction(raw: unknown, lang: unknown): Promise<SchedaResult> {
  if (lang !== "it" && lang !== "en") return { ok: false, error: "Lingua non valida" };
  const plan = await currentPlan();
  const answers = sanitizeAnswers(IDEA_360, raw, openSectionIds(IDEA_360, plan));
  if (answersTooBig(answers)) return { ok: false, error: "Risposte troppo grandi" };
  return { ok: true, scheda: buildScheda(IDEA_360, answers, lang, plan) };
}
