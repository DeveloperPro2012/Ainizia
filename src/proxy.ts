import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { consentRequiredFor, hasConsent } from "@/lib/consent";
import { VERIFY_COOKIE, checkVerify, requiresCode, verifyGateActive } from "@/lib/verify";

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
  // Se l'indirizzo di ritorno non è tra quelli ammessi in Supabase, il link dell'email atterra sulla
  // home con ?code=. Il codice vale comunque: lo si porta al ritorno e da lì alla nuova password.
  const landing = request.nextUrl;
  if (landing.pathname === "/" && landing.searchParams.get("code")) {
    const url = landing.clone();
    url.pathname = "/auth/callback";
    url.search = `?code=${encodeURIComponent(landing.searchParams.get("code")!)}&next=/nuova-password`;
    return NextResponse.redirect(url);
  }
  const { data } = await supabase.auth.getUser();
  // Chi e' collegato ma non ha ancora confermato maggiore età, Termini e privacy passa dalla
  // schermata di consenso (vale anche per l'accesso con Google).
  const { pathname, search } = request.nextUrl;
  // Chi è entrato con email e password deve aver confermato il codice su questo dispositivo
  // (cookie firmato, 30 giorni). Senza, si riparte dall'accesso. Vale per ogni metodo, anche le azioni.
  const secret = process.env.AUTH_COOKIE_SECRET;
  if (
    data.user &&
    consentRequiredFor(pathname, "GET") &&
    requiresCode(data.user.app_metadata) &&
    verifyGateActive(secret, process.env.NODE_ENV) &&
    !(await checkVerify(request.cookies.get(VERIFY_COOKIE)?.value, data.user.id, secret))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/reverify";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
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
  matcher: ["/((?!_next/static|_next/image|favicon.ico|s/|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)"],
};
