// Consenso alla registrazione: maggiore età, Termini e informativa privacy.
// Lo stato sta in app_metadata (lo scrive solo il server, l'utente non puo' modificarlo da solo):
// app_metadata.consent = { version, at, adult }. Chi ha una versione vecchia deve accettare di nuovo.
// [TESTI DEFINITIVI DA FAR RIVEDERE A UN PROFESSIONISTA: cambiare la versione quando cambiano]
export const CONSENT_VERSION = "2026-12-bozza-1";

export function hasConsent(appMetadata: unknown): boolean {
  const c = (appMetadata as { consent?: { version?: unknown; adult?: unknown } } | null | undefined)?.consent;
  return !!c && c.version === CONSENT_VERSION && c.adult === true;
}

// Le pagine dell'area personale richiedono il consenso. Pagine pubbliche, accesso, informative e
// ritorni (Google, pagamenti) restano fuori, cosi' non si crea nessun giro senza uscita.
const PROTECTED = ["/documenti", "/chat", "/percorso", "/progetti", "/abbonamento", "/impostazioni", "/questionario", "/salva"];

export function consentRequiredFor(pathname: string, method: string): boolean {
  if (method !== "GET") return false;
  return PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
