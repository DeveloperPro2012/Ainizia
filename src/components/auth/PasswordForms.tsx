"use client";

import { useState } from "react";
import { forgotPasswordAction, setNewPasswordAction } from "@/app/actions/auth-flow";
import { PASSWORD_MIN } from "@/lib/signup-validate";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await forgotPasswordAction(email, window.location.origin);
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "Riprova.");
    setDone(true);
  }

  if (done) {
    return (
      <div className="signup-form">
        <p className="auth-msg" role="status">Se l&apos;email è registrata, ti abbiamo scritto un link per scegliere una nuova password. Controlla anche lo spam.</p>
        <a href="/login" className="login-forgot">Torna all&apos;accesso</a>
      </div>
    );
  }
  return (
    <form className="signup-form" onSubmit={submit}>
      <label>
        Email
        <input type="email" required autoComplete="email" placeholder="Inserisci la tua email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {error && <p className="auth-msg auth-err" role="alert">{error}</p>}
      <button type="submit" className="signup-submit" disabled={busy}>{busy ? "Invio in corso" : "Inviami il link"}</button>
      <a href="/login" className="login-forgot">Torna all&apos;accesso</a>
    </form>
  );
}

export function NewPasswordForm() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== again) return setError("Le due password non coincidono.");
    setBusy(true);
    const res = await setNewPasswordAction(password);
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "Riprova.");
    window.location.assign("/login");
  }

  return (
    <form className="signup-form" onSubmit={submit}>
      <label>
        Nuova password
        <input type="password" required minLength={PASSWORD_MIN} maxLength={72} autoComplete="new-password" placeholder={`Almeno ${PASSWORD_MIN} caratteri`} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label>
        Ripeti la password
        <input type="password" required minLength={PASSWORD_MIN} maxLength={72} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />
      </label>
      {error && <p className="auth-msg auth-err" role="alert">{error}</p>}
      <button type="submit" className="signup-submit" disabled={busy}>{busy ? "Salvo" : "Salva la password"}</button>
    </form>
  );
}
