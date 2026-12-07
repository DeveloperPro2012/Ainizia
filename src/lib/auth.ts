import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export async function getUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

// Pagine riservate: senza accesso si va al login e poi si torna qui.
export async function requireUser(next: string) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

// Accetta solo percorsi interni, per evitare redirect verso altri siti.
export function safeNext(next: string | null | undefined, fallback = "/progetti") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
