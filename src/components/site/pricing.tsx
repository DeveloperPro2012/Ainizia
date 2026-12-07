"use client";

import { useState } from "react";
import type { L } from "./data";
import { Reveal, useL, useSite } from "./ui";

// Da completare: finche' e' vuoto, il pulsante "Contattaci" resta spento.
export const CONTACT_EMAIL = ""; // [EMAIL DA INSERIRE]
export const VAT_NOTE = "[IVA DA VERIFICARE CON IL COMMERCIALISTA]";

const SOON: L = { it: "in arrivo", en: "coming soon" };
const t = (it: string, en: string): L => ({ it, en });

// Spiegazioni mostrate nel ? (al passaggio del mouse).
export const HINTS: Record<string, L> = {
  report: t(
    "Il documento che ricevi alla fine del questionario. Dice cosa costruire e contiene le istruzioni da incollare nel tuo Agent.",
    "The document you get at the end of the questionnaire. It says what to build and holds the instructions to paste into your Agent.",
  ),
  stack: t(
    "L'elenco dei programmi e servizi che servono per far funzionare il tuo prodotto, per esempio dove salvare i dati e come incassare i pagamenti.",
    "The list of programs and services your product needs to work, for example where to store data and how to take payments.",
  ),
  saved: t(
    "Le tue risposte e il tuo report restano nel tuo account. Quando torni, li ritrovi.",
    "Your answers and report stay in your account. When you come back, they are there.",
  ),
  history: t(
    "L'elenco di tutti i report che hai fatto, per rileggerli quando vuoi.",
    "The list of every report you made, to read again anytime.",
  ),
  restart: t(
    "Inizi un nuovo questionario con le risposte di uno già fatto e cambi solo quello che serve.",
    "Start a new questionnaire with the answers of an earlier one and change only what you need.",
  ),
  prompt: t(
    "Un testo già scritto che copi e incolli nel tuo Agent, così sa cosa costruire. L'Agent è un assistente AI (Codex, ChatGPT) che costruisce il prodotto al posto tuo.",
    "A ready-made text you copy and paste into your Agent so it knows what to build. The Agent is an AI assistant (Codex, ChatGPT) that builds the product for you.",
  ),
  guide: t(
    "Istruzioni semplici, una alla volta, per configurare ogni programma del tuo stack.",
    "Simple instructions, one at a time, to set up each program in your stack.",
  ),
  download: t(
    "Salvi il report sul computer come file di testo. Con Free puoi solo copiarlo.",
    "Save the report to your computer as a text file. On Free you can only copy it.",
  ),
};

type Feature = { text: L; hint?: keyof typeof HINTS; soon?: boolean };
type Plan = {
  key: string;
  name: L;
  for: L;
  monthly: number | null;
  featured?: boolean;
  soon?: boolean; // piano non ancora acquistabile
  note?: L;
  features: Feature[];
  cta: L;
  href?: string;
  disabled?: boolean;
};

