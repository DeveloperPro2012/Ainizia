"use server";

import { createClient as createPlainClient } from "@supabase/supabase-js";
import { CONSENT_VERSION } from "@/lib/consent";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { validateSignup } from "@/lib/signup-validate";
import { gateActive, markDeviceVerified, requiresCode, sessionFromRecentPassword } from "@/lib/verify-server";

// Accesso e registrazione con email, password e codice di verifica.
// Il browser non è fidato: password, codice e consenso si controllano qui.
export type Step = { ok: true; next: "code" | "done"; email?: string } | { ok: false; error: string };

const GENERIC = "Non è stato possibile completare l'operazione. Riprova.";
const CODE_ERR = "Codice non valido o scaduto. Controlla le cifre o chiedine uno nuovo.";

// Client senza memoria: serve solo a controllare un codice, non crea nessuna sessione nel browser.
function throwaway() {
  return createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function rateMsg(status?: number) {
  return status === 429 ? "Troppi tentativi. Aspetta qualche minuto e riprova." : null;
}

async function sendLoginCode(email: string): Promise<string | null> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  return error ? rateMsg(error.status) ?? "Non riesco a inviare il codice. Riprova." : null;
}

export async function loginAction(email: string, password: string): Promise<Step> {
  const mail = String(email ?? "").trim().toLowerCase();
  if (!mail || typeof password !== "string" || !password) return { ok: false, error: "Scrivi email e password." };
  if (gateActive() && !process.env.AUTH_COOKIE_SECRET) return { ok: false, error: "Accesso non disponibile: configurazione incompleta." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: mail, password });
  if (error || !data.user) {
    return { ok: false, error: rateMsg(error?.status) ?? "Email o password non corretti. Se non hai ancora una password, usa «Password dimenticata»." };
  }
  // Google e Apple hanno già la loro verifica: niente codice.
  if (!requiresCode(data.user.app_metadata)) return { ok: true, next: "done" };
  const sent = await sendLoginCode(mail);
  if (sent) {
    await supabase.auth.signOut();
    return { ok: false, error: sent };
  }
  return { ok: true, next: "code", email: mail };
}

export async function resendLoginCodeAction(): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { ok: false, error: "Sessione scaduta. Accedi di nuovo." };
  if (!(await sessionFromRecentPassword())) return { ok: false, error: "Sessione scaduta. Accedi di nuovo." };
  const sent = await sendLoginCode(data.user.email);
  return sent ? { ok: false, error: sent } : { ok: true };
}

export async function verifyLoginCodeAction(code: string): Promise<Step> {
  const token = String(code ?? "").replace(/\D/g, "");
  if (token.length < 6) return { ok: false, error: CODE_ERR };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user?.email) return { ok: false, error: "Sessione scaduta. Accedi di nuovo." };
  // La sessione deve nascere da una password inserita da poco: un codice da solo non basta.
  if (!(await sessionFromRecentPassword())) {
    await supabase.auth.signOut();
    return { ok: false, error: "Sessione scaduta. Accedi di nuovo con email e password." };
  }
  const { error } = await throwaway().auth.verifyOtp({ email: user.email, token, type: "email" });
  if (error) return { ok: false, error: rateMsg(error.status) ?? CODE_ERR };
  if (!(await markDeviceVerified(user.id))) return { ok: false, error: GENERIC };
  return { ok: true, next: "done" };
}

// Annulla un accesso a metà (password giusta, codice non ancora inserito).
export async function cancelLoginAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function signupAction(raw: unknown): Promise<Step> {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  if (r.adult !== true) return { ok: false, error: "Il servizio è riservato a chi ha almeno 18 anni." };
  if (r.terms !== true) return { ok: false, error: "Per creare l'account devi accettare i Termini e l'informativa privacy." };
  const v = validateSignup(raw);
  if (!v.ok) return v;
  if (gateActive() && !process.env.AUTH_COOKIE_SECRET) return { ok: false, error: "Registrazione non disponibile: configurazione incompleta." };
  const d = v.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      data: {
        full_name: `${d.firstName} ${d.lastName}`.slice(0, 60),
        first_name: d.firstName,
        last_name: d.lastName,
        country: d.country,
        company: d.company,
        source: d.source,
        marketing: d.marketing,
        signup_consent: CONSENT_VERSION,
      },
    },
  });
  if (error) {
    return { ok: false, error: rateMsg(error.status) ?? "Non è stato possibile creare l'account. Se hai già un account, accedi." };
  }
  // Con un'email già registrata Supabase non lo dice (per riservatezza): si prosegue uguale,
  // l'eventuale codice arriva solo al vero proprietario.
  return { ok: true, next: "code", email: d.email };
}

export async function resendSignupCodeAction(email: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email: String(email ?? "").trim().toLowerCase() });
  return error ? { ok: false, error: rateMsg(error.status) ?? "Non riesco a inviare il codice. Riprova." } : { ok: true };
}

export async function verifySignupAction(email: string, code: string): Promise<Step> {
  const token = String(code ?? "").replace(/\D/g, "");
  const mail = String(email ?? "").trim().toLowerCase();
  if (token.length < 6 || !mail) return { ok: false, error: CODE_ERR };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ email: mail, token, type: "signup" });
  const user = data?.user;
  if (error || !user) return { ok: false, error: rateMsg(error?.status) ?? CODE_ERR };
  // Solo account appena creati: questo passaggio non deve servire a entrare in un account vecchio.
  if (Date.now() - new Date(user.created_at).getTime() > 60 * 60 * 1000) {
    await supabase.auth.signOut();
    return { ok: false, error: "Account già esistente. Accedi con email e password." };
  }
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  if (meta.signup_consent === CONSENT_VERSION) {
    try {
      await createAdminClient().auth.admin.updateUserById(user.id, {
        app_metadata: { ...(user.app_metadata ?? {}), consent: { version: CONSENT_VERSION, at: new Date().toISOString(), adult: true } },
      });
    } catch {
      /* se non si salva, la schermata di consenso lo chiederà al primo ingresso */
    }
  }
  if (!(await markDeviceVerified(user.id))) return { ok: false, error: GENERIC };
  return { ok: true, next: "done" };
}

export async function forgotPasswordAction(email: string, origin: string): Promise<{ ok: boolean; error?: string }> {
  const mail = String(email ?? "").trim().toLowerCase();
  if (!mail) return { ok: false, error: "Scrivi la tua email." };
  let base = "";
  try {
    base = new URL(origin).origin;
  } catch {
    base = "";
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(mail, {
    redirectTo: base ? `${base}/auth/callback?next=/nuova-password` : undefined,
  });
  // Stessa risposta se l'email esiste o no.
  if (error && error.status === 429) return { ok: false, error: "Troppi tentativi. Aspetta qualche minuto e riprova." };
  return { ok: true };
}

export async function setNewPasswordAction(password: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { ok: false, error: "Il link non è più valido. Chiedine uno nuovo." };
  const check = validateSignup({ email: data.user.email, password, firstName: "x", lastName: "x", country: "xx" });
  if (!check.ok) return { ok: false, error: check.error };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: "Non è stato possibile salvare la password. Riprova." };
  // Dopo il reset si rientra con password e codice.
  await supabase.auth.signOut();
  return { ok: true };
}
