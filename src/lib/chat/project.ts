import { createClient } from "@/lib/supabase/server";
import type { Answers } from "@/lib/questions";

// Il progetto su cui lavora la chat, e l'elenco dei progetti dell'utente (per il selettore).
// Legge con i permessi dell'utente: un progetto di altri non si trova.
export type ChatProjectData = { project: { id: string; name: string; answers: Answers }; projects: { id: string; name: string }[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function loadChatProject(id: string): Promise<ChatProjectData | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const [{ data: project }, { data: list }] = await Promise.all([
    supabase.from("projects").select("id, name, answers").eq("id", id).maybeSingle(),
    supabase.from("projects").select("id, name").order("updated_at", { ascending: false }).limit(100),
  ]);
  if (!project) return null;
  const answers = project.answers && typeof project.answers === "object" && !Array.isArray(project.answers) ? (project.answers as Answers) : {};
  return { project: { id: project.id as string, name: project.name as string, answers }, projects: (list ?? []) as { id: string; name: string }[] };
}

// Il progetto su cui si è lavorato per ultimo.
export async function latestProjectId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("id").order("updated_at", { ascending: false }).limit(1).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}
