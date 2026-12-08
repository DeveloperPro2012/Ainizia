import { createClient } from "./supabase/server";
import type { Answers } from "./modules/types";

// Salvataggio dei moduli nell'account. Spento finche' MODULES_DB_ENABLED non e' "true":
// con l'interruttore spento il sito usa solo il salvataggio nel browser.
export function modulesDbEnabled(): boolean {
  return process.env.MODULES_DB_ENABLED === "true";
}

export type DbOutcome = "ok" | "unavailable" | "error";

// La tabella puo' non esistere ancora (migrazione non applicata): non e' un errore del sito.
function isMissingTable(e: { code?: string; message?: string } | null): boolean {
  if (!e) return false;
  return e.code === "42P01" || e.code === "PGRST205" || /project_modules/.test(e.message ?? "");
}

// Il progetto a cui si collegano i moduli: l'ultimo modificato. Un progetto ha una scheda dell'idea.
export async function latestProjectId(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("projects").select("id").order("updated_at", { ascending: false }).limit(1).maybeSingle();
    return data?.id ?? null;
  } catch {
    return null;
  }
}

// Il progetto per i moduli: l'ultimo modificato; se non ce n'e' nessuno, ne nasce uno "solo idea".
// Il questionario tecnico lo trasforma poi in un progetto vero (vedi saveProjectAction).
export async function ensureProjectId(): Promise<string | null> {
  const existing = await latestProjectId();
  if (existing) return existing;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("projects").insert({ name: "La mia idea", product_type: "idea", answers: {} }).select("id").single();
    return error ? null : (data?.id ?? null);
  } catch {
    return null;
  }
}

export async function readModule(projectId: string, key: string): Promise<{ outcome: DbOutcome; answers: unknown }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("project_modules").select("answers").eq("project_id", projectId).eq("module_key", key).maybeSingle();
    if (error) return { outcome: isMissingTable(error) ? "unavailable" : "error", answers: null };
    return { outcome: "ok", answers: data?.answers ?? null };
  } catch {
    return { outcome: "error", answers: null };
  }
}

export async function writeModule(projectId: string, key: string, answers: Answers, progress: number): Promise<DbOutcome> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("project_modules")
      .upsert({ project_id: projectId, module_key: key, answers, progress }, { onConflict: "project_id,module_key" });
    if (error) return isMissingTable(error) ? "unavailable" : "error";
    return "ok";
  } catch {
    return "error";
  }
}
