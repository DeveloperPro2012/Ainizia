import { badgeFor, sectionsForPlan, statusOf, visibleQuestions } from "./engine.ts";
import type { Answer, Answers, BadgeKind, Lang, ModuleDef, Plan, Question } from "./types.ts";

// La Scheda dell'idea: una funzione pura, con regole fisse. Nessuna AI, nessuna chiamata
// esterna. Descrive l'idea e le sue lacune; non la giudica e non da' punteggi di successo.

export type Gap = { id: string; section: string; label: string; reason: "unknown" | "skipped" | "empty" };
export type Hypothesis = { id: string; label: string; value: string; badge: BadgeKind; source?: string };

export type Scheda = {
  lang: Lang;
  plan: Plan;
  // Con il piano Free e' solo un'anteprima (sezione A).
  preview: boolean;
  summary: { label: string; value: string }[];
  // Per ogni sezione con almeno una risposta: quante domande hanno una risposta vera.
  clear: { section: string; answered: number; total: number }[];
  gaps: Gap[];
  hypotheses: Hypothesis[];
  completeness: { percent: number; answered: number; total: number };
  risks: string[];
  warnings: string[];
  nextStep: string;
  disclaimer: string;
  // Solo nell'anteprima: cosa e' riservato al Pro.
  lockedNote?: string;
  // Il testo da copiare. Vuoto nell'anteprima.
  markdown: string;
};

const BADGE_LABEL: Record<BadgeKind, { it: string; en: string }> = {
  hypothesis: { it: "Ipotesi non verificata", en: "Unverified hypothesis" },
  user: { it: "Dato dell'utente", en: "User data" },
  verified: { it: "Fonte verificata", en: "Verified source" },
};

// Cosa compare nella sintesi, nell'ordine: domanda e etichetta.
const SUMMARY: { id: string; label: { it: string; en: string } }[] = [
  { id: "a1", label: { it: "Idea", en: "Idea" } },
  { id: "a3", label: { it: "Tipo di attività", en: "Type of business" } },
  { id: "a5", label: { it: "A che punto è", en: "Stage" } },
  { id: "b1", label: { it: "Problema", en: "Problem" } },
  { id: "b2", label: { it: "Chi ha il problema", en: "Who has the problem" } },
  { id: "c1", label: { it: "Cliente", en: "Customer" } },
  { id: "d1", label: { it: "Soluzione", en: "Solution" } },
  { id: "f1", label: { it: "Come guadagna", en: "How it earns" } },
  { id: "f2", label: { it: "Prezzo ipotizzato", en: "Assumed price" } },
];

export const DISCLAIMER = {
  it: "Ainizia non può dire se un'idea sia valida né se avrà utenti. Questa scheda descrive l'idea e le sue lacune: non la valuta e non prevede risultati.",
  en: "Ainizia cannot say whether an idea is valid or whether it will have users. This sheet describes the idea and its gaps: it does not evaluate it and does not predict results.",
};

function formatAnswer(q: Question, a: Answer, lang: Lang): string {
  switch (q.kind) {
    case "text":
      return a.text ?? "";
    case "single":
      return q.options?.find((o) => o.value === a.value)?.label[lang] ?? "";
    case "multi":
      return (a.values ?? []).map((v) => q.options?.find((o) => o.value === v)?.label[lang] ?? "").filter(Boolean).join(", ");
    case "number":
    case "number-source": {
      const parts: string[] = [];
      if (a.number !== undefined) parts.push(q.unit ? `${a.number} ${q.unit[lang]}` : String(a.number));
      if (a.text) parts.push(a.text);
      return parts.join(" — ");
    }
  }
}

