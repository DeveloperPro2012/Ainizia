import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Il dispositivo non ha (o non ha più) la verifica del codice: si chiude la sessione e si riparte
// dall'accesso con email, password e codice.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNext(searchParams.get("next"), "/percorso");
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${origin}/login?next=${encodeURIComponent(next)}`);
}
