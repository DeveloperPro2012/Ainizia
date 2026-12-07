import type {
  Answer,
  Answers,
  BadgeKind,
  Condition,
  ModuleDef,
  Progress,
  Question,
  Section,
  SectionProgress,
} from "./types.ts";

export type Status = "answered" | "unknown" | "skipped" | "empty";

// Una risposta conta solo se ha un contenuto vero: un testo vuoto o una scelta
// fuori elenco non sono una risposta.
export function statusOf(q: Question, a: Answer | undefined): Status {
  if (!a) return "empty";
  if (a.status === "unknown") return "unknown";
  if (a.status === "skipped") return "skipped";
  switch (q.kind) {
    case "text":
      return typeof a.text === "string" && a.text.trim() ? "answered" : "empty";
    case "single":
      return typeof a.value === "string" && q.options?.some((o) => o.value === a.value) ? "answered" : "empty";
    case "multi":
      return Array.isArray(a.values) && a.values.some((v) => q.options?.some((o) => o.value === v)) ? "answered" : "empty";
    case "number":
    case "number-source":
      return typeof a.number === "number" && Number.isFinite(a.number) ? "answered" : "empty";
  }
}

export function conditionMet(c: Condition | undefined, answers: Answers, byId: Map<string, Question>): boolean {
  if (!c) return true;
  const target = byId.get(c.question);
  const a = answers[c.question];
  if (c.answered !== undefined) {
    const has = !!target && statusOf(target, a) === "answered";
    if (has !== c.answered) return false;
  }
  if (c.is) {
    if (!a || a.status !== "answered" || typeof a.value !== "string" || !c.is.includes(a.value)) return false;
  }
  if (c.isNot) {
    if (a && a.status === "answered" && typeof a.value === "string" && c.isNot.includes(a.value)) return false;
  }
  return true;
}

function indexOf(mod: ModuleDef): Map<string, Question> {
  const m = new Map<string, Question>();
  for (const s of mod.sections) for (const q of s.questions) m.set(q.id, q);
  return m;
}

// Le domande visibili di una sezione, in base alle risposte date fino a quel punto.
export function visibleQuestions(mod: ModuleDef, section: Section, answers: Answers): Question[] {
  const byId = indexOf(mod);
  return section.questions.filter((q) => conditionMet(q.visibleIf, answers, byId));
}

// L'elenco piatto di tutte le domande visibili, nell'ordine in cui si fanno.
// Con `sectionIds` si limita alle sezioni indicate (per esempio quelle aperte al piano).
export function visibleList(mod: ModuleDef, answers: Answers, sectionIds?: string[]): { section: Section; question: Question }[] {
  const out: { section: Section; question: Question }[] = [];
  for (const s of mod.sections) {
    if (sectionIds && !sectionIds.includes(s.id)) continue;
    for (const q of visibleQuestions(mod, s, answers)) out.push({ section: s, question: q });
  }
  return out;
}

function pct(n: number, total: number): number {
  return total === 0 ? 0 : Math.round((n / total) * 100);
}

export function sectionProgress(mod: ModuleDef, section: Section, answers: Answers): SectionProgress {
  const qs = visibleQuestions(mod, section, answers);
  let answered = 0;
  let unknown = 0;
  let skipped = 0;
  for (const q of qs) {
    const s = statusOf(q, answers[q.id]);
    if (s === "answered") answered++;
    else if (s === "unknown") unknown++;
    else if (s === "skipped") skipped++;
  }
  const done = answered + unknown;
  return { id: section.id, total: qs.length, answered, unknown, skipped, done, percent: pct(done, qs.length) };
}

export function getProgress(mod: ModuleDef, answers: Answers, sectionIds?: string[]): Progress {
  const sections = mod.sections
    .filter((s) => !sectionIds || sectionIds.includes(s.id))
    .map((s) => sectionProgress(mod, s, answers));
  const sum = (k: "total" | "answered" | "unknown" | "skipped" | "done") => sections.reduce((n, s) => n + s[k], 0);
  const total = sum("total");
  const done = sum("done");
  return {
    sections,
    total,
    answered: sum("answered"),
    unknown: sum("unknown"),
    skipped: sum("skipped"),
    done,
    percent: pct(done, total),
  };
}

// Il badge di un dato numerico. "Fonte verificata" non si assegna qui: arriva con il
// modulo 2, quando il link e' stato aperto e confermato. Una fonte indicata ma non
// verificata resta quindi "ipotesi non verificata".
export function badgeFor(q: Question, a: Answer | undefined): BadgeKind | null {
  if (statusOf(q, a) !== "answered") return null;
  if (q.kind !== "number" && q.kind !== "number-source") return null;
  // Zero conversazioni non e' un dato dell'utente: resta un'ipotesi.
  return q.userEvidence && (a?.number ?? 0) > 0 ? "user" : "hypothesis";
}

// Le sezioni aperte a un piano.
export function sectionsForPlan(mod: ModuleDef, plan: "free" | "pro"): { open: Section[]; locked: Section[] } {
  if (plan === "pro") return { open: mod.sections, locked: [] };
  return { open: mod.sections.filter((s) => s.free), locked: mod.sections.filter((s) => !s.free) };
}