export function buildScheda(mod: ModuleDef, answers: Answers, lang: Lang, plan: Plan): Scheda {
  const s = (it: string, en: string) => (lang === "it" ? it : en);
  const { open } = sectionsForPlan(mod, plan);
  const openIds = open.map((x) => x.id);
  const preview = plan !== "pro";

  const byId = new Map<string, { q: Question; sectionTitle: string }>();
  const gaps: Gap[] = [];
  const clear: Scheda["clear"] = [];
  let total = 0;
  let answered = 0;

  for (const sec of open) {
    let secAnswered = 0;
    let secTotal = 0;
    for (const q of visibleQuestions(mod, sec, answers)) {
      byId.set(q.id, { q, sectionTitle: sec.title[lang] });
      total++;
      secTotal++;
      const st = statusOf(q, answers[q.id]);
      if (st === "answered") {
        answered++;
        secAnswered++;
      } else {
        gaps.push({ id: q.id, section: sec.title[lang], label: q.label[lang], reason: st === "unknown" ? "unknown" : st === "skipped" ? "skipped" : "empty" });
      }
    }
    if (secAnswered) clear.push({ section: sec.title[lang], answered: secAnswered, total: secTotal });
  }

  const value = (id: string): string | null => {
    const e = byId.get(id);
    const a = answers[id];
    if (!e || !a || statusOf(e.q, a) !== "answered") return null;
    return formatAnswer(e.q, a, lang);
  };

  const summary: Scheda["summary"] = [];
  for (const item of SUMMARY) {
    const v = value(item.id);
    if (v) summary.push({ label: item.label[lang], value: v });
  }

  // Ipotesi: ogni affermazione su mercato, clienti, prezzo e concorrenza resta
  // "ipotesi non verificata" finche' non c'e' una fonte controllata. Le conversazioni
  // dirette dell'utente sono "dato dell'utente".
  const hypotheses: Hypothesis[] = [];
  if (!preview) {
    for (const { q } of byId.values()) {
      if (!q.topic) continue;
      const a = answers[q.id];
      if (statusOf(q, a) !== "answered") continue;
      const h: Hypothesis = { id: q.id, label: q.label[lang], value: formatAnswer(q, a, lang), badge: badgeFor(q, a) ?? "hypothesis" };
      if (a.source) h.source = a.source;
      hypotheses.push(h);
    }
  }

  const risks: string[] = [];
  const warnings: string[] = [];
  if (!preview) {
    const h2 = value("h2");
    if (h2) risks.push(h2);
    const pro = s("consultare un professionista", "consult a professional");

    const h1 = answers.h1;
    if (h1?.status === "answered" && h1.value === "yes") {
      warnings.push(s(`Verranno trattati dati personali dei clienti: servono regole di privacy e misure di sicurezza. Per questo, ${pro}.`, `Customers' personal data will be handled: privacy rules and security measures are needed. For this, ${pro}.`));
    } else if (!h1 || h1.status !== "answered") {
      warnings.push(s(`Non è chiaro se verranno trattati dati personali dei clienti: è da verificare. In caso di dubbio ${pro}.`, `It is not clear whether customers' personal data will be handled: this is to be checked. When in doubt, ${pro}.`));
    }

    const e4 = value("e4")?.replace(/[.\s]+$/, "");
    if (e4) {
      warnings.push(s(`Regole, licenze o autorizzazioni indicate: «${e4}». Per verificarle, ${pro}.`, `Rules, licences or permits mentioned: “${e4}”. To check them, ${pro}.`));
    } else {
      warnings.push(s(`Regole, licenze e autorizzazioni non ancora esaminate. Per sapere se servono, ${pro}.`, `Rules, licences and permits not yet examined. To know whether any are needed, ${pro}.`));
    }
  }

  const percent = total === 0 ? 0 : Math.round((answered / total) * 100);

  const nextStep = preview
    ? s("Per la scheda completa e le altre sezioni è necessario il piano Pro.", "The full sheet and the other sections need the Pro plan.")
    : gaps.length > 0
      ? s(
          "Prima di passare alla Validazione (tappa 2, in arrivo), conviene colmare le lacune elencate o segnarle come da verificare. Intanto il prompt «Mettimi alla prova» aiuta a mettere in dubbio le ipotesi.",
          "Before moving on to Validation (step 2, coming soon), it helps to fill the listed gaps or mark them as to be verified. Meanwhile the “Put me to the test” prompt helps to question the hypotheses.",
        )
      : s(
          "Il passo successivo consigliato è la Validazione (tappa 2, in arrivo). Intanto il prompt «Mettimi alla prova» aiuta a mettere in dubbio le ipotesi.",
          "The recommended next step is Validation (step 2, coming soon). Meanwhile the “Put me to the test” prompt helps to question the hypotheses.",
        );

  const lockedNote = preview
    ? s(
        "Questa è un'anteprima: comprende solo la sezione A. Le sezioni B-H, le ipotesi da verificare, i rischi, gli avvisi e il testo da copiare sono inclusi nel piano Pro.",
        "This is a preview: it covers section A only. Sections B-H, the hypotheses to verify, the risks, the warnings and the text to copy are included in the Pro plan.",
      )
    : undefined;

  const scheda: Scheda = {
    lang,
    plan,
    preview,
    summary,
    clear,
    gaps,
    hypotheses,
    completeness: { percent, answered, total },
    risks,
    warnings,
    nextStep,
    disclaimer: DISCLAIMER[lang],
    lockedNote,
    markdown: "",
  };
  if (!preview) scheda.markdown = toMarkdown(scheda);
  return scheda;
}