export const PLAN_LIST: Plan[] = [
  {
    key: "free",
    name: t("Free", "Free"),
    for: t("Per provare Ainizia", "To try Ainizia"),
    monthly: 0,
    note: t(
      "Free ti dà tutto per provare. Pro serve quando costruisci spesso e non vuoi limiti.",
      "Free gives you everything to try it. Pro is for when you build often and want no limits.",
    ),
    features: [
      { text: t("3 report al mese. Uno per ogni idea che vuoi provare.", "3 reports a month. One for each idea you want to try."), hint: "report" },
      { text: t("1 progetto salvato", "1 saved project"), hint: "saved" },
      { text: t("Tutti i sei tipi di prodotto", "All six product types") },
      { text: t("I prompt per Codex e ChatGPT, da copiare", "Prompts for Codex and ChatGPT, to copy"), hint: "prompt" },
    ],
    cta: t("Inizia gratis", "Start for free"),
    href: "/signup",
  },
  {
    key: "pro",
    name: t("Pro", "Pro"),
    for: t("Per chi costruisce spesso", "For people who build often"),
    monthly: 9,
    featured: true,
    note: t("Pro toglie i limiti e ti accompagna passo passo.", "Pro removes the limits and guides you step by step."),
    features: [
      { text: t("Report senza limiti", "Unlimited reports"), hint: "report" },
      { text: t("Progetti salvati senza limiti", "Unlimited saved projects"), hint: "saved" },
      { text: t("Storico di tutti i tuoi report", "History of all your reports"), hint: "history" },
      { text: t("Ripartire da un progetto già fatto", "Start again from an earlier project"), hint: "restart" },
      { text: t("Scarica il report come file", "Download the report as a file"), hint: "download" },
      { text: t("Guida passo passo alla configurazione", "Step-by-step setup guide"), hint: "guide", soon: true },
    ],
    cta: t("Scegli Pro", "Choose Pro"),
    href: "/signup",
  },
  {
    key: "team",
    name: t("Team", "Team"),
    for: t("Per team e agenzie", "For teams and agencies"),
    monthly: 29,
    soon: true,
    note: t("Team arriva quando il lavoro in gruppo sarà pronto.", "Team arrives when group work is ready."),
    features: [
      { text: t("Tutto di Pro", "Everything in Pro") },
      { text: t("Fino a 5 persone nello stesso account", "Up to 5 people in the same account"), soon: true },
      { text: t("Progetti condivisi: tutti vedono e modificano gli stessi report", "Shared projects: everyone sees and edits the same reports"), soon: true },
      { text: t("Stack personalizzati: scegli i programmi che il tuo team usa sempre", "Custom stacks: pick the programs your team always uses"), hint: "stack", soon: true },
      { text: t("Supporto prioritario: ti rispondiamo per primi", "Priority support: we answer you first") },
    ],
    cta: t("Avvisami quando è pronto", "Notify me when it's ready"),
    disabled: true,
  },
  {
    key: "custom",
    name: t("Su misura", "Custom"),
    for: t("Per esigenze particolari", "For special needs"),
    monthly: null,
    features: [
      { text: t("Più di 5 persone", "More than 5 people") },
      { text: t("Stack aziendali, pensati sulle regole della tua azienda", "Company stacks, built around your company's rules"), hint: "stack" },
      { text: t("Contratto dedicato", "Dedicated contract") },
    ],
    cta: t("Contattaci", "Contact us"),
    href: CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}` : undefined,
    disabled: !CONTACT_EMAIL,
  },
];

type Row = { row: L; hint?: keyof typeof HINTS; cells: (boolean | L)[] };
const withSoon = (x: L): L => ({ it: `${x.it} (${SOON.it})`, en: `${x.en} (${SOON.en})` });
const UNL = t("Illimitati", "Unlimited");

const COMPARE: Row[] = [
  { row: t("Report al mese", "Reports a month"), hint: "report", cells: [t("3", "3"), UNL, UNL, UNL] },
  { row: t("Progetti salvati", "Saved projects"), hint: "saved", cells: [t("1", "1"), UNL, UNL, UNL] },
  { row: t("Prompt per Codex e ChatGPT", "Codex and ChatGPT prompts"), hint: "prompt", cells: [true, true, true, true] },
  { row: t("Storico dei report", "Report history"), hint: "history", cells: [false, t("Sì", "Yes"), t("Sì", "Yes"), t("Sì", "Yes")] },
  { row: t("Ripartire da un progetto", "Start from an earlier project"), hint: "restart", cells: [false, t("Sì", "Yes"), t("Sì", "Yes"), t("Sì", "Yes")] },
  { row: t("Guida passo passo", "Step-by-step guide"), hint: "guide", cells: [false, withSoon(t("Sì", "Yes")), withSoon(t("Sì", "Yes")), withSoon(t("Sì", "Yes"))] },
  { row: t("Scarica il report come file", "Download the report as a file"), hint: "download", cells: [false, true, true, true] },
  { row: t("Persone nello stesso account", "People in the same account"), cells: [t("1", "1"), t("1", "1"), withSoon(t("Fino a 5", "Up to 5")), t("Oltre 5", "5+")] },
  { row: t("Stack personalizzati", "Custom stacks"), hint: "stack", cells: [false, false, withSoon(t("Sì", "Yes")), t("Sì", "Yes")] },
  { row: t("Supporto", "Support"), cells: [t("Guide", "Guides"), t("Email", "Email"), t("Prioritario", "Priority"), t("Dedicato", "Dedicated")] },
];

export const BILLING_FAQ: { q: L; a: L }[] = [
  { q: t("Che differenza c'è tra Free e Pro?", "What is the difference between Free and Pro?"), a: t("Con Free provi tutto, ma hai 3 report al mese e un solo progetto salvato. Pro toglie i limiti, conserva lo storico e ti guida passo passo (in arrivo).", "With Free you try everything, but you get 3 reports a month and one saved project. Pro removes the limits, keeps your history and guides you step by step (coming soon).") },
  { q: t("Che cos'è un report?", "What is a report?"), a: HINTS.report },
  { q: t("Che cos'è uno stack?", "What is a stack?"), a: HINTS.stack },
  { q: t("Posso disdire quando voglio?", "Can I cancel anytime?"), a: t("Sì. Disdici dalla pagina Abbonamento. Il piano resta attivo fino alla fine del periodo già pagato, poi torni a Free.", "Yes. Cancel from the Subscription page. The plan stays active until the end of the period you already paid, then you go back to Free.") },
  { q: t("Che cosa succede ai miei progetti se torno a Free?", "What happens to my projects if I go back to Free?"), a: t("Non perdi nulla: restano salvati e li puoi leggere. Puoi crearne di nuovi solo nei limiti del piano Free.", "You lose nothing: they stay saved and readable. You can create new ones only within the Free limits.") },
  { q: t("Pagando l'anno quanto risparmio?", "How much do I save paying yearly?"), a: t("Il 20 per cento rispetto al pagamento mensile.", "20 percent compared to paying monthly.") },
  { q: t("Come si paga?", "How do I pay?"), a: t("Con carta, tramite Stripe. Ainizia non vede e non conserva i dati della tua carta.", "By card, through Stripe. Ainizia never sees or stores your card details.") },
  { q: t("Ricevo la fattura?", "Do I get an invoice?"), a: t("Sì, a ogni pagamento. Puoi indicare partita IVA e dati di fatturazione dalla pagina Abbonamento.", "Yes, for every payment. You can add VAT number and billing details on the Subscription page.") },
];

export function Hint({ id }: { id: keyof typeof HINTS }) {
  const l = useL();
  return (
    <span className="lp-hint">
      <button type="button" className="lp-qm" aria-label={l(t("Cosa significa", "What does it mean"))}>
        ?
      </button>
      <span className="lp-qm-pop" role="tooltip">
        {l(HINTS[id])}
      </span>
    </span>
  );
}

function Check({ on }: { on: boolean }) {
  return on ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Incluso" role="img">
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  ) : (
    <span className="lp-dash" aria-label="Non incluso" role="img">
      –
    </span>
  );
}

// Prezzo al mese: con l'annuale lo sconto e' esattamente il 20%.
export function monthlyPrice(p: Plan, yearly: boolean): number | null {
  if (p.monthly === null) return null;
  return yearly ? Math.round(p.monthly * 0.8 * 100) / 100 : p.monthly;
}

export function eur(n: number, lang: string): string {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(2);
  return `${lang === "en" ? s : s.replace(".", ",")} €`;
}

export function PricingBody() {
  const l = useL();
  const { lang } = useSite();
  const [yearly, setYearly] = useState(false);

  return (
    <>
      <Reveal>
        <div className="lp-billing" role="group" aria-label={l(t("Periodo di fatturazione", "Billing period"))}>
          <button type="button" className={!yearly ? "on" : ""} aria-pressed={!yearly} onClick={() => setYearly(false)}>
            {l(t("Mensile", "Monthly"))}
          </button>
          <button type="button" className={yearly ? "on" : ""} aria-pressed={yearly} onClick={() => setYearly(true)}>
            {l(t("Annuale", "Yearly"))}
            <em>-20%</em>
          </button>
        </div>
      </Reveal>

      <Reveal>
        <div className="lp-plans lp-plans-pro">
          {PLAN_LIST.map((p) => {
            const price = monthlyPrice(p, yearly);
            return (
              <div key={p.key} className={p.featured ? "lp-cell lp-plan lp-plan-featured" : "lp-cell lp-plan"}>
                <div>
                  <strong>
                    {l(p.name)}
                    {p.featured && <span className="lp-badge">{l(t("Consigliato", "Recommended"))}</span>}
                    {p.soon && <span className="lp-badge lp-badge-soon">{l(t("In arrivo", "Coming soon"))}</span>}
                  </strong>
                  <span className="lp-for">{l(p.for)}</span>
                </div>
                <div className="lp-price">
                  {price === null ? l(t("Su misura", "Custom")) : eur(price, lang)}
                  {price !== null && <span>{l(t("/mese", "/month"))}</span>}
                </div>
                <p className="lp-billnote">
                  {price === null
                    ? l(t("Prezzo in base alle esigenze", "Priced to your needs"))
                    : price === 0
                      ? l(t("Sempre gratis", "Free forever"))
                      : yearly
                        ? l(t(`Fatturati ${eur(price * 12, "it")} all'anno`, `Billed ${eur(price * 12, "en")} a year`))
                        : l(t("Fatturati ogni mese", "Billed monthly"))}
                </p>
                <ul className="lp-feat">
                  {p.features.map((f) => (
                    <li key={f.text.it}>
                      <Check on />
                      <span>
                        {l(f.text)}
                        {f.soon && <em className="lp-soon">{l(SOON)}</em>}
                        {f.hint && <Hint id={f.hint} />}
                      </span>
                    </li>
                  ))}
                </ul>
                {p.note && <p className="lp-plan-note">{l(p.note)}</p>}
                {p.disabled || !p.href ? (
                  <button type="button" className="lp-pill" disabled title={l(p.soon ? t("Non ancora disponibile", "Not available yet") : t("Email da inserire", "Email to be added"))}>
                    {l(p.cta)}
                  </button>
                ) : (
                  <a
                    href={p.key === "pro" ? `/api/stripe/checkout?interval=${yearly ? "year" : "month"}&lang=${lang}` : p.href}
                    className={p.featured ? "lp-pill lp-pill-fill" : "lp-pill"}
                  >
                    {l(p.cta)}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </Reveal>
      <p className="lp-note">
        {l(t("Prezzi provvisori.", "Provisional prices."))} {VAT_NOTE}
      </p>

      <Reveal>
        <h2 className="lp-h2 lp-compare-title">{l(t("Confronta i piani", "Compare plans"))}</h2>
        <div className="lp-table-wrap">
          <table className="lp-compare">
            <thead>
              <tr>
                <th />
                {PLAN_LIST.map((p) => (
                  <th key={p.key}>{l(p.name)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.row.it}>
                  <th scope="row">
                    {l(r.row)}
                    {r.hint && <Hint id={r.hint} />}
                  </th>
                  {r.cells.map((c, i) => (
                    <td key={i}>{typeof c === "boolean" ? <Check on={c} /> : l(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>
    </>
  );
}
