"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = { mode: "login" | "signup"; next: string; failed?: boolean };

const GOOGLE = (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export default function AuthForm({ mode, next, failed }: Props) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [terms, setTerms] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(failed ? "Accesso con Google non riuscito. Riprova." : "");
  const [info, setInfo] = useState("");

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setInfo("");
    if (mode === "signup" && !adult) {
      setError("Il servizio è riservato a chi ha almeno 18 anni.");
      return;
    }
    if (mode === "signup" && !terms) {
      setError("Per creare l'account devi accettare i Termini e l'informativa privacy.");
      return;
    }
    setBusy(true);
    const { error: err } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (err) {
      setError(
        err.status === 429
          ? "Hai chiesto troppi codici. Aspetta qualche minuto e riprova."
          : "Non riesco a inviare il codice. Controlla l'email e riprova.",
      );
      return;
    }
    setStep("code");
    setInfo(`Ti abbiamo scritto a ${email.trim()}. Inserisci il codice che trovi nell'email.`);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { error: err } = await createClient().auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (err) {
      setBusy(false);
      setError("Codice non valido o scaduto. Controlla le cifre o chiedine uno nuovo.");
      return;
    }
    window.location.assign(next);
  }

  async function google() {
    setError("");
    if (mode === "signup" && (!adult || !terms)) {
      setError("Per continuare con Google conferma di avere almeno 18 anni e accetta Termini e informativa privacy.");
      return;
    }
    const { error: err } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (err) setError("Accesso con Google non disponibile al momento.");
  }

  return (
    <>
      <div className="signup-social" style={{ gridTemplateColumns: "1fr" }}>
        <button type="button" className="signup-social-btn" onClick={google}>
          {GOOGLE}
          Continua con Google
        </button>
      </div>
      <p className="signup-or"><span>oppure con email</span></p>

      {step === "email" ? (
        <form className="signup-form" onSubmit={sendCode}>
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="Inserisci la tua email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {mode === "signup" && (
            <>
              <label className="signup-check">
                <input type="checkbox" name="adult" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
                <span>Dichiaro di avere almeno 18 anni.</span>
              </label>
              <label className="signup-check">
                <input type="checkbox" name="terms" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                <span>
                  Accetto i <a href="/termini" className="login-forgot">Termini di servizio</a> e l&apos;<a href="/privacy" className="login-forgot">informativa privacy</a>.
                </span>
              </label>
            </>
          )}
          {error && <p className="auth-msg auth-err" role="alert">{error}</p>}
          <button type="submit" className="signup-submit" disabled={busy}>
            {busy ? "Invio in corso" : "Inviami il codice"}
          </button>
          <button
            type="button"
            className="login-forgot auth-linkbtn"
            onClick={() => {
              if (!email.trim()) {
                setError("Scrivi prima la tua email.");
                return;
              }
              setError("");
              setInfo("Inserisci il codice che hai già ricevuto.");
              setStep("code");
            }}
          >
            Ho già un codice
          </button>
          {mode === "login" && (
            <a href="/privacy" className="login-forgot">Informativa privacy</a>
          )}
        </form>
      ) : (
        <form className="signup-form" onSubmit={verify}>
          {info && <p className="auth-msg" role="status">{info}</p>}
          <label>
            Codice
            <input
              type="text"
              name="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,8}"
              maxLength={8}
              placeholder="Codice"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="auth-code"
            />
          </label>
          {error && <p className="auth-msg auth-err" role="alert">{error}</p>}
          <button type="submit" className="signup-submit" disabled={busy || code.length < 6}>
            {busy ? "Controllo" : mode === "signup" ? "Crea account" : "Accedi"}
          </button>
          <div className="auth-links">
            <button type="button" className="login-forgot auth-linkbtn" onClick={() => sendCode()} disabled={busy}>
              Invia un nuovo codice
            </button>
            <button type="button" className="login-forgot auth-linkbtn" onClick={() => { setStep("email"); setCode(""); setError(""); }}>
              Cambia email
            </button>
          </div>
        </form>
      )}
    </>
  );
}