const REASON: Record<Gap["reason"], { it: string; en: string }> = {
  unknown: { it: "«Non lo so»", en: "“I don't know”" },
  skipped: { it: "saltata", en: "skipped" },
  empty: { it: "senza risposta", en: "no answer" },
};

export function gapReason(r: Gap["reason"], lang: Lang): string {
  return REASON[r][lang];
}

export function badgeLabel(b: BadgeKind, lang: Lang): string {
  return BADGE_LABEL[b][lang];
}

export function toMarkdown(sc: Scheda): string {
  const s = (it: string, en: string) => (sc.lang === "it" ? it : en);
  const out: string[] = [];
  out.push(`# ${s("Scheda dell'idea", "Idea sheet")}`, "");

  out.push(`## ${s("Sintesi", "Summary")}`);
  if (sc.summary.length) for (const x of sc.summary) out.push(`- **${x.label}:** ${x.value}`);
  else out.push(s("- Nessuna risposta ancora.", "- No answers yet."));
  out.push("");

  out.push(`## ${s("Cosa è chiaro", "What is clear")}`);
  if (sc.clear.length) {
    for (const c of sc.clear) {
      const n = c.answered;
      out.push(`- **${c.section}:** ${s(`${n} ${n === 1 ? "risposta" : "risposte"} su ${c.total}`, `${n} ${n === 1 ? "answer" : "answers"} out of ${c.total}`)}`);
    }
  }
  else out.push(s("- Niente ancora.", "- Nothing yet."));
  out.push("");

  out.push(`## ${s("Lacune", "Gaps")}`);
  if (sc.gaps.length) for (const g of sc.gaps) out.push(`- ${g.label} (${gapReason(g.reason, sc.lang)})`);
  else out.push(s("- Nessuna lacuna.", "- No gaps."));
  out.push("");

  out.push(`## ${s("Ipotesi da verificare", "Hypotheses to verify")}`);
  if (sc.hypotheses.length) {
    for (const h of sc.hypotheses) {
      out.push(`- [${badgeLabel(h.badge, sc.lang)}] ${h.label}`, `  - ${s("Risposta", "Answer")}: ${h.value}`);
      if (h.source) out.push(`  - ${s("Fonte indicata", "Source given")}: ${h.source} (${s("da verificare", "to be verified")})`);
    }
  } else out.push(s("- Nessuna.", "- None."));
  out.push("");

  out.push(`## ${s("Indice di completezza", "Completeness index")}`);
  out.push(
    s(
      `${sc.completeness.percent}%: ${sc.completeness.answered} domande con risposta su ${sc.completeness.total}. Indica quanto è descritta l'idea, non è un giudizio.`,
      `${sc.completeness.percent}%: ${sc.completeness.answered} questions answered out of ${sc.completeness.total}. It shows how fully the idea is described, not a verdict.`,
    ),
    "",
  );

  out.push(`## ${s("Rischi indicati e avvisi", "Risks mentioned and warnings")}`);
  if (sc.risks.length) for (const r of sc.risks) out.push(`- ${s("Rischio indicato", "Risk mentioned")}: ${r}`);
  for (const w of sc.warnings) out.push(`- ${w}`);
  if (!sc.risks.length && !sc.warnings.length) out.push(s("- Nessuno.", "- None."));
  out.push("");

  out.push(`## ${s("Prossimo passo", "Next step")}`, sc.nextStep, "");
  out.push(`> ${sc.disclaimer}`, "");
  return out.join("\n");
}
