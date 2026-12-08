import AuthForm from "@/components/auth/AuthForm";
import { safeNext } from "@/lib/auth";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  return (
    <main className="signup-page">
      <div className="signup-frame">
        <aside className="signup-aside">
          <div className="signup-aside-copy">
            <p>IL TUO PROGETTO, CON IL PIANO GIUSTO</p>
            <h1>PARTI<br />BENE.</h1>
          </div>
          <img
            className="signup-mascot"
            src="/ainizia-mascot-v2.png"
            alt="Mascotte Ainizia con un fascicolo di progetto"
          />
        </aside>

        <section className="signup-form-panel" aria-labelledby="signup-title">
          <header className="signup-nav">
            <span className="signup-brand">
              <img className="signup-brand-icon" src="/ainizia-icon-dark.png" alt="" />
              <img className="signup-logo" src="/ainizia-logo-dark.png" alt="Ainizia" />
            </span>
            <a href={`/login?next=${encodeURIComponent(next)}`} className="signup-login">Hai già un account? Accedi</a>
          </header>

          <div className="signup-form-wrap">
            <h2 id="signup-title">Crea il tuo account</h2>
            <p className="signup-intro">Compila i dati, poi ti mandiamo un codice di verifica via email.</p>

            <AuthForm mode="signup" next={next} failed={!!sp.error} />
          </div>
        </section>
      </div>
    </main>
  );
}
