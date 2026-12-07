"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { generateReport } from "@/lib/generate-report";
import { TYPE_LABELS } from "@/lib/questions";
import type { Report } from "@/lib/report";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MAX_MARKDOWN_BYTES, TYPE_TO_DB, validateAnswers } from "@/lib/validate";

type Fail = { ok: false; error: string };
const NOT_LOGGED: Fail = { ok: false, error: "Devi accedere per salvare." };
const GENERIC: Fail = { ok: false, error: "Qualcosa non ha funzionato. Riprova." };

function defaultName(type: string) {
  const d = new Date();
  const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  return `${TYPE_LABELS[type] ?? "Progetto"} · ${date}`;
}

// Le risposte vengono sempre ricontrollate qui: il browser non e' fidato.
async function prepare(raw: unknown) {
  const checked = validateAnswers(raw, true);
  if (!checked.ok) return { fail: { ok: false, error: checked.error } as Fail };
  const type = String(checked.answers.type ?? "");
  const dbType = TYPE_TO_DB[type];
  if (!dbType) return { fail: { ok: false, error: "Tipo di prodotto non valido" } as Fail };
  const report = await generateReport(checked.answers);
  if (new TextEncoder().encode(report.markdown).length > MAX_MARKDOWN_BYTES) {
    return { fail: { ok: false, error: "Report troppo grande" } as Fail };
  }
  return { answers: checked.answers, type, dbType, report };
}

// Crea un progetto dalle risposte (bozza del browser) e salva il primo report.
export async function saveProjectAction(raw: unknown): Promise<{ ok: true; id: string } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const p = await prepare(raw);
  if ("fail" in p) return p.fail!;
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .insert({ name: defaultName(p.type), product_type: p.dbType, answers: p.answers })
    .select("id")
    .single();
  if (error || !project) return GENERIC;
  const { error: e2 } = await supabase
    .from("reports")
    .insert({ project_id: project.id, markdown: p.report.markdown, answers: p.answers });
  if (e2) return GENERIC;
  revalidatePath("/progetti");
  return { ok: true, id: project.id };
}

// Nuova versione: aggiorna le risposte del progetto e aggiunge un report datato.
export async function saveVersionAction(
  projectId: string,
  raw: unknown,
): Promise<{ ok: true; report: Report } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const p = await prepare(raw);
  if ("fail" in p) return p.fail!;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update({ product_type: p.dbType, answers: p.answers })
    .eq("id", projectId)
    .select("id")
    .single();
  if (error || !data) return GENERIC;
  const { error: e2 } = await supabase
    .from("reports")
    .insert({ project_id: projectId, markdown: p.report.markdown, answers: p.answers });
  if (e2) return GENERIC;
  revalidatePath("/progetti");
  revalidatePath(`/progetti/${projectId}`);
  return { ok: true, report: p.report };
}

export async function renameProjectAction(projectId: string, name: string): Promise<{ ok: true } | Fail> {
  const clean = String(name ?? "").trim();
  if (clean.length < 1 || clean.length > 120) return { ok: false, error: "Il nome deve avere da 1 a 120 caratteri." };
  const supabase = await createClient();
  const { error } = await supabase.from("projects").update({ name: clean }).eq("id", projectId);
  if (error) return GENERIC;
  revalidatePath("/progetti");
  revalidatePath(`/progetti/${projectId}`);
  return { ok: true };
}

export async function deleteProjectAction(projectId: string): Promise<{ ok: true } | Fail> {
  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) return GENERIC;
  revalidatePath("/progetti");
  return { ok: true };
}

// Ripartire da un progetto: copia le risposte in un nuovo progetto.
export async function restartFromAction(projectId: string): Promise<{ ok: true; id: string } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const supabase = await createClient();
  const { data: src } = await supabase
    .from("projects")
    .select("name, product_type, answers")
    .eq("id", projectId)
    .single();
  if (!src) return GENERIC;
  const { data: copy, error } = await supabase
    .from("projects")
    .insert({ name: `Copia di ${src.name}`.slice(0, 120), product_type: src.product_type, answers: src.answers })
    .select("id")
    .single();
  if (error || !copy) return GENERIC;
  revalidatePath("/progetti");
  return { ok: true, id: copy.id };
}

// Elimina l'account e, a cascata, profilo, progetti e report.
export async function deleteAccountAction(): Promise<Fail | never> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return GENERIC;
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/?account=eliminato");
}
