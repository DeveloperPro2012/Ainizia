import type { Answer, Answers, ModuleDef, Question } from "./types.ts";

export const MAX_TEXT = 2000;
export const MAX_SOURCE = 300;
export const MAX_NUMBER = 1e12;
// Il database accetta fino a 128 KB di risposte per modulo (41 domande da 2000 caratteri
// stanno dentro): il controllo e' qui, prima.
export const MAX_ANSWERS_BYTES = 131072;

// Rimuove i caratteri di controllo (tranne a capo e tabulazione) e gli spazi ai bordi.
function cleanText(v: unknown, max: number): string | undefined {
  if (typeof v !== "string") return undefined;
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!s) return undefined;
  return s.slice(0, max);
}

// Un link e' accettato solo se e' un indirizzo http o https. Non lo apriamo mai da qui.
export function cleanSource(v: unknown): string | undefined {
  const s = cleanText(v, MAX_SOURCE);
  if (!s) return undefined;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? s : undefined;
  } catch {
    return undefined;
  }
}

function cleanAnswer(q: Question, raw: unknown): Answer | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.status === "unknown" || r.status === "skipped") return { status: r.status };
  if (r.status !== "answered") return null;
  const a: Answer = { status: "answered" };
  if (q.kind === "text") {
    const text = cleanText(r.text, MAX_TEXT);
    if (!text) return null;
    a.text = text;
  } else if (q.kind === "single") {
    if (typeof r.value !== "string" || !q.options?.some((o) => o.value === r.value)) return null;
    a.value = r.value;
  } else if (q.kind === "multi") {
    if (!Array.isArray(r.values)) return null;
    const allowed = new Set(q.options?.map((o) => o.value));
    const values = [...new Set(r.values.filter((v): v is string => typeof v === "string" && allowed.has(v)))];
    if (!values.length) return null;
    a.values = values;
  } else {
    // Il numero e' la risposta; testo e fonte possono esserci anche prima che il numero sia scritto.
    if (typeof r.number === "number" && Number.isFinite(r.number) && r.number >= 0 && r.number <= MAX_NUMBER) a.number = r.number;
    if (q.withText) {
      const text = cleanText(r.text, MAX_TEXT);
      if (text) a.text = text;
    }
    if (q.kind === "number-source") {
      const source = cleanSource(r.source);
      if (source) a.source = source;
    }
    if (a.number === undefined && a.text === undefined && a.source === undefined) return null;
  }
  return a;
}

// Controlla le risposte arrivate dal browser. Tiene solo le domande che esistono, nelle
// sezioni consentite, con il tipo giusto e la lunghezza giusta. Il resto viene scartato.
export function sanitizeAnswers(mod: ModuleDef, raw: unknown, allowedSectionIds?: string[]): Answers {
  const out: Answers = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const r = raw as Record<string, unknown>;
  for (const s of mod.sections) {
    if (allowedSectionIds && !allowedSectionIds.includes(s.id)) continue;
    for (const q of s.questions) {
      if (!Object.prototype.hasOwnProperty.call(r, q.id)) continue;
      const a = cleanAnswer(q, r[q.id]);
      if (a) out[q.id] = a;
    }
  }
  return out;
}

export function answersTooBig(answers: Answers): boolean {
  return new TextEncoder().encode(JSON.stringify(answers)).length > MAX_ANSWERS_BYTES;
}
