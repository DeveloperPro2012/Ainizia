"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { useL, useSite } from "./ui";

const DASHBOARD_ROUTES = ["/documenti", "/chat", "/percorso", "/progetti", "/abbonamento", "/impostazioni", "/salva"];

const NAV = [
  { href: "/percorso", it: "Home", en: "Home", icon: <><path d="M5 18h5a4 4 0 004-4V7h5" /><circle cx="5" cy="18" r="2" /><circle cx="19" cy="6" r="2" /></> },
  { href: "/chat", it: "Percorso", en: "Path", icon: <><path d="M4 5h16v11H9l-5 4z" /></> },
  { href: "/documenti", it: "Documenti", en: "Documents", icon: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></> },
  { href: "/progetti", it: "Progetti", en: "Projects", icon: <><path d="M4 7h6l2 2h8v9H4z" /><path d="M4 7V5h6l2 2" /></> },
];

// Iniziali dall'indirizzo email: "mario.rossi@..." diventa "MR", "anna@..." diventa "A".
function initials(email: string | null) {
  const parts = (email ?? "").split("@")[0].split(/[._\-+\s]+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]).join("");
  return (letters || "A").toUpperCase();
}

function DashboardShell({ children, email }: { children: ReactNode; email: string | null }) {
  const pathname = usePathname();
  const l = useL();
  const { lang, setLang, signedIn } = useSite();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Il menu si chiude con Esc (e il focus torna al pulsante) o cliccando fuori.
  useEffect(() => {
    if (!accountOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAccountOpen(false);
        accountRef.current?.querySelector<HTMLButtonElement>(".db-account-trigger")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [accountOpen]);

  return (
    <div className="db-shell">
      <div className="db-workspace">
        <header className="db-topbar">
          <a href="/" className="db-brand" aria-label="Ainizia">
            <img src="/ainizia-logo-light.png" alt="Ainizia" />
          </a>
          <nav className="db-topnav" aria-label={l({ it: "Navigazione dashboard", en: "Dashboard navigation" })}>
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return <a key={item.href} href={item.href} className={active ? "on" : ""} aria-current={active ? "page" : undefined}>{l({ it: item.it, en: item.en })}</a>;
            })}
          </nav>
          <div className="db-actions">
            <div className="db-language" role="group" aria-label={l({ it: "Lingua", en: "Language" })}>
              <button type="button" className={lang === "it" ? "on" : ""} onClick={() => setLang("it")} aria-pressed={lang === "it"}>IT</button>
              <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
            </div>
            {signedIn ? <div className="db-account" ref={accountRef}>
              <button type="button" className="db-account-trigger" onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen} aria-controls="dashboard-account-menu" aria-label={l({ it: "Apri menu account", en: "Open account menu" })} title={email ?? undefined}>{initials(email)}</button>
              {accountOpen && <div id="dashboard-account-menu" className="db-account-menu">
                {email && <p className="db-account-id"><span>{l({ it: "Collegato come", en: "Signed in as" })}</span>{email}</p>}
                <a href="/impostazioni" onClick={() => setAccountOpen(false)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0114 0" /></svg>
                  {l({ it: "Profilo e impostazioni", en: "Profile and settings" })}
                </a>
                <a href="/abbonamento" onClick={() => setAccountOpen(false)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M4 10h16M8 15h2" /></svg>
                  {l({ it: "Abbonamento", en: "Subscription" })}
                </a>
                <a href="/" onClick={() => setAccountOpen(false)}>{l({ it: "Torna al sito", en: "Back to website" })}</a>
                <form action={signOut}><button type="submit">{l({ it: "Esci", en: "Log out" })}</button></form>
              </div>}
            </div> : <a className="db-login-link" href="/login">{l({ it: "Accedi", en: "Log in" })}</a>}
          </div>
        </header>
        <main className="db-main">{children}</main>
      </div>
    </div>
  );
}

export default function AppFrame({ children, email = null }: { children: ReactNode; email?: string | null }) {
  const pathname = usePathname();
  const dashboard = DASHBOARD_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));

  if (dashboard) return <DashboardShell email={email}>{children}</DashboardShell>;
  return <><SiteHeader /><main>{children}</main><SiteFooter /></>;
}
