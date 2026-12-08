import AuthForm from "@/components/auth/AuthForm";
import { redirect } from "next/navigation";
import { getUser, safeNext } from "@/lib/auth";
import { hasVerifiedDevice, requiresCode, sessionFromRecentPassword } from "@/lib/verify-server";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  // Già dentro: si va avanti. Password giusta ma codice non ancora inserito: si riprende dal codice.
  const user = await getUser();
  let pendingEmail: string | undefined;
  if (user) {
    if (!requiresCode(user.app_metadata) || (await hasVerifiedDevice(user.id))) redirect(next);
    if (user.email && (await sessionFromRecentPassword())) pendingEmail = user.email;
  }
  return (
    <main className="signup-page">
      <div className="signup-frame">
        <aside className="signup-aside">
          <div className="signup-aside-copy">
            <p>I TUOI PIANI TI STANNO ASPETTANDO</p>
            <h1>BENTORNATO.</h1>
          </div>
          <img
            className="signup-mascot"
            src="/ainizia-mascot-v2.png"
            alt="Mascotte Ainizia con un fascicolo di progetto"
          />
        </aside>

        <section className="signup-form-panel" aria-labelledby="login-title">
          <header className="signup-nav">
            <span className="signup-brand">
              <img className="signup-brand-icon" src="/ainizia-icon-dark.png" alt="" />
              <img className="signup-logo" src="/ainizia-logo-dark.png" alt="Ainizia" />
            </span>
            <a href={`/signup?next=${encodeURIComponent(next)}`} className="signup-login">Non hai un account? Registrati</a>
          </header>

          <div className="signup-form-wrap">
            <h2 id="login-title">Accedi al tuo account</h2>
            <p className="signup-intro">Inserisci email e password. Poi ti mandiamo un codice di verifica via email.</p>

            <AuthForm mode="login" next={next} failed={!!sp.error} pendingEmail={pendingEmail} />
          </div>
        </section>
      </div>
    </main>
  );
}
