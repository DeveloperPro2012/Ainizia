"use client";

import { PLAN_LIST, eur, monthlyPrice } from "./pricing";
import { Reveal, useL, useSite } from "./ui";

// Mostra il piano reale dell'account. Oggi e' sempre Free: pagamenti e
// disdetta arriveranno con Stripe. Nessun dato dimostrativo.
export function SubscriptionView({ plan, signedIn }: { plan: "free" | "pro" | "team"; signedIn: boolean }) {
  const l = useL();
  const { lang } = useSite();
  const current = PLAN_LIST.find((p) => p.key === plan)!;
  const price = monthlyPrice(current, false);

  const tr = {
    account: { it: "Il tuo abbonamento", en: "Your subscription" },
    active: { it: "Piano attuale", en: "Current plan" },
    none: { it: "Nessun abbonamento attivo", en: "No active subscription" },
    freeNote: { it: "Stai usando il piano gratuito. Non paghi nulla.", en: "You are on the free plan. You pay nothing." },
    login: { it: "Accedi per vedere il tuo piano.", en: "Log in to see your plan." },
    loginBtn: { it: "Accedi", en: "Log in" },
    plans: { it: "Vedi i piani", en: "See plans" },
  };

  return (
    <div className="lp-frame lp-subscription">
      <section className="lp-section lp-subscription-section">
        <div className="lp-subscription-head">
          <h1 className="lp-h2">{l(tr.account)}</h1>
        </div>
        <Reveal>
          <article className="lp-subscription-hero">
            <div className="lp-subscription-plan">
              <span>{l(tr.active)}</span>
              <strong className="lp-subscription-plan-name">{l(current.name)}</strong>
              {price ? (
                <div className="lp-subscription-plan-price">
                  {eur(price, lang)}
                  <small>{l({ it: "/ mese", en: "/ month" })}</small>
                </div>
              ) : null}
              <p>{l(tr.none)}</p>
              <p>{signedIn ? l(tr.freeNote) : l(tr.login)}</p>
            </div>
          </article>
        </Reveal>
        <div className="ac-row">
          {!signedIn && <a className="lp-pill lp-pill-fill" href="/login?next=/abbonamento">{l(tr.loginBtn)}</a>}
          <a className="lp-pill" href="/prezzi">{l(tr.plans)}</a>
        </div>
      </section>
    </div>
  );
}
