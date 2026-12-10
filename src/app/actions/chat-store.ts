"use server";

import { cleanDocument, cleanStepId, cleanStoredMessages, cleanStoredSheet } from "@/lib/chat/store-core";
import { chatUser, dbEnabled } from "@/lib/chat/guard";
import { monthKey } from "@/lib/chat/limits";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ChatMessage, SheetField } from "@/lib/chat/types";

// Salvataggio della chat nell'account. Si scrive solo da qui (service role), dopo aver controllato
// accesso, dispositivo e consenso: l'utente non può scrivere dati o conteggi da solo.
// Se CHAT_DB_ENABLED non è "true" restituisce "disattivato" e la chat resta nel browser.
export type Off = { ok: false; off: true };
const OFF: Off = { ok: false, off: true };
const FAIL = { ok: false as const, off: false as const, error: "Qualcosa non ha funzionato. Riprova." };
const MAX_DOCS = 30;

export async function loadStepAction(step: string): Promise<{ ok: true; messages: ChatMessage[]; sheet: SheetField[] | null } | Off | typeof FAIL> {
  if (!dbEnabled()) return OFF;
  const id = cleanStepId(step);
  const user = await chatUser();
  if (!id || !user) return FAIL;
  const { data, error } = await createAdminClient().from("chat_conversations").select("messages, sheet").eq("user_id", user.id).eq("step", id).maybeSingle();
  if (error) return FAIL;
  return { ok: true, messages: cleanStoredMessages(data?.messages), sheet: data ? cleanStoredSheet(data.sheet) : null };
}

export async function saveStepAction(step: string, state: { messages?: unknown; sheet?: unknown }): Promise<{ ok: true } | Off | typeof FAIL> {
  if (!dbEnabled()) return OFF;
  const id = cleanStepId(step);
  const user = await chatUser();
  if (!id || !user) return FAIL;
  const messages = cleanStoredMessages(state?.messages);
  if (!messages.length) return FAIL;
  const { error } = await createAdminClient()
    .from("chat_conversations")
    .upsert({ user_id: user.id, step: id, messages, sheet: cleanStoredSheet(state?.sheet) }, { onConflict: "user_id,step" });
  return error ? FAIL : { ok: true };
}

// Cosa si è deciso negli altri step: serve all'agente come contesto.
export async function loadContextAction(except: string): Promise<{ step: string; fields: { label: string; value: string }[] }[]> {
  if (!dbEnabled()) return [];
  const user = await chatUser();
  if (!user) return [];
  const { data } = await createAdminClient().from("chat_conversations").select("step, sheet").eq("user_id", user.id);
  return (data ?? [])
    .filter((r) => r.step !== except)
    .map((r) => ({ step: r.step as string, fields: cleanStoredSheet(r.sheet).filter((f) => f.source === "chat").map((f) => ({ label: f.label, value: f.value })) }))
    .filter((r) => r.fields.length);
}

// Messaggi usati nel mese corrente (per il contatore).
export async function loadUsedAction(): Promise<number | null> {
  if (!dbEnabled()) return null;
  const user = await chatUser();
  if (!user) return null;
  const month = `${monthKey()}-01`;
  const { data } = await createAdminClient().from("chat_usage").select("messages").eq("user_id", user.id).eq("month", month).maybeSingle();
  return data?.messages ?? 0;
}

export type DocRow = { id: string; step: string; name: string; document: string; technical: string; created_at: string };

export async function saveDocumentAction(step: string, raw: unknown): Promise<{ ok: true; id: string } | Off | typeof FAIL | { ok: false; off: false; error: string }> {
  if (!dbEnabled()) return OFF;
  const id = cleanStepId(step);
  const doc = cleanDocument(raw);
  const user = await chatUser();
  if (!id || !doc || !user) return FAIL;
  const admin = createAdminClient();
  const { count } = await admin.from("chat_documents").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) >= MAX_DOCS) return { ok: false, off: false, error: `Hai già ${MAX_DOCS} documenti salvati. Cancellane qualcuno per salvarne un altro.` };
  const { data, error } = await admin.from("chat_documents").insert({ user_id: user.id, step: id, ...doc }).select("id").single();
  return error || !data ? FAIL : { ok: true, id: data.id as string };
}

export async function listDocumentsAction(): Promise<{ ok: true; docs: DocRow[] } | Off | typeof FAIL> {
  if (!dbEnabled()) return OFF;
  const user = await chatUser();
  if (!user) return FAIL;
  const { data, error } = await createAdminClient()
    .from("chat_documents")
    .select("id, step, name, document, technical, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(MAX_DOCS);
  return error ? FAIL : { ok: true, docs: (data ?? []) as DocRow[] };
}

export async function deleteDocumentAction(docId: string): Promise<{ ok: true } | Off | typeof FAIL> {
  if (!dbEnabled()) return OFF;
  const user = await chatUser();
  if (!user || typeof docId !== "string" || !/^[0-9a-f-]{36}$/i.test(docId)) return FAIL;
  const { error } = await createAdminClient().from("chat_documents").delete().eq("id", docId).eq("user_id", user.id);
  return error ? FAIL : { ok: true };
}
