import { NewPasswordForm } from "@/components/auth/PasswordForms";

export default function Page() {
  return (
    <main className="signup-page">
      <div className="signup-frame">
        <aside className="signup-aside">
          <div className="signup-aside-copy">
            <p>RECUPERO ACCESSO</p>
            <h1>NESSUN<br />PROBLEMA.</h1>
          </div>
          <img className="signup-mascot" src="/ainizia-mascot-v2.png" alt="Mascotte Ainizia con un fascicolo di progetto" />
        </aside>
        <section className="signup-form-panel" aria-labelledby="pw-title">
          <header className="signup-nav">
            <span className="signup-brand">
              <img className="signup-brand-icon" src="/ainizia-icon-dark.png" alt="" />
              <img className="signup-logo" src="/ainizia-logo-dark.png" alt="Ainizia" />
            </span>
            <a href="/login" className="signup-login">Torna all&apos;accesso</a>
          </header>
          <div className="signup-form-wrap">
            <h2 id="pw-title">Scegli una nuova password</h2>
            <p className="signup-intro">Dopo averla salvata rientri con email, password e codice.</p>
            <NewPasswordForm />
          </div>
        </section>
      </div>
    </main>
  );
}
