import type { Mail } from "./email-templates.ts";

// Invio con Resend (API HTTP, nessuna dipendenza). Solo server. Se mancano chiave o mittente non
// invia e non dà errore: un'email mancata non deve mai bloccare un pagamento o un accesso.
// Con il mittente di prova (onboarding@resend.dev) Resend consegna solo all'indirizzo del proprietario.
export async function sendEmail(to: string | null | undefined, mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: mail.subject, text: mail.text, html: mail.html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("email: invio rifiutato", res.status);
    return res.ok;
  } catch (e) {
    console.error("email: invio fallito", e instanceof Error ? e.message : e);
    return false;
  }
}

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:4000").replace(/\/$/, "");
}
