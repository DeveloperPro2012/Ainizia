"use server";

import { getUser } from "@/lib/auth";
import { currentPlan } from "@/lib/plan";
import { getProgress } from "@/lib/modules/engine";
import { openSectionIds } from "@/lib/modules/gating";
import { IDEA_360 } from "@/lib/modules/idea-360";
import { ensureProjectId, latestProjectId, modulesDbEnabled, readModule, writeModule } from "@/lib/modules-db";
import type { Answers } from "@/lib/modules/types";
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

export type ModuleSaveResult =
  | { ok: true }
  | { ok: false; code: "disabled" | "not_logged" | "no_project" | "too_big" | "unavailable" | "error" };
export type ModuleLoadResult =
  | { ok: true; answers: Answers }
  | { ok: false; code: "disabled" | "not_logged" | "no_project" | "unavailable" | "error" };

// Salva le risposte del modulo Idea nell'account. Con l'interruttore spento non fa nulla.
// Le risposte si ricontrollano qui e si salvano solo le sezioni del piano.
export async function saveModuleAction(raw: unknown): Promise<ModuleSaveResult> {
  if (!modulesDbEnabled()) return { ok: false, code: "disabled" };
  const user = await getUser();
  if (!user) return { ok: false, code: "not_logged" };
  const plan = await currentPlan();
  const open = openSectionIds(IDEA_360, plan);
  const answers = sanitizeAnswers(IDEA_360, raw, open);
  if (answersTooBig(answers)) return { ok: false, code: "too_big" };
  const projectId = await ensureProjectId();
  if (!projectId) return { ok: false, code: "no_project" };
  const outcome = await writeModule(projectId, IDEA_360.id, answers, getProgress(IDEA_360, answers, open).percent);
  return outcome === "ok" ? { ok: true } : { ok: false, code: outcome };
}

// Legge le risposte salvate nell'account. Con l'interruttore spento o la tabella assente
// risponde con un codice, mai con un errore: il browser continua con la bozza locale.
export async function loadModuleAction(): Promise<ModuleLoadResult> {
  if (!modulesDbEnabled()) return { ok: false, code: "disabled" };
  const user = await getUser();
  if (!user) return { ok: false, code: "not_logged" };
  const projectId = await latestProjectId();
  if (!projectId) return { ok: false, code: "no_project" };
  const res = await readModule(projectId, IDEA_360.id);
  if (res.outcome !== "ok") return { ok: false, code: res.outcome };
  const plan = await currentPlan();
  return { ok: true, answers: sanitizeAnswers(IDEA_360, res.answers, openSectionIds(IDEA_360, plan)) };
}
