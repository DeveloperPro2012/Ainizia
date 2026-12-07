import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client lato server con la sessione dell'utente: le regole RLS valgono.
export async function createClient() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => {
          try {
            list.forEach(({ name, value, options }) => store.set(name, value, options));
          } catch {
            /* chiamato da un Server Component: il proxy aggiorna la sessione */
          }
        },
      },
    },
  );
}
