export default function ForgotPasswordPage() {
  return (
    <main className="signup-page">
      <div className="signup-frame">
        <aside className="signup-aside">
          <div className="signup-aside-copy">
            <p>NESSUN PROBLEMA, SUCCEDE A TUTTI</p>
            <h1>RIPARTI<br />DA QUI.</h1>
          </div>
          <img
            className="signup-mascot"
            src="/ainizia-mascot.png"
            alt="Mascotte Ainizia con un fascicolo di progetto"
          />
        </aside>

        <section className="signup-form-panel" aria-labelledby="forgot-title">
          <header className="signup-nav">
            <span className="signup-brand">
              <img className="signup-brand-icon" src="/ainizia-icon-dark.png" alt="" />
              <img className="signup-logo" src="/ainizia-logo-dark.png" alt="Ainizia" />
            </span>
            <a href="/login" className="signup-login">Torna all&apos;accesso</a>
          </header>

          <div className="signup-form-wrap">
            <h2 id="forgot-title">Hai dimenticato la password?</h2>
            <p className="signup-intro">
              Inserisci la tua email: ti mandiamo un link per scegliere una nuova password.
            </p>

            <form className="signup-form">
              <label>
                Email
                <input type="email" name="email" autoComplete="email" placeholder="Inserisci la tua email" />
              </label>
              <a href="/reset-password" className="signup-submit">Invia il link</a>
            </form>

            <p className="login-forgot-note">
              Non arriva nulla? Controlla la cartella spam, poi riprova.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
