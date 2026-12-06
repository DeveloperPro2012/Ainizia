"use client";

import { useState } from "react";
import { PLAN_LIST, eur, monthlyPrice } from "./pricing";
import { Reveal, useL, useSite } from "./ui";

// Dati dimostrativi: saranno sostituiti dai dati di Supabase e Stripe.
const CURRENT = "pro";
const USED = 12;
const LIMIT = 0;

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

export function SubscriptionView() {
  const l = useL();
  const { lang } = useSite();
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoiceSaved, setInvoiceSaved] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const current = PLAN_LIST.find((p) => p.key === CURRENT)!;
  const alternatives = PLAN_LIST.filter((p) => p.key !== CURRENT && p.key !== "free" && p.key !== "custom");

  const tr = {
    account: { it: "Il tuo abbonamento", en: "Your subscription" }, active: { it: "Piano attivo", en: "Active plan" },
    renews: { it: "Si rinnova il 6 gennaio 2027", en: "Renews on January 6, 2027" }, reports: { it: "Report creati questo mese", en: "Reports created this month" }, unlimited: { it: "Illimitati", en: "Unlimited" },
    payment: { it: "Metodo di pagamento", en: "Payment method" }, card: { it: "Carta che termina con 4242", en: "Card ending in 4242" }, manage: { it: "Gestisci pagamento", en: "Manage payment" },
    invoice: { it: "Fatture", en: "Invoices" }, invoiceCopy: { it: "Inserisci i dati solo quando vuoi ricevere una fattura.", en: "Add your details only when you want to receive an invoice." }, requestInvoice: { it: "Richiedi fattura", en: "Request invoice" }, close: { it: "Chiudi", en: "Close" },
    billing: { it: "Dati per la fattura", en: "Invoice details" }, legalName: { it: "Ragione sociale o nome", en: "Company or full name" }, vat: { it: "Partita IVA", en: "VAT number" }, tax: { it: "Codice fiscale", en: "Tax code" }, street: { it: "Indirizzo", en: "Address" }, city: { it: "Città", en: "City" }, zip: { it: "CAP", en: "Postal code" }, province: { it: "Provincia", en: "Province" }, destination: { it: "Codice SDI o PEC", en: "SDI code or PEC" }, save: { it: "Salva dati di fatturazione", en: "Save invoice details" }, saved: { it: "Dati salvati", en: "Details saved" },
    change: { it: "Cambia piano", en: "Change plan" }, cancel: { it: "Disdetta", en: "Cancellation" }, cancelCopy: { it: "Puoi interrompere il rinnovo in qualsiasi momento. Il piano resta disponibile fino alla fine del periodo già pagato.", en: "You can stop renewal at any time. Your plan remains available until the end of the paid period." }, cancelAction: { it: "Disdici abbonamento", en: "Cancel subscription" }, confirm: { it: "Confermi la disdetta?", en: "Confirm cancellation?" }, yesCancel: { it: "Sì, disdici", en: "Yes, cancel" }, keep: { it: "Mantieni il piano", en: "Keep plan" },
  };

  return (
    <div className="lp-frame lp-subscription">
      <section className="lp-section lp-subscription-section">
        <div className="lp-subscription-head"><h1 className="lp-h2">{l(tr.account)}</h1><span className="lp-subscription-status"><span />{l(tr.active)}</span></div>
        <Reveal><article className="lp-subscription-hero">
          <div className="lp-subscription-plan"><span>{l(current.name)}</span><strong>{eur(monthlyPrice(current, false) ?? 0, lang)}<small>{l({ it: "/ mese", en: "/ month" })}</small></strong><p>{l(tr.renews)}</p></div>
          <div className="lp-subscription-usage"><span>{l(tr.reports)}</span><strong>{LIMIT ? `${USED} / ${LIMIT}` : l(tr.unlimited)}</strong><div className="lp-subscription-meter" aria-hidden><i /></div></div>
        </article></Reveal>

        <div className="lp-subscription-grid">
          <Reveal delay={80}><section className="lp-subscription-card"><div className="lp-subscription-card-icon"><Icon><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M4 10h16M8 15h2" /></Icon></div><div><h2>{l(tr.payment)}</h2><p>{l(tr.card)}</p></div><button type="button" className="lp-subscription-link">{l(tr.manage)}</button></section></Reveal>
          <Reveal delay={140}><section className="lp-subscription-card lp-subscription-invoice"><div className="lp-subscription-card-icon"><Icon><path d="M7 3h8l4 4v14H7z" /><path d="M15 3v5h5M10 13h6M10 17h4" /></Icon></div><div><h2>{l(tr.invoice)}</h2><p>{l(tr.invoiceCopy)}</p></div><button type="button" className="lp-subscription-link" aria-expanded={invoiceOpen} aria-controls="invoice-details" onClick={() => setInvoiceOpen(!invoiceOpen)}>{l(invoiceOpen ? tr.close : tr.requestInvoice)}</button></section></Reveal>
        </div>

        <section id="invoice-details" className={`lp-invoice-form ${invoiceOpen ? "is-open" : ""}`} aria-hidden={!invoiceOpen}>
          <div className="lp-invoice-form-inner"><h2>{l(tr.billing)}</h2><form onSubmit={(event) => { event.preventDefault(); setInvoiceSaved(true); }}><div className="lp-invoice-grid">
            <label><span>{l(tr.legalName)}</span><input required name="legal-name" autoComplete="organization" /></label><label><span>{l(tr.vat)}</span><input name="vat" /></label><label><span>{l(tr.tax)}</span><input name="tax-code" /></label><label className="wide"><span>{l(tr.street)}</span><input required name="street" autoComplete="street-address" /></label><label><span>{l(tr.city)}</span><input required name="city" autoComplete="address-level2" /></label><label><span>{l(tr.zip)}</span><input required name="zip" autoComplete="postal-code" /></label><label><span>{l(tr.province)}</span><input required name="province" autoComplete="address-level1" /></label><label className="wide"><span>{l(tr.destination)}</span><input name="destination" /></label>
          </div><button type="submit" className="lp-subscription-save">{l(invoiceSaved ? tr.saved : tr.save)}</button></form></div>
        </section>

        {alternatives.length > 0 && <section className="lp-subscription-change"><h2>{l(tr.change)}</h2>{alternatives.map((plan) => <div key={plan.key} className="lp-subscription-option"><span>{l(plan.name)}</span><span>{eur(monthlyPrice(plan, false) ?? 0, lang)}{l({ it: " / mese", en: " / month" })}</span><button type="button" className="lp-subscription-link" disabled={plan.soon}>{plan.soon ? l(plan.cta) : l({ it: "Scegli piano", en: "Choose plan" })}</button></div>)}</section>}

        <section className="lp-subscription-danger"><div><h2>{l(tr.cancel)}</h2><p>{l(tr.cancelCopy)}</p></div>{!confirmCancel ? <button type="button" className="lp-cancel-button" onClick={() => setConfirmCancel(true)}>{l(tr.cancelAction)}</button> : <div className="lp-cancel-confirm"><strong>{l(tr.confirm)}</strong><button type="button" className="lp-cancel-button">{l(tr.yesCancel)}</button><button type="button" className="lp-cancel-keep" onClick={() => setConfirmCancel(false)}>{l(tr.keep)}</button></div>}</section>
      </section>
    </div>
  );
}
