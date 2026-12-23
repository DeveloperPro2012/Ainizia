"use server";

import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { validateSiteAnswers } from "@/lib/site/questions";

export type LimitCode = "limit_projects";
type Fail = { ok: false; error: string; code?: LimitCode };

const NOT_LOGGED: Fail = { ok: false, error: "Devi accedere per salvare." };
const GENERIC: Fail = { ok: false, error: "Qualcosa non ha funzionato. Riprova." };

// Stesso trigger di limite del piano usato da createProjectFromBriefAction
// (src/app/actions/projects.ts): lo cattura allo stesso modo.
function limitFail(e: { message?: string } | null): Fail | null {
  if (e?.message?.includes("limit_projects")) return { ok: false, error: "Limite progetti raggiunto", code: "limit_projects" };
  return null;
}

function defaultSiteName(answers: Record<string, unknown>): string {
  const nome = typeof answers.nome === "string" ? answers.nome.trim() : "";
  if (nome) return nome.slice(0, 80);
  const d = new Date();
  return `Sito · ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

// Fine del questionario della landing page: nasce il progetto (product_type
// "sito", già esistente nel vincolo del database) pronto per lo style picker
// di /progetti/[id]/sito. Percorso indipendente da createProjectFromBriefAction
// (questionario tecnico generico): non lo tocca, non lo sostituisce.
export async function createSiteProjectAction(raw: unknown): Promise<{ ok: true; id: string } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const checked = validateSiteAnswers(raw);
  if (!checked.ok) return { ok: false, error: checked.error };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({ name: defaultSiteName(checked.answers), product_type: "sito", answers: checked.answers })
    .select("id")
    .single();
  if (error || !data) return limitFail(error) ?? GENERIC;
  revalidatePath("/progetti");
  return { ok: true, id: data.id as string };
}
