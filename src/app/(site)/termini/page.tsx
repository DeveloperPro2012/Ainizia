"use client";

import { useL } from "@/components/site/ui";

// BOZZA: testo provvisorio, da far rivedere a un professionista prima della pubblicazione.
// Quando cambia, aggiornare CONSENT_VERSION in src/lib/consent.ts.
export default function Page() {
  const l = useL();
  const items: { title: { it: string; en: string }; text: { it: string; en: string } }[] = [
    {
      title: { it: "Chi può usare il servizio", en: "Who can use the service" },
      text: {
        it: "Il servizio è riservato a chi ha almeno 18 anni. Registrandosi si dichiara di avere questa età.",
        en: "The service is for people aged 18 or over. By signing up, you declare that you are.",
      },
    },
    {
      title: { it: "Cosa offre Ainizia", en: "What Ainizia offers" },
      text: {
        it: "Ainizia mette a disposizione un percorso guidato, un questionario tecnico e un report con prompt da usare con un Agent AI. È un supporto: non garantisce che un'idea sia valida, che un prodotto abbia utenti o che si ottengano risultati.",
        en: "Ainizia provides a guided path, a technical questionnaire and a report with prompts to use with an AI Agent. It is a support tool: it does not guarantee that an idea is valid, that a product will have users or that any result will be achieved.",
      },
    },
    {
      title: { it: "Contenuti prodotti con l'AI", en: "AI-generated content" },
      text: {
        it: "Il codice e i testi prodotti da un Agent AI vanno controllati da chi li usa prima di pubblicarli. Restano sotto la responsabilità di chi li pubblica.",
        en: "Code and text produced by an AI Agent must be checked by the person using them before publishing. They remain the responsibility of whoever publishes them.",
      },
    },
    {
      title: { it: "Abbonamento e pagamenti", en: "Subscription and payments" },
      text: {
        it: "I pagamenti passano da Stripe. Il piano Pro si rinnova fino a disdetta e si può disdire in ogni momento dalla pagina Abbonamento. [CONDIZIONI DI RIMBORSO E RECESSO DA COMPLETARE]",
        en: "Payments go through Stripe. The Pro plan renews until cancelled and can be cancelled at any time from the Subscription page. [REFUND AND WITHDRAWAL TERMS TO BE COMPLETED]",
      },
    },
    {
      title: { it: "Dati personali", en: "Personal data" },
      text: {
        it: "Come vengono trattati i dati è spiegato nell'informativa privacy.",
        en: "How data is handled is explained in the privacy notice.",
      },
    },
    {
      title: { it: "Contatti", en: "Contact" },
      text: { it: "[DENOMINAZIONE, INDIRIZZO, PARTITA IVA ED EMAIL DI SUPPORTO DA INSERIRE]", en: "[COMPANY NAME, ADDRESS, VAT NUMBER AND SUPPORT EMAIL TO BE ADDED]" },
    },
  ];
  return (
    <div className="lp-frame ac-page ac-narrow ac-privacy">
      <h1 className="lp-h2">{l({ it: "Termini di servizio", en: "Terms of service" })}</h1>
      <p className="ac-muted">{l({ it: "[BOZZA: testo provvisorio, da completare e far rivedere]", en: "[DRAFT: provisional text, to be completed and reviewed]" })}</p>
      <div className="ac-privacy-notice">
        {items.map((it) => (
          <section key={it.title.en}>
            <h2 className="ac-h3">{l(it.title)}</h2>
            <p>{l(it.text)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
