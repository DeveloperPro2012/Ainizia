"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  cancelLoginAction,
  loginAction,
  resendLoginCodeAction,
  resendSignupCodeAction,
  signupAction,
  verifyLoginCodeAction,
  verifySignupAction,
} from "@/app/actions/auth-flow";
import { PASSWORD_MIN } from "@/lib/signup-validate";

type Props = { mode: "login" | "signup"; next: string; failed?: boolean; pendingEmail?: string };

const GOOGLE = (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export default function AuthForm({ mode, next, failed, pendingEmail }: Props) {
  const [step, setStep] = useState<"form" | "code">(pendingEmail ? "code" : "form");
  const [email, setEmail] = useState(pendingEmail ?? "");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("Italia");
  const [company, setCompany] = useState("");
  const [source, setSource] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [code, setCode] = useState("");
  const [terms, setTerms] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(failed ? "Accesso non riuscito. Riprova." : "");
  const [info, setInfo] = useState(pendingEmail ? `Inserisci il codice che ti abbiamo scritto a ${pendingEmail}.` : "");

  const finish = () => window.location.assign(next);

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (mode === "signup" && !adult) return setError("Il servizio è riservato a chi ha almeno 18 anni.");
    if (mode === "signup" && !terms) return setError("Per creare l'account devi accettare i Termini e l'informativa privacy.");
    setBusy(true);
    try {
      const res =
        mode === "login"
          ? await loginAction(email, password)
          : await signupAction({ email, password, firstName, lastName, country, company, source, marketing, adult, terms });
      if (!res.ok) return setError(res.error);
      setPassword("");
      if (res.next === "done") return finish();
      setInfo(
        mode === "signup"
          ? `Ti abbiamo scritto a ${res.email ?? email.trim()}. Inserisci il codice che trovi nell'email. Se non arriva e hai già un account con questa email, torna indietro e usa «Password dimenticata» dall'accesso.`
          : `Ti abbiamo scritto a ${res.email ?? email.trim()}. Inserisci il codice che trovi nell'email.`,
      );
      setStep("code");
    } catch {
      setError("Il server non risponde. Controlla la connessione e riprova.");
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = mode === "login" ? await verifyLoginCodeAction(code) : await verifySignupAction(email, code);
      if (!res.ok) return setError(res.error);
      finish();
    } catch {
      setError("Il server non risponde. Controlla la connessione e riprova.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setBusy(true);
    const res = mode === "login" ? await resendLoginCodeAction() : await resendSignupCodeAction(email);
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "Non riesco a inviare il codice. Riprova.");
    setInfo("Nuovo codice inviato. Controlla anche la cartella dello spam.");
  }

  async function back() {
    if (mode === "login") await cancelLoginAction();
    setStep("form");
    setCode("");
    setError("");
    setInfo("");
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

  const signup = mode === "signup";

  return (
    <>
      {step === "form" && (
        <>
          <div className="signup-social" style={{ gridTemplateColumns: "1fr" }}>
            <button type="button" className="signup-social-btn" onClick={google}>
              {GOOGLE}
              Continua con Google
            </button>
            <button type="button" className="signup-social-btn" disabled title="Disponibile più avanti">
              Continua con Apple (in arrivo)
            </button>
          </div>
          <p className="signup-or"><span>oppure con email e password</span></p>
        </>
      )}

      {step === "form" ? (
        <form className="signup-form" onSubmit={submitForm}>
          {signup && (
            <div className="signup-form-row">
              <label>
                Nome
                <input type="text" name="firstName" required autoComplete="given-name" maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label>
                Cognome
                <input type="text" name="lastName" required autoComplete="family-name" maxLength={60} value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </label>
            </div>
          )}
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" placeholder="Inserisci la tua email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? PASSWORD_MIN : undefined}
              maxLength={72}
              placeholder={signup ? `Almeno ${PASSWORD_MIN} caratteri` : "La tua password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {!signup && <a href="/password-dimenticata" className="login-forgot">Password dimenticata?</a>}
          {signup && (
            <>
              <label>
                Paese
                <input type="text" name="country" required autoComplete="country-name" maxLength={60} value={country} onChange={(e) => setCountry(e.target.value)} />
              </label>
              <label>
                Azienda (facoltativo)
                <input type="text" name="company" autoComplete="organization" maxLength={100} value={company} onChange={(e) => setCompany(e.target.value)} />
              </label>
              <label>
                Come ci hai conosciuto (facoltativo)
                <input type="text" name="source" maxLength={60} placeholder="Un amico, un social, una ricerca..." value={source} onChange={(e) => setSource(e.target.value)} />
              </label>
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
              <label className="signup-check">
                <input type="checkbox" name="marketing" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
                <span>Voglio ricevere novità e consigli da Ainizia (facoltativo).</span>
              </label>
            </>
          )}
          {error && <p className="auth-msg auth-err" role="alert">{error}</p>}
          <button type="submit" className="signup-submit" disabled={busy}>
            {busy ? "Un momento" : signup ? "Crea account e invia il codice" : "Continua"}
          </button>
          {!signup && <a href="/privacy" className="login-forgot">Informativa privacy</a>}
        </form>
      ) : (
        <form className="signup-form" onSubmit={submitCode}>
          {info && <p className="auth-msg" role="status">{info}</p>}
          <label>
            Codice di verifica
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
            {busy ? "Controllo" : signup ? "Conferma e crea account" : "Accedi"}
          </button>
          <div className="auth-links">
            <button type="button" className="login-forgot auth-linkbtn" onClick={resend} disabled={busy}>Invia un nuovo codice</button>
            <button type="button" className="login-forgot auth-linkbtn" onClick={back}>Indietro</button>
          </div>
        </form>
      )}
    </>
  );
}
