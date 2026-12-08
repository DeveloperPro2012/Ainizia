import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { consentRequiredFor, hasConsent } from "@/lib/consent";

// Tiene aggiornata la sessione di accesso a ogni richiesta.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  // Chi e' collegato ma non ha ancora confermato maggiore età, Termini e privacy passa dalla
  // schermata di consenso (vale anche per l'accesso con Google).
  const { pathname, search } = request.nextUrl;
  if (data.user && consentRequiredFor(pathname, request.method) && !hasConsent(data.user.app_metadata)) {
    const url = request.nextUrl.clone();
    url.pathname = "/consenso";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)"],
};
