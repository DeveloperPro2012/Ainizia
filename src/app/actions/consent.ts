"use server";

import { redirect } from "next/navigation";
import { getUser, safeNext } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { createAdminClient } from "@/lib/supabase/admin";

// Registra che chi e' collegato ha dichiarato di essere maggiorenne e ha accettato Termini e
// informativa privacy. La data la mette il server. Si scrive in app_metadata, che l'utente non
// puo' modificare da solo.
export async function acceptConsentAction(adult: boolean, terms: boolean, next: string): Promise<{ ok: false; error: string }> {
  const user = await getUser();
  if (!user) redirect("/login?next=/consenso");
  if (adult !== true) return { ok: false, error: "Il servizio è riservato a chi ha almeno 18 anni." };
  if (terms !== true) return { ok: false, error: "Per continuare bisogna accettare Termini e informativa privacy." };
  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.updateUserById(user.id, {
      app_metadata: { ...(user.app_metadata ?? {}), consent: { version: CONSENT_VERSION, at: new Date().toISOString(), adult: true } },
    });
    if (error) return { ok: false, error: "Non è stato possibile salvare. Riprova." };
  } catch {
    return { ok: false, error: "Non è stato possibile salvare. Riprova." };
  }
  redirect(safeNext(next, "/percorso"));
}
