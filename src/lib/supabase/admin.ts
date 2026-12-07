import { createClient } from "@supabase/supabase-js";

// Solo codice server. Salta le regole RLS: usare unicamente per azioni che
// l'utente non puo' fare da solo (per ora: eliminare il proprio account).
// Mai importare questo file da un componente "use client".
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY mancante");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
