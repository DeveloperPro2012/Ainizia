"use client";

import { useState, useTransition } from "react";
import { acceptConsentAction } from "@/app/actions/consent";
import { useL } from "@/components/site/ui";

// Schermata di consenso: maggiore età, Termini e informativa privacy. Vale per ogni accesso
// (email, Google) e si ripete solo quando cambia la versione dei testi.
export default function ConsentForm({ next }: { next: string }) {
  const l = useL();
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <form
      className="ac-card ac-consent"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        start(async () => {
          const res = await acceptConsentAction(adult, terms, next);
          if (res && !res.ok) setError(res.error);
        });
      }}
    >
      <h2 className="ac-h3">{l({ it: "Prima di continuare", en: "Before you continue" })}</h2>
      <p className="ac-muted">
        {l({
          it: "Ainizia è riservata a chi ha almeno 18 anni. Servono due conferme, una sola volta.",
          en: "Ainizia is for people aged 18 or over. Two confirmations are needed, only once.",
        })}
      </p>
      <label className="ac-check">
        <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
        <span>{l({ it: "Dichiaro di avere almeno 18 anni.", en: "I declare that I am at least 18 years old." })}</span>
      </label>
      <label className="ac-check">
        <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
        <span>
          {l({ it: "Ho letto e accetto i ", en: "I have read and accept the " })}
          <a href="/termini" target="_blank" rel="noopener noreferrer">{l({ it: "Termini di servizio", en: "Terms of service" })}</a>
          {l({ it: " e l'", en: " and the " })}
          <a href="/privacy" target="_blank" rel="noopener noreferrer">{l({ it: "informativa privacy", en: "privacy notice" })}</a>.
        </span>
      </label>
      {error && <p className="ac-err" role="alert">{error}</p>}
      <div className="ac-row">
        <button type="submit" className="lp-pill lp-pill-fill" disabled={!adult || !terms || pending}>
          {pending ? l({ it: "Salvo", en: "Saving" }) : l({ it: "Continua", en: "Continue" })}
        </button>
        <a className="lp-pill" href="/">{l({ it: "Torna al sito", en: "Back to the site" })}</a>
      </div>
    </form>
  );
}
