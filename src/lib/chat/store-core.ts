import type { ChatMessage, SheetField } from "./types.ts";
import { getStep, type StepId } from "./steps.ts";

// Pulizia dei dati della chat prima di salvarli nell'account. Il browser non è fidato.
const clip = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, n);

export const MAX_STORED_MESSAGES = 80;

export function cleanStoredMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatMessage[] = [];
  for (const m of raw.slice(-MAX_STORED_MESSAGES)) {
    const o = (m ?? {}) as Partial<ChatMessage>;
    if (o.role !== "user" && o.role !== "agent") continue;
    const text = clip(o.text, 6000);
    if (!text.trim()) continue;
    const msg: ChatMessage = { id: clip(o.id, 40) || `m${out.length}`, role: o.role, text, at: typeof o.at === "number" && Number.isFinite(o.at) ? o.at : 0 };
    if (Array.isArray(o.suggestions)) {
      const sug = o.suggestions.map((x) => clip(x, 60)).filter(Boolean).slice(0, 4);
      if (sug.length) msg.suggestions = sug;
    }
    out.push(msg);
  }
  return out;
}

export function cleanStoredSheet(raw: unknown): SheetField[] {
  if (!Array.isArray(raw)) return [];
  const out: SheetField[] = [];
  const seen = new Set<string>();
  for (const f of raw.slice(0, 60)) {
    const o = (f ?? {}) as Partial<SheetField>;
    const key = clip(o.key, 40);
    const label = clip(o.label, 80);
    const value = clip(o.value, 400);
    if (!key || !label || !value || seen.has(key)) continue;
    seen.add(key);
    out.push({ key, label, value, source: o.source === "brief" ? "brief" : "chat" });
  }
  return out;
}

export function cleanStepId(raw: unknown): StepId | null {
  return getStep(raw)?.id ?? null;
}

export type DocInput = { name: string; document: string; technical: string };

export function cleanDocument(raw: unknown): DocInput | null {
  const o = (raw ?? {}) as Partial<DocInput>;
  const name = clip(o.name, 80).trim();
  const document = clip(o.document, 40000).trim();
  const technical = clip(o.technical, 200000);
  return name && document.length >= 100 ? { name, document, technical } : null;
}
