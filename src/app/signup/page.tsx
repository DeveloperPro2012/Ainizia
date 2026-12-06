import { getLogo } from "@/lib/logos";

const SOCIAL = [
  { name: "Apple", label: "Continua con Apple", color: "#000029" },
  { name: "Google", label: "Continua con Google", color: "" },
];

export default function SignupPage() {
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
            <a href="/login" className="signup-login">Hai già un account? Accedi</a>
          </header>

          <div className="signup-form-wrap">
            <h2 id="signup-title">Crea il tuo account</h2>
            <p className="signup-intro">Salva i tuoi piani e riprendi quando vuoi.</p>

            <div className="signup-social">
              {SOCIAL.map((p) => {
                const logo = getLogo(p.name);
                return (
                  <a key={p.name} href="/questionario" className="signup-social-btn">
                    {p.name === "Google" ? (
                      <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden>
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                    ) : (
                      logo && (
                        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                          <path d={logo.path} fill={p.color} />
                        </svg>
                      )
                    )}
                    {p.label}
                  </a>
                );
              })}
            </div>
            <p className="signup-or"><span>oppure con email</span></p>

            <form className="signup-form">
              <label>
                Nome e cognome
                <input type="text" name="name" autoComplete="name" placeholder="Inserisci il tuo nome" />
              </label>
              <label>
                Email
                <input type="email" name="email" autoComplete="email" placeholder="Inserisci la tua email" />
              </label>
              <div className="signup-form-row">
                <label>
                  Password
                  <input type="password" name="password" autoComplete="new-password" placeholder="Crea una password" />
                </label>
                <label>
                  Conferma password
                  <input type="password" name="password-confirm" autoComplete="new-password" placeholder="Ripeti la password" />
                </label>
              </div>
              <label className="signup-check">
                <input type="checkbox" name="updates" />
                <span>Desidero ricevere aggiornamenti sul prodotto.</span>
              </label>
              <label className="signup-check">
                <input type="checkbox" name="terms" />
                <span>Accetto termini e informativa privacy.</span>
              </label>
              <a href="/questionario" className="signup-submit">Crea account</a>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
