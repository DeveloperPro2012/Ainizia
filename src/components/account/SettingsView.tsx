"use client";

import { useState, useTransition } from "react";
import { deleteAccountAction } from "@/app/actions/projects";
import { useL, useSite } from "@/components/site/ui";
import AccountNav from "./AccountNav";

export default function SettingsView({ email }: { email: string }) {
  const l = useL();
  const { lang } = useSite();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const word = lang === "it" ? "ELIMINA" : "DELETE";
  const ok = typed.trim().toUpperCase() === word;

  return (
    <div className="lp-frame ac-page ac-narrow ac-settings">
      <AccountNav />
      <h1 className="lp-h2">{l({ it: "Impostazioni", en: "Settings" })}</h1>

      <section className="ac-card">
        <h2 className="ac-h3">{l({ it: "Account", en: "Account" })}</h2>
        <p className="ac-muted">{email}</p>
        <p><a className="lp-pill" href="/abbonamento">{l({ it: "Il tuo abbonamento", en: "Your subscription" })}</a></p>
      </section>

      <section className="ac-card ac-danger-zone">
        <h2 className="ac-h3">{l({ it: "Elimina l'account", en: "Delete account" })}</h2>
        <p>
          {l({
            it: "Cancelli per sempre il tuo account, tutti i progetti e tutti i report. Non si può annullare.",
            en: "This permanently deletes your account, all projects and all reports. It cannot be undone.",
          })}
        </p>
        {!open ? (
          <button type="button" className="ac-danger" onClick={() => setOpen(true)}>
            {l({ it: "Elimina il mio account", en: "Delete my account" })}
          </button>
        ) : (
          <form
            className="ac-confirm"
            onSubmit={(e) => {
              e.preventDefault();
              if (!ok) return;
              setError("");
              start(async () => {
                const res = await deleteAccountAction();
                if (res && !res.ok) setError(res.error);
              });
            }}
          >
            <label>
              {l({ it: `Per confermare scrivi ${word}`, en: `To confirm, type ${word}` })}
              <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoFocus />
            </label>
            {error && <p className="ac-err" role="alert">{error}</p>}
            <div className="ac-row">
              <button type="submit" className="ac-danger" disabled={!ok || pending}>
                {pending ? l({ it: "Elimino", en: "Deleting" }) : l({ it: "Elimina per sempre", en: "Delete forever" })}
              </button>
              <button type="button" className="lp-pill" onClick={() => { setOpen(false); setTyped(""); }}>
                {l({ it: "Annulla", en: "Cancel" })}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
