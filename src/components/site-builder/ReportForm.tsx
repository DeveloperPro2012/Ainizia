"use client";

import { useState, useTransition } from "react";
import { reportSiteAction } from "@/app/actions/site-store";
import "../chat/chat.css";
import "./site-builder.css";

// Modulo per segnalare una pagina pubblicata. Aperto a tutti, anche senza account.
export default function ReportForm({ slug }: { slug: string }) {
  const [reason, setReason] = useState("");
  const [trap, setTrap] = useState(""); // campo nascosto: solo i robot lo compilano
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (done) {
    return (
      <div className="ch-page ch-empty">
        <h1>Grazie, l'abbiamo ricevuta</h1>
        <p>Controlliamo la pagina e, se serve, la togliamo.</p>
      </div>
    );
  }
  return (
    <div className="ch-page ch-empty">
      <h1>Segnala una pagina</h1>
      <p>Pagina: <strong>{slug || "non indicata"}</strong></p>
      <form
        className="sb-panel"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          start(async () => {
            const r = await reportSiteAction(slug, reason, trap);
            if (r.ok) setDone(true);
            else setError(r.error);
          });
        }}
      >
        <label className="sb-field">
          <span>Cosa non va? Scrivilo in poche parole.</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} maxLength={600} required />
        </label>
        <input className="ch-sr" tabIndex={-1} autoComplete="off" aria-hidden="true" name="sito_web" value={trap} onChange={(e) => setTrap(e.target.value)} />
        {error && <p className="ch-error" role="alert">{error}</p>}
        <button type="submit" className="ch-btn ch-btn-fill" disabled={pending || reason.trim().length < 3 || !slug}>Invia la segnalazione</button>
      </form>
    </div>
  );
}
