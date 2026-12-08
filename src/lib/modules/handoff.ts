// Dal modulo Idea al questionario tecnico: la descrizione dell'idea (domanda a1) diventa il
// campo "Descrizione dell'idea" del questionario, cosi' non va riscritta. Funzione pura.
// Non sovrascrive mai una risposta gia' scritta nel questionario.
const MAX = 4000;

export function ideaToQuestionnaire(moduleAnswers: unknown, existing: unknown): Record<string, unknown> {
  const base: Record<string, unknown> = existing && typeof existing === "object" && !Array.isArray(existing) ? { ...(existing as Record<string, unknown>) } : {};
  const a1 = moduleAnswers && typeof moduleAnswers === "object" ? (moduleAnswers as Record<string, unknown>).a1 : undefined;
  const text = typeof a1 === "string" ? a1.trim().slice(0, MAX) : "";
  const current = typeof base.idea === "string" ? base.idea.trim() : "";
  if (text && !current) base.idea = text;
  return base;
}
