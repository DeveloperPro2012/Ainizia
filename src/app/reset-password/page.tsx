export default function ResetPasswordPage() {
  return (
    <main className="signup-page">
      <div className="signup-frame">
        <aside className="signup-aside">
          <div className="signup-aside-copy">
            <p>ULTIMO PASSO</p>
            <h1>NUOVA<br />PASSWORD.</h1>
          </div>
          <img
            className="signup-mascot"
            src="/ainizia-mascot.png"
            alt="Mascotte Ainizia con un fascicolo di progetto"
          />
        </aside>

        <section className="signup-form-panel" aria-labelledby="reset-title">
          <header className="signup-nav">
            <span className="signup-brand">
              <img className="signup-brand-icon" src="/ainizia-icon-dark.png" alt="" />
              <img className="signup-logo" src="/ainizia-logo-dark.png" alt="Ainizia" />
            </span>
            <a href="/login" className="signup-login">Torna all&apos;accesso</a>
          </header>

          <div className="signup-form-wrap">
            <h2 id="reset-title">Scegli una nuova password</h2>
            <p className="signup-intro">
              Usa una password che non hai già usato altrove.
            </p>

            <form className="signup-form">
              <label>
                Nuova password
                <input type="password" name="password" autoComplete="new-password" placeholder="Crea una nuova password" />
              </label>
              <label>
                Conferma nuova password
                <input type="password" name="password-confirm" autoComplete="new-password" placeholder="Ripeti la nuova password" />
              </label>
              <a href="/login" className="signup-submit">Salva la password</a>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
