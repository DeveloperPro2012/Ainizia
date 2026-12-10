"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { generateReport } from "@/lib/generate-report";
import { buildFullMarkdown } from "@/lib/report";
import { TYPE_LABELS } from "@/lib/questions";
import type { Report } from "@/lib/report";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MAX_MARKDOWN_BYTES, TYPE_TO_DB, validateAnswers } from "@/lib/validate";

export type LimitCode = "limit_projects" | "limit_reports";
type Fail = { ok: false; error: string; code?: LimitCode };

// Il database rifiuta oltre il limite del piano: lo trasformiamo in un codice
// che il browser traduce in un messaggio chiaro.
function limitFail(e: { message?: string } | null): Fail | null {
  const m = e?.message ?? "";
  if (m.includes("limit_projects")) return { ok: false, error: "Limite progetti raggiunto", code: "limit_projects" };
  if (m.includes("limit_reports")) return { ok: false, error: "Limite report raggiunto", code: "limit_reports" };
  return null;
}
const NOT_LOGGED: Fail = { ok: false, error: "Devi accedere per salvare." };
const GENERIC: Fail = { ok: false, error: "Qualcosa non ha funzionato. Riprova." };

function defaultName(type: string) {
  const d = new Date();
  const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  return `${TYPE_LABELS[type] ?? "Progetto"} · ${date}`;
}

// Le risposte vengono sempre ricontrollate qui: il browser non e' fidato.
async function prepare(raw: unknown, prefix = "") {
  const checked = validateAnswers(raw, true);
  if (!checked.ok) return { fail: { ok: false, error: checked.error } as Fail };
  const type = String(checked.answers.type ?? "");
  const dbType = TYPE_TO_DB[type];
  if (!dbType) return { fail: { ok: false, error: "Tipo di prodotto non valido" } as Fail };
  const report = await generateReport(checked.answers);
  // Nel database va il testo completo con tutti i passi. Al cliente si mostra solo quello del suo piano.
  const storedMarkdown = prefix ? `${prefix}\n\n---\n\n${buildFullMarkdown(checked.answers)}` : buildFullMarkdown(checked.answers);
  if (new TextEncoder().encode(storedMarkdown).length > MAX_MARKDOWN_BYTES) {
    return { fail: { ok: false, error: "Report troppo grande" } as Fail };
  }
  return { answers: checked.answers, type, dbType, report, storedMarkdown };
}

// Crea un progetto dalle risposte (bozza del browser) e salva il primo report.
// Con `prefix` (il documento scritto dall'agente) il report salvato inizia da quel testo.
export async function saveProjectAction(raw: unknown, prefix = "", name = ""): Promise<{ ok: true; id: string } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const p = await prepare(raw, typeof prefix === "string" ? prefix.slice(0, 40000) : "");
  if ("fail" in p) return p.fail!;
  const title = typeof name === "string" ? name.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80) : "";
  const supabase = await createClient();
  // Chi ha gia' un progetto "solo idea" non ne crea un altro (il Free ne ha uno solo): quello
  // diventa il progetto vero, con il tipo e il primo report.
  const { data: idea } = await supabase
    .from("projects")
    .select("id")
    .eq("product_type", "idea")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (idea?.id) {
    const { error: upErr } = await supabase.rpc("add_report_version", {
      p_project: idea.id,
      p_type: p.dbType,
      p_answers: p.answers,
      p_markdown: p.storedMarkdown,
    });
    if (upErr) return limitFail(upErr) ?? GENERIC;
    await supabase.from("projects").update({ name: title || defaultName(p.type) }).eq("id", idea.id);
    revalidatePath("/progetti");
    return { ok: true, id: idea.id as string };
  }
  const { data: id, error } = await supabase.rpc("create_project_with_report", {
    p_name: title || defaultName(p.type),
    p_type: p.dbType,
    p_answers: p.answers,
    p_markdown: p.storedMarkdown,
  });
  if (error || !id) return limitFail(error) ?? GENERIC;
  revalidatePath("/progetti");
  return { ok: true, id: id as string };
}

// Fine del questionario: nasce il progetto (il contenitore del percorso con l'agente), senza report.
// Il limite di progetti del piano lo applica il database.
export async function createProjectFromBriefAction(raw: unknown): Promise<{ ok: true; id: string } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const checked = validateAnswers(raw, true);
  if (!checked.ok) return { ok: false, error: checked.error };
  const type = String(checked.answers.type ?? "");
  const dbType = TYPE_TO_DB[type];
  if (!dbType) return { ok: false, error: "Tipo di prodotto non valido" };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({ name: defaultName(type), product_type: dbType, answers: checked.answers })
    .select("id")
    .single();
  if (error || !data) return limitFail(error) ?? GENERIC;
  revalidatePath("/progetti");
  return { ok: true, id: data.id as string };
}

// Il pacchetto dello step Prodotto diventa il report del progetto (il progetto esiste già).
export async function savePackageToProjectAction(projectId: string, prefix: string, name = "", idea = ""): Promise<{ ok: true; id: string } | Fail> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  const supabase = await createClient();
  const { data: project } = await supabase.from("projects").select("id, answers").eq("id", projectId).maybeSingle();
  if (!project) return GENERIC;
  const base = project.answers && typeof project.answers === "object" ? (project.answers as Record<string, unknown>) : {};
  const withIdea = typeof idea === "string" && idea.trim() ? { ...base, idea: idea.slice(0, 2000) } : base;
  const p = await prepare(withIdea, typeof prefix === "string" ? prefix.slice(0, 40000) : "");
  if ("fail" in p) return p.fail!;
  const { error } = await supabase.rpc("add_report_version", {
    p_project: project.id,
    p_type: p.dbType,
    p_answers: p.answers,
    p_markdown: p.storedMarkdown,
  });
  if (error) return limitFail(error) ?? GENERIC;
  const title = typeof name === "string" ? name.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80) : "";
  if (title) await supabase.from("projects").update({ name: title }).eq("id", project.id);
  revalidatePath("/progetti");
  revalidatePath(`/progetti/${project.id}`);
  return { ok: true, id: project.id as string };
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
  const { error } = await supabase.rpc("add_report_version", {
    p_project: projectId,
    p_type: p.dbType,
    p_answers: p.answers,
    p_markdown: p.storedMarkdown,
  });
  if (error) return limitFail(error) ?? GENERIC;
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
  if (error || !copy) return limitFail(error) ?? GENERIC;
  revalidatePath("/progetti");
  return { ok: true, id: copy.id };
}

// Elimina l'account e, a cascata, profilo, progetti e report.
export async function deleteAccountAction(): Promise<Fail | never> {
  const user = await getUser();
  if (!user) return NOT_LOGGED;
  // Prima l'abbonamento Stripe: se non si riesce ad annullarlo, l'account
  // NON viene eliminato (mai un abbonamento attivo senza account).
  const admin = createAdminClient();
  const { data: sub } = await admin
    .from("subscriptions")
    .select("stripe_subscription_id, status")
    .eq("user_id", user.id)
    .maybeSingle();
  if (sub?.stripe_subscription_id && sub.status !== "canceled") {
    try {
      await getStripe().subscriptions.cancel(sub.stripe_subscription_id);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "resource_missing") {
        console.error("cancel subscription:", e instanceof Error ? e.message : e);
        return { ok: false, error: "Non riesco ad annullare l'abbonamento. L'account non è stato eliminato: riprova tra poco." };
      }
    }
  }
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return GENERIC;
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/?account=eliminato");
}
