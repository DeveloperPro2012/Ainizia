// Verifica dell'accesso: email e password, poi un codice inviato per email. Solo per chi entra con
// email e password (Google e Apple hanno già la loro verifica). Dopo il codice il server dà un
// cookie firmato (HMAC) valido 30 giorni su quel dispositivo: senza, l'area personale non si apre.
export const VERIFY_COOKIE = "ainizia_v";
export const VERIFY_DAYS = 30;

const enc = new TextEncoder();

function toB64Url(buf: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toB64Url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

// Confronto a tempo costante, per non rivelare la firma giusta.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function signVerify(userId: string, secret: string, now = Date.now()): Promise<string> {
  const payload = `${userId}.${now + VERIFY_DAYS * 86400000}`;
  return `${payload}.${await hmac(secret, payload)}`;
}

export async function checkVerify(value: string | undefined, userId: string, secret: string | undefined, now = Date.now()): Promise<boolean> {
  if (!value || !secret) return false;
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const [uid, exp, sig] = parts;
  if (uid !== userId || !(Number(exp) > now)) return false;
  return safeEqual(sig, await hmac(secret, `${uid}.${exp}`));
}

// Il codice si chiede solo a chi è entrato con email e password.
export function requiresCode(appMetadata: unknown): boolean {
  return (appMetadata as { provider?: unknown } | null | undefined)?.provider === "email";
}

// La sessione è nata da una password entrata da poco? (campo amr del token: metodo e istante in secondi)
export function passwordRecently(amr: unknown, now = Date.now(), windowMs = 15 * 60 * 1000): boolean {
  if (!Array.isArray(amr)) return false;
  return amr.some((a) => {
    const m = a as { method?: unknown; timestamp?: unknown };
    return m?.method === "password" && typeof m.timestamp === "number" && now - m.timestamp * 1000 <= windowMs && m.timestamp * 1000 <= now + 60000;
  });
}

// Senza segreto il controllo è spento solo in sviluppo: in produzione si blocca tutto.
export function verifyGateActive(secret: string | undefined, nodeEnv: string | undefined): boolean {
  return !!secret || nodeEnv === "production";
}
