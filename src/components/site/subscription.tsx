"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { openPortalAction } from "@/app/actions/billing";
import { PLAN_LIST, eur, monthlyPrice } from "./pricing";
import { Reveal, useL, useSite } from "./ui";
import SettingsTabs from "@/components/account/SettingsTabs";
import type { BillingInfo } from "@/lib/billing-info";
import "./subscription.css";

export type SubInfo = {
  status: string | null;
  interval: "month" | "year" | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  payment_failed_at: string | null;
  stripe_subscription_id: string | null;
};
export type Usage = { plan: string; projects: number; max_projects: number; reports: number; max_reports: number };

const t = (it: string, en: string) => ({ it, en });

// Mostra lo stato reale dell'account. Il piano cambia solo quando arriva
// la conferma di Stripe (webhook), mai dal ritorno dalla pagina di pagamento.
export function SubscriptionView({
  plan,
  signedIn,
  sub,
  usage,
  billing,
  email,
  checkout,
  error,
}: {
  plan: "free" | "pro" | "team";
  signedIn: boolean;
  sub: SubInfo | null;
  usage: Usage | null;
  billing: BillingInfo | null;
  email: string | null;
  checkout: boolean;
  error: string | null;
}) {
  const l = useL();
  const { lang } = useSite();
  const router = useRouter();
  const current = PLAN_LIST.find((p) => p.key === plan)!;
  const pro = PLAN_LIST.find((p) => p.key === "pro")!;
  const isPaid = plan !== "free";
  const confirming = checkout && !isPaid;

  // Dopo il pagamento si aspetta il webhook: si ricontrolla ogni 2,5 secondi.
  useEffect(() => {
    if (!confirming) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      router.refresh();
      if (n >= 12) window.clearInterval(id);
    }, 2500);
    return () => window.clearInterval(id);
  }, [confirming, router]);

  const date = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const past = sub?.status === "past_due";
  const hasCustomer = !!sub;
  const nearReports = usage && !isPaid && usage.reports >= usage.max_reports - 1;
  const nearProjects = usage && !isPaid && usage.projects >= usage.max_projects;
  const overProjects = usage && !isPaid && usage.projects > usage.max_projects;
  const yearly = monthlyPrice(pro, true) ?? 0;

  const errMsg =
    error === "config"
      ? t("I pagamenti non sono ancora attivi su questo ambiente.", "Payments are not active on this environment yet.")
      : error
        ? t("Qualcosa non ha funzionato con il pagamento. Riprova tra poco.", "Something went wrong with the payment. Please try again shortly.")
        : null;

  const locale = lang === "it" ? "it-IT" : "en-GB";
  const money = (n: number, cur: string) => new Intl.NumberFormat(locale, { style: "currency", currency: cur.toUpperCase() }).format(n);
  const shortDate = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
  const price = monthlyPrice(current, sub?.interval === "year") ?? 0;
  const portal = (label: string) => (
    <form action={openPortalAction}>
      <button type="submit" className="sb-btn">{label}</button>
    </form>
  );
  const canPortal = signedIn && hasCustomer && !!sub?.stripe_subscription_id;

  return (
    <div className="lp-frame lp-subscription sb-page">
      <SettingsTabs current="/abbonamento" />

      {errMsg && <p className="ac-err" role="alert">{l(errMsg)}</p>}
      {confirming && (
        <p className="ac-muted" role="status">
          {l(t("Stiamo confermando il pagamento. Questa pagina si aggiorna da sola.", "We are confirming your payment. This page updates by itself."))}
        </p>
      )}
      {past && (
        <p className="ac-err" role="alert">
          {l(t(
            "L'ultimo pagamento non è andato a buon fine. Pro resta attivo per ora: aggiorna la carta da «Gestisci abbonamento» per non perderlo.",
            "Your last payment did not go through. Pro stays active for now: update your card in “Manage subscription” so you don't lose it.",
          ))}
        </p>
      )}

      <Reveal>
        <section className="sb-card" aria-labelledby="sb-plan-title">
          <div className="sb-card-head">
            <h2 id="sb-plan-title">
              {l(t("Il tuo piano", "Your plan"))}
              {isPaid && sub?.current_period_end && !sub.cancel_at_period_end && (
                <span>{l(t(`Si rinnova il ${date(sub.current_period_end)}`, `Renews on ${date(sub.current_period_end)}`))}</span>
              )}
              {isPaid && sub?.current_period_end && sub.cancel_at_period_end && (
                <span>{l(t(`Disdetta attiva fino al ${date(sub.current_period_end)}`, `Cancellation set, active until ${date(sub.current_period_end)}`))}</span>
              )}
            </h2>
            <a className="sb-btn" href="/prezzi">{l(t("Cambia piano", "Change plan"))}</a>
          </div>
          <div className="sb-cols">
            <div className="sb-col">
              <span className="sb-label">{l(current.name)}</span>
              <strong className="sb-big">
                {isPaid ? `${eur(price, lang)}${l(t("/mese", "/month"))}` : l(t("Gratuito", "Free"))}
              </strong>
              <p>
                {isPaid && sub
                  ? sub.interval === "year" ? l(t("Pagamento annuale", "Billed yearly")) : l(t("Pagamento mensile", "Billed monthly"))
                  : signedIn
                    ? l(t("Non paghi nulla.", "You pay nothing."))
                    : l(t("Accedi per vedere il tuo piano.", "Log in to see your plan."))}
              </p>
              {!signedIn && <a className="sb-link" href="/login?next=/abbonamento">{l(t("Accedi", "Log in"))}</a>}
              {signedIn && !isPaid && (
                <a className="sb-link" href={`/api/stripe/checkout?interval=month&lang=${lang}`}>
                  {l(t(`Passa a Pro, ${eur(monthlyPrice(pro, false) ?? 0, "it")} al mese`, `Upgrade to Pro, ${eur(monthlyPrice(pro, false) ?? 0, "en")} a month`))}
                </a>
              )}
              {signedIn && !isPaid && (
                <a className="sb-link" href={`/api/stripe/checkout?interval=year&lang=${lang}`}>
                  {l(t(`Annuale, ${eur(yearly, "it")} al mese (-20%)`, `Yearly, ${eur(yearly, "en")} a month (-20%)`))}
                </a>
              )}
            </div>
            <div className="sb-col">
              <span className="sb-label">{l(t("Utilizzo", "Usage"))}</span>
              {usage ? (
                <>
                  <strong className="sb-mid">
                    {isPaid ? l(t("Report senza limiti pratici", "Reports with no practical limit")) : `${usage.reports} ${l(t("di", "of"))} ${usage.max_reports} ${l(t("report questo mese", "reports this month"))}`}
                  </strong>
                  <p>
                    {isPaid ? `${usage.projects} ${l(t("progetti salvati", "saved projects"))}` : `${usage.projects} ${l(t("di", "of"))} ${usage.max_projects} ${l(t("progetti salvati", "saved projects"))}`}
                  </p>
                </>
              ) : (
                <p>{l(t("Accedi per vedere l'uso del tuo piano.", "Log in to see your plan usage."))}</p>
              )}
              {canPortal && <div>{portal(l(t("Gestisci abbonamento", "Manage subscription")))}</div>}
            </div>
          </div>
        </section>
      </Reveal>

      {sub?.cancel_at_period_end && (
        <aside className="lp-subscription-goodbye">
          <img src="/ainizia-mascot-goodbye-v1.png" alt="" />
          <div>
            <strong>{l(t("Ci salutiamo alla fine del periodo", "We will say goodbye at the end of the period"))}</strong>
            <p>{l(t("Fino a quella data puoi continuare a usare tutte le funzioni Pro. I tuoi progetti restano nel tuo account.", "Until then, you can keep using all Pro features. Your projects stay in your account."))}</p>
          </div>
        </aside>
      )}

      {nearReports && (
        <p className="ac-muted">{l(t("Stai finendo i report del mese. Con Pro non hai questo limite.", "You are running out of reports this month. Pro has no such limit."))}</p>
      )}
      {nearProjects && !overProjects && (
        <p className="ac-muted">{l(t("Hai raggiunto il limite di progetti del piano Free. Con Pro puoi salvarne quanti ne vuoi.", "You reached the Free plan project limit. With Pro you can save as many as you like."))}</p>
      )}
      {overProjects && (
        <p className="ac-muted">
          {l(t(
            `Hai ${usage!.projects} progetti: restano tutti leggibili, ma non puoi crearne di nuovi finché non passi a Pro o ne elimini.`,
            `You have ${usage!.projects} projects: they all stay readable, but you cannot create new ones until you upgrade or delete some.`,
          ))}
        </p>
      )}

      {isPaid && (
        <div className="sb-two">
          <section className="sb-card" aria-labelledby="sb-bill-title">
            <div className="sb-card-head">
              <h2 id="sb-bill-title">{l(t("Dati di fatturazione", "Billing details"))}</h2>
              {canPortal && portal(l(t("Modifica", "Edit")))}
            </div>
            {billing && (billing.name || billing.email || billing.address) ? (
              <div className="sb-facts">
                <div>
                  <strong>{billing.name ?? email}</strong>
                  <p>{billing.email ?? email}</p>
                </div>
                <div>
                  <strong>{l(t("Indirizzo", "Address"))}</strong>
                  <p>{billing.address ?? l(t("Non ancora inserito", "Not added yet"))}</p>
                </div>
              </div>
            ) : (
              <p className="sb-empty">{l(t("Nessun dato di fatturazione disponibile.", "No billing details available."))}</p>
            )}
          </section>
          <section className="sb-card" aria-labelledby="sb-card-title">
            <div className="sb-card-head">
              <h2 id="sb-card-title">{l(t("Carta", "Card"))}</h2>
              {canPortal && portal(l(t("Aggiorna", "Update")))}
            </div>
            {billing?.card ? (
              <div className="sb-facts">
                <div>
                  <strong className="sb-brand">{billing.card.brand.toUpperCase()}</strong>
                </div>
                <div>
                  <strong>{l(t("Termina con", "Ending in"))} {billing.card.last4}</strong>
                  <p>{l(t("Scade", "Expires"))} {String(billing.card.expMonth).padStart(2, "0")}/{billing.card.expYear}</p>
                </div>
              </div>
            ) : (
              <p className="sb-empty">{l(t("Nessuna carta da mostrare.", "No card to show."))}</p>
            )}
          </section>
        </div>
      )}

      {isPaid && (
        <section className="sb-card" aria-labelledby="sb-inv-title">
          <div className="sb-card-head">
            <h2 id="sb-inv-title">{l(t("Fatture", "Invoices"))}</h2>
          </div>
          {billing && billing.invoices.length > 0 ? (
            <div className="sb-table-wrap">
              <table className="sb-table">
                <thead>
                  <tr>
                    <th scope="col">{l(t("Data", "Date"))}</th>
                    <th scope="col">{l(t("Numero", "Number"))}</th>
                    <th scope="col">{l(t("Totale", "Total"))}</th>
                    <th scope="col"><span className="sb-sr">{l(t("Ricevuta", "Receipt"))}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {billing.invoices.map((inv) => (
                    <tr key={inv.number}>
                      <td>{shortDate(inv.date)}</td>
                      <td>{inv.number}</td>
                      <td>{money(inv.total, inv.currency)}</td>
                      <td>{inv.url ? <a className="sb-link" href={inv.url} target="_blank" rel="noopener noreferrer">{l(t("Apri", "Open"))}</a> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="sb-empty">{l(t("Nessuna fattura ancora.", "No invoices yet."))}</p>
          )}
        </section>
      )}
    </div>
  );
}
