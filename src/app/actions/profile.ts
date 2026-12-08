"use server";

import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Salva il nome mostrato nell'app (nel profilo di accesso, senza tabelle nuove).
export async function updateNameAction(name: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Accedi per salvare il nome." };
  const clean = String(name ?? "").replace(/[\u0000-\u001f<>]/g, "").trim();
  if (clean.length > 60) return { ok: false, error: "Il nome può avere al massimo 60 caratteri." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ data: { full_name: clean } });
  if (error) return { ok: false, error: "Non è stato possibile salvare il nome. Riprova." };
  revalidatePath("/", "layout");
  return { ok: true };
}

// La guida iniziale e' stata vista (o saltata): non si mostra piu' da sola.
export async function completeOnboardingAction(): Promise<void> {
  const user = await getUser();
  if (!user) return;
  const supabase = await createClient();
  await supabase.auth.updateUser({ data: { onboarded: true } });
}
