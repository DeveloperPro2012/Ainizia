"use client";

import { STACKS } from "./data";
import { useL, useSite } from "./ui";

export default function SiteFooter() {
  const l = useL();
  const { signedIn } = useSite();
  return (
    <footer className="lp-footer">
      <img src="/ainizia-logo-light.png" alt="Ainizia" className="lp-brand-word" />
      <div className="lp-foot-cols">
        <div>
          <h4>{l({ it: "Prodotto", en: "Product" })}</h4>
          <a href="/prodotto">{l({ it: "Come funziona", en: "How it works" })}</a>
          <a href="/questionario">{l({ it: "Questionario", en: "Questionnaire" })}</a>
          <a href="/prodotto#report">{l({ it: "Report e prompt", en: "Report and prompts" })}</a>
          <a href="/prezzi">{l({ it: "Prezzi", en: "Pricing" })}</a>
        </div>
        <div>
          <h4>Stack</h4>
          {STACKS.map((s) => (
            <a key={s.slug} href={`/stack/${s.slug}`}>
              {l(s.name)}
            </a>
          ))}
        </div>
        <div>
          <h4>{l({ it: "Risorse", en: "Resources" })}</h4>
          <a href="/prezzi#faq">{l({ it: "Domande frequenti", en: "FAQ" })}</a>
          <a href="/stack">{l({ it: "Tutti gli stack", en: "All stacks" })}</a>
        </div>
        <div>
          <h4>Account</h4>
          {signedIn ? (
            <>
              <a href="/progetti">{l({ it: "I miei progetti", en: "My projects" })}</a>
              <a href="/impostazioni">{l({ it: "Impostazioni", en: "Settings" })}</a>
            </>
          ) : (
            <>
              <a href="/login">{l({ it: "Accedi", en: "Log in" })}</a>
              <a href="/signup">{l({ it: "Registrati", en: "Sign up" })}</a>
            </>
          )}
          <a href="/abbonamento">{l({ it: "Abbonamento", en: "Subscription" })}</a>
          <a href="/privacy">Privacy</a>
        </div>
      </div>
      <p className="lp-copy">© 2026 Ainizia. {l({ it: "Tutti i diritti riservati.", en: "All rights reserved." })}</p>
    </footer>
  );
}
