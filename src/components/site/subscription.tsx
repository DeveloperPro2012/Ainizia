"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { openPortalAction } from "@/app/actions/billing";
import { PLAN_LIST, eur, monthlyPrice } from "./pricing";
import { Reveal, useL, useSite } from "./ui";
import AccountNav from "@/components/account/AccountNav";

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
  checkout,
  error,
}: {
  plan: "free" | "pro" | "team";
  signedIn: boolean;
  sub: SubInfo | null;
  usage: Usage | null;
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

  return (
    <div className="lp-frame lp-subscription">
      <section className="lp-section lp-subscription-section">
        <AccountNav />
        <div className="lp-subscription-head">
          <h1 className="lp-h2">{l(t("Il tuo abbonamento", "Your subscription"))}</h1>
        </div>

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
          <article className="lp-subscription-hero">
            <div className="lp-subscription-plan">
              <span>{l(t("Piano attuale", "Current plan"))}</span>
              <strong className="lp-subscription-plan-name">{l(current.name)}</strong>
              {isPaid && sub ? (
                <>
                  <p>
                    {sub.interval === "year" ? l(t("Pagamento annuale", "Billed yearly")) : l(t("Pagamento mensile", "Billed monthly"))}
                  </p>
                  {sub.cancel_at_period_end ? (
                    <p>{l(t(`Disdetta attiva: resta Pro fino al ${date(sub.current_period_end)}.`, `Cancellation set: you stay on Pro until ${date(sub.current_period_end)}.`))}</p>
                  ) : (
                    <p>{l(t(`Si rinnova il ${date(sub.current_period_end)}.`, `Renews on ${date(sub.current_period_end)}.`))}</p>
                  )}
                </>
              ) : (
                <>
                  <p>{l(t("Nessun abbonamento attivo", "No active subscription"))}</p>
                  <p>{signedIn ? l(t("Stai usando il piano gratuito. Non paghi nulla.", "You are on the free plan. You pay nothing.")) : l(t("Accedi per vedere il tuo piano.", "Log in to see your plan."))}</p>
                </>
              )}
            </div>
            {usage && (
              <div className="lp-subscription-usage">
                <span>{l(t("Report questo mese", "Reports this month"))}</span>
                <strong>{isPaid ? l(t("Senza limiti pratici", "No practical limit")) : `${usage.reports} ${l(t("di", "of"))} ${usage.max_reports}`}</strong>
                <span>{l(t("Progetti salvati", "Saved projects"))}</span>
                <strong>{isPaid ? usage.projects : `${usage.projects} ${l(t("di", "of"))} ${usage.max_projects}`}</strong>
              </div>
            )}
          </article>
        </Reveal>

        {sub?.cancel_at_period_end && (
          <aside className="lp-subscription-goodbye">
            <img src="/ainizia-mascot-goodbye-v1.png" alt="" />
            <div>
              <strong>{l(t("Ci salutiamo alla fine del periodo", "We will say goodbye at the end of the period"))}</strong>
              <p>{l(t("Fino a quella data puoi continuare a usare tutte le funzioni Pro. I tuoi progetti restano nel tuo account.", "Until then, you can keep using all Pro features. Your projects remain in your account."))}</p>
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

        <div className="ac-row">
          {!signedIn && <a className="lp-pill lp-pill-fill" href="/login?next=/abbonamento">{l(t("Accedi", "Log in"))}</a>}
          {signedIn && !isPaid && (
            <>
              <a className="lp-pill lp-pill-fill" href={`/api/stripe/checkout?interval=month&lang=${lang}`}>
                {l(t(`Passa a Pro, ${eur(monthlyPrice(pro, false) ?? 0, "it")} al mese`, `Upgrade to Pro, ${eur(monthlyPrice(pro, false) ?? 0, "en")} a month`))}
              </a>
              <a className="lp-pill" href={`/api/stripe/checkout?interval=year&lang=${lang}`}>
                {l(t(`Annuale, ${eur(yearly, "it")} al mese (-20%)`, `Yearly, ${eur(yearly, "en")} a month (-20%)`))}
              </a>
            </>
          )}
          {signedIn && hasCustomer && sub?.stripe_subscription_id && (
            <form action={openPortalAction}>
              <button type="submit" className={isPaid ? "lp-pill lp-pill-fill" : "lp-pill"}>
                {l(t("Gestisci abbonamento", "Manage subscription"))}
              </button>
            </form>
          )}
          <a className="lp-pill" href="/prezzi">{l(t("Vedi i piani", "See plans"))}</a>
        </div>
      </section>
    </div>
  );
}
