"use server";

import { chatUser, dbEnabled } from "@/lib/chat/guard";
import { checkSiteHtml, titleOf } from "@/lib/site/html";
import { addReport, getPublished, getVersion, ownedProject, publishSite, unpublishSite, type Published } from "@/lib/site/store";
import { cleanSlug } from "@/lib/site/style";

// Azioni sul sito di un progetto. Si scrive solo da qui o dalla route di generazione (service role),
// dopo aver controllato accesso, dispositivo, consenso e che il progetto sia dell'utente.
type Fail = { ok: false; error: string };
const FAIL: Fail = { ok: false, error: "Qualcosa non ha funzionato. Riprova." };

const publishingOn = () => process.env.SITES_PUBLISH_ENABLED === "true";

export async function loadVersionAction(projectId: string, versionId: string): Promise<{ ok: true; id: string; version: number; html: string } | Fail> {
  if (!dbEnabled()) return FAIL;
  const user = await chatUser();
  const project = user ? await ownedProject(user.id, projectId) : null;
  if (!user || !project) return FAIL;
  const v = await getVersion(project.id, versionId);
  return v ? { ok: true, id: v.id, version: v.version, html: v.html } : FAIL;
}

export async function publishSiteAction(projectId: string, versionId: string, rawSlug: string): Promise<{ ok: true; slug: string } | Fail> {
  if (!publishingOn()) return { ok: false, error: "La pubblicazione non è ancora attiva." };
  if (!dbEnabled()) return FAIL;
  const user = await chatUser();
  const project = user ? await ownedProject(user.id, projectId) : null;
  if (!user || !project) return FAIL;
  const slug = cleanSlug(rawSlug);
  if (!slug) return { ok: false, error: "L'indirizzo deve avere 3-30 caratteri: lettere minuscole, numeri e trattini singoli, e non può essere un nome riservato." };
  const v = await getVersion(project.id, versionId);
  if (!v) return FAIL;
  // Si ricontrolla il codice prima di metterlo online, anche se è già stato controllato alla scrittura.
  const checked = checkSiteHtml(v.html);
  if (!checked.ok) return { ok: false, error: "Questa versione non si può pubblicare." };
  const res = await publishSite(user.id, project.id, slug, checked.html, titleOf(checked.html));
  return res.ok ? { ok: true, slug } : res;
}

export async function unpublishSiteAction(projectId: string): Promise<{ ok: true } | Fail> {
  if (!dbEnabled()) return FAIL;
  const user = await chatUser();
  const project = user ? await ownedProject(user.id, projectId) : null;
  if (!user || !project) return FAIL;
  return (await unpublishSite(project.id)) ? { ok: true } : FAIL;
}

export async function loadPublishedAction(projectId: string): Promise<Published | null> {
  if (!dbEnabled()) return null;
  const user = await chatUser();
  const project = user ? await ownedProject(user.id, projectId) : null;
  return user && project ? getPublished(project.id) : null;
}

// Segnalazione di una pagina pubblicata: aperta a chiunque (anche senza account), con un tetto per pagina.
export async function reportSiteAction(slug: string, reason: string, honeypot = ""): Promise<{ ok: true } | Fail> {
  if (honeypot) return { ok: true }; // un robot ha compilato il campo nascosto: si finge di accettare
  if (!dbEnabled()) return FAIL;
  const s = cleanSlug(slug);
  const r = typeof reason === "string" ? reason.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim() : "";
  if (!s || r.length < 3) return { ok: false, error: "Scrivi in poche parole cosa non va." };
  return (await addReport(s, r)) ? { ok: true } : FAIL;
}
