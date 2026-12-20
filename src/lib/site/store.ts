import { createAdminClient } from "@/lib/supabase/admin";
import type { Answers } from "@/lib/questions";
import { cleanStyle, type SiteStyle } from "./style";

// Dati dei siti: sempre con la service role, dopo aver controllato che il progetto sia dell'utente.
// Solo codice server (non importare da componenti "use client").

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const KEEP_VERSIONS = 15;

export type VersionMeta = { id: string; version: number; note: string; created_at: string };
export type Published = { slug: string; title: string; active: boolean; published_at: string };

export async function ownedProject(userId: string, projectId: unknown): Promise<{ id: string; name: string; answers: Answers } | null> {
  if (typeof projectId !== "string" || !UUID.test(projectId)) return null;
  const { data } = await createAdminClient().from("projects").select("id, name, answers").eq("id", projectId).eq("user_id", userId).maybeSingle();
  if (!data) return null;
  const answers = data.answers && typeof data.answers === "object" && !Array.isArray(data.answers) ? (data.answers as Answers) : {};
  return { id: data.id as string, name: data.name as string, answers };
}

export async function listVersions(projectId: string): Promise<VersionMeta[]> {
  const { data } = await createAdminClient().from("project_sites").select("id, version, note, created_at").eq("project_id", projectId).order("version", { ascending: false }).limit(KEEP_VERSIONS);
  return (data ?? []) as VersionMeta[];
}

export async function getVersion(projectId: string, versionId: unknown): Promise<{ id: string; version: number; html: string; style: SiteStyle } | null> {
  if (typeof versionId !== "string" || !UUID.test(versionId)) return null;
  const { data } = await createAdminClient().from("project_sites").select("id, version, html, style").eq("project_id", projectId).eq("id", versionId).maybeSingle();
  return data ? { id: data.id as string, version: data.version as number, html: data.html as string, style: cleanStyle(data.style) } : null;
}

export async function latestVersion(projectId: string): Promise<{ id: string; version: number; html: string; style: SiteStyle } | null> {
  const { data } = await createAdminClient().from("project_sites").select("id, version, html, style").eq("project_id", projectId).order("version", { ascending: false }).limit(1).maybeSingle();
  return data ? { id: data.id as string, version: data.version as number, html: data.html as string, style: cleanStyle(data.style) } : null;
}

// Salva una nuova versione (numero successivo) e tiene solo le ultime KEEP_VERSIONS.
export async function saveVersion(userId: string, projectId: string, html: string, style: SiteStyle, note: string): Promise<{ id: string; version: number } | null> {
  const admin = createAdminClient();
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: last } = await admin.from("project_sites").select("version").eq("project_id", projectId).order("version", { ascending: false }).limit(1).maybeSingle();
    const version = ((last?.version as number | undefined) ?? 0) + 1;
    const { data, error } = await admin.from("project_sites").insert({ user_id: userId, project_id: projectId, version, html, style, note: note.slice(0, 400) }).select("id, version").single();
    if (!error && data) {
      const drop = version - KEEP_VERSIONS;
      if (drop > 0) await admin.from("project_sites").delete().eq("project_id", projectId).lte("version", drop);
      return { id: data.id as string, version: data.version as number };
    }
    // Due richieste insieme sullo stesso numero: si riprova con il successivo.
    if (error?.code !== "23505") return null;
  }
  return null;
}

export async function getPublished(projectId: string): Promise<Published | null> {
  const { data } = await createAdminClient().from("published_sites").select("slug, title, active, published_at").eq("project_id", projectId).maybeSingle();
  return (data as Published | null) ?? null;
}

export async function publishSite(userId: string, projectId: string, slug: string, html: string, title: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  const { data: taken } = await admin.from("published_sites").select("project_id").eq("slug", slug).maybeSingle();
  if (taken && taken.project_id !== projectId) return { ok: false, error: "Questo indirizzo è già preso. Scegline un altro." };
  // Se il progetto aveva un altro indirizzo, si libera.
  await admin.from("published_sites").delete().eq("project_id", projectId).neq("slug", slug);
  const { error } = await admin.from("published_sites").upsert({ slug, user_id: userId, project_id: projectId, html, title, active: true }, { onConflict: "slug" });
  return error ? { ok: false, error: "Non sono riuscito a pubblicare. Riprova." } : { ok: true };
}

export async function unpublishSite(projectId: string): Promise<boolean> {
  const { error } = await createAdminClient().from("published_sites").delete().eq("project_id", projectId);
  return !error;
}

export async function loadPublishedHtml(slug: string): Promise<{ html: string; title: string } | null> {
  const { data } = await createAdminClient().from("published_sites").select("html, title, active").eq("slug", slug).maybeSingle();
  return data && data.active ? { html: data.html as string, title: data.title as string } : null;
}

// Segnalazione di un visitatore. Tetto per sito, per non riempire la tabella.
export async function addReport(slug: string, reason: string): Promise<boolean> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await admin.from("site_reports").select("id", { count: "exact", head: true }).eq("slug", slug).gte("created_at", since);
  if ((count ?? 0) >= 30) return true;
  const { error } = await admin.from("site_reports").insert({ slug, reason: reason.slice(0, 600) });
  return !error;
}

// Le tabelle esistono? Finché la migrazione non è applicata non si genera nulla (e non si spende).
export async function sitesReady(): Promise<boolean> {
  const { error } = await createAdminClient().from("project_sites").select("id", { head: true, count: "exact" }).limit(1);
  return !error;
}
