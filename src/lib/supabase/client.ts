import { createBrowserClient } from "@supabase/ssr";

// Client per il browser: usa solo la chiave pubblica (publishable).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
