// Controllo dei dati di registrazione. Il browser non è fidato: si ricontrolla tutto sul server.
export type SignupData = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  country: string;
  company: string;
  source: string;
  marketing: boolean;
};

export type SignupResult = { ok: true; data: SignupData } | { ok: false; error: string };

const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max + 1);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_MIN = 10;

export function validateSignup(raw: unknown): SignupResult {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const email = clean(r.email, 254).toLowerCase();
  const password = typeof r.password === "string" ? r.password : "";
  const firstName = clean(r.firstName, 60);
  const lastName = clean(r.lastName, 60);
  const country = clean(r.country, 60);
  const company = clean(r.company, 100);
  const source = clean(r.source, 60);
  const local = email.split("@")[0];

  if (!EMAIL.test(email) || email.length > 254) return { ok: false, error: "Controlla l'email." };
  if (password.length < PASSWORD_MIN) return { ok: false, error: `La password deve avere almeno ${PASSWORD_MIN} caratteri.` };
  if (password.length > 72) return { ok: false, error: "La password può avere al massimo 72 caratteri." };
  if (password.toLowerCase() === email || (local.length >= 4 && password.toLowerCase().includes(local))) {
    return { ok: false, error: "La password non deve contenere l'email." };
  }
  if (!firstName || firstName.length > 60) return { ok: false, error: "Scrivi il nome (massimo 60 caratteri)." };
  if (!lastName || lastName.length > 60) return { ok: false, error: "Scrivi il cognome (massimo 60 caratteri)." };
  if (country.length < 2 || country.length > 60) return { ok: false, error: "Scrivi il paese." };
  if (company.length > 100) return { ok: false, error: "Il nome dell'azienda è troppo lungo." };
  if (source.length > 60) return { ok: false, error: "La risposta su come ci hai conosciuto è troppo lunga." };
  return { ok: true, data: { email, password, firstName, lastName, country, company, source, marketing: r.marketing === true } };
}
