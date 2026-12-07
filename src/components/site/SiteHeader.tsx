"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { STACKS } from "./data";
import type { L } from "./data";
import { signOut } from "@/app/actions/auth";
import { Glyph, useL, useSite } from "./ui";

type Item = { title: L; desc: L; href: string; icon: ReactNode };
type Menu = { key: string; label: L; href?: string; items?: Item[] };

const STACK_LOGO: Record<string, string> = {
  "sito-vetrina": "Astro",
  "web-app": "Next.js",
  "e-commerce": "Shopify",
  "app-mobile": "Expo",
  automazione: "n8n",
  "estensione-browser": "WXT",
};

function Ico({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const MENUS: Menu[] = [
  {
    key: "prodotto",
    label: { it: "Prodotto", en: "Product" },
    items: [
      { title: { it: "Come funziona", en: "How it works" }, desc: { it: "Dal questionario al prompt, in tre passi.", en: "From questionnaire to prompt, in three steps." }, href: "/prodotto", icon: <Ico d="M4 6h16M4 12h10M4 18h6" /> },
      { title: { it: "Questionario", en: "Questionnaire" }, desc: { it: "Domande solo tecniche, una alla volta.", en: "Technical-only questions, one at a time." }, href: "/questionario", icon: <Ico d="M9 9a3 3 0 115 2c-1 1-2 1.5-2 3M12 18h.01" /> },
      { title: { it: "Report e prompt", en: "Report and prompts" }, desc: { it: "Stack, funzioni e prompt per Codex e ChatGPT.", en: "Stack, features and prompts for Codex and ChatGPT." }, href: "/prodotto#report", icon: <Ico d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6" /> },
      { title: { it: "Guida passo passo", en: "Step-by-step guide" }, desc: { it: "In arrivo: configurare ogni programma.", en: "Coming soon: setting up every program." }, href: "/prodotto#guida", icon: <Ico d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11" /> },
    ],
  },
  {
    key: "stack",
    label: { it: "Stack", en: "Stack" },
    items: STACKS.map((s) => ({
      title: s.name,
      desc: s.short,
      href: `/stack/${s.slug}`,
      icon: <Glyph name={STACK_LOGO[s.slug]} size={22} />,
    })),
  },
  {
    key: "risorse",
    label: { it: "Risorse", en: "Resources" },
    items: [
      { title: { it: "Domande frequenti", en: "FAQ" }, desc: { it: "Risposte brevi alle domande più comuni.", en: "Short answers to common questions." }, href: "/prezzi#faq", icon: <Ico d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" /> },
      { title: { it: "Tutti gli stack", en: "All stacks" }, desc: { it: "I sei tipi di prodotto a confronto.", en: "The six product types side by side." }, href: "/stack", icon: <Ico d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /> },
      { title: { it: "Accedi", en: "Log in" }, desc: { it: "Riprendi i tuoi progetti salvati.", en: "Pick up your saved projects." }, href: "/login", icon: <Ico d="M15 4h4v16h-4M10 8l4 4-4 4M14 12H4" /> },
    ],
  },
  { key: "prezzi", label: { it: "Prezzi", en: "Pricing" }, href: "/prezzi" },
];

export default function SiteHeader() {
  const l = useL();
  const { lang, setLang, signedIn } = useSite();
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [burger, setBurger] = useState(false);
  const root = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOpen(null);
    setBurger(false);
  }, [pathname]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setBurger(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function hover(key: string | null) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (key) setOpen(key);
    else closeTimer.current = setTimeout(() => setOpen(null), 140);
  }

  const current = MENUS.find((m) => m.key === open);

  return (
    <header className="lp-nav" ref={root}>
      <a href="/" className="lp-brand" aria-label="Ainizia">
        <img src="/ainizia-logo-light.png" alt="Ainizia" className="lp-brand-word" />
      </a>

      <nav className="lp-links" aria-label="Principale" onMouseLeave={() => hover(null)}>
        {MENUS.map((m) =>
          m.items ? (
            <button
              key={m.key}
              type="button"
              className={`lp-link-btn ${open === m.key ? "on" : ""}`}
              aria-expanded={open === m.key}
              onMouseEnter={() => hover(m.key)}
              onClick={() => setOpen(open === m.key ? null : m.key)}
            >
              {l(m.label)}
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                <path d="M2 4l3 3 3-3" />
              </svg>
            </button>
          ) : (
            <a key={m.key} href={m.href} className="lp-link-btn" onMouseEnter={() => hover(null)}>
              {l(m.label)}
            </a>
          ),
        )}
        {signedIn && (
          <a href="/percorso" className="lp-link-btn" onMouseEnter={() => hover(null)}>
            {l({ it: "Il mio percorso", en: "My path" })}
          </a>
        )}
      </nav>

      <div className="lp-actions">
        <div className="lp-lang" role="group" aria-label="Lingua">
          <button type="button" className={lang === "it" ? "on" : ""} onClick={() => setLang("it")} aria-pressed={lang === "it"}>
            IT
          </button>
          <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>
            EN
          </button>
        </div>
        {signedIn ? (
          <>
            <form action={signOut} className="lp-hide-sm">
              <button type="submit" className="lp-pill">
                {l({ it: "Esci", en: "Log out" })}
              </button>
            </form>
            <a href="/progetti" className="lp-pill lp-pill-fill">
              {l({ it: "I miei progetti", en: "My projects" })}
            </a>
          </>
        ) : (
          <>
            <a href="/login" className="lp-pill lp-hide-sm">
              {l({ it: "Accedi", en: "Log in" })}
            </a>
            <a href="/signup" className="lp-pill lp-pill-fill">
              {l({ it: "Inizia gratis", en: "Start for free" })}
            </a>
          </>
        )}
        <button type="button" className="lp-burger" aria-label="Menu" aria-expanded={burger} onClick={() => setBurger(!burger)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            {burger ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {current?.items && (
        <div className="lp-drop" onMouseEnter={() => hover(current.key)} onMouseLeave={() => hover(null)}>
          <div className={`lp-drop-grid ${current.items.length > 4 ? "wide" : ""}`}>
            {current.items.map((it) => (
              <a key={it.href + l(it.title)} href={it.href} className="lp-drop-item">
                <span className="lp-drop-ico">{it.icon}</span>
                <span>
                  <strong>{l(it.title)}</strong>
                  <small>{l(it.desc)}</small>
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {burger && (
        <div className="lp-mobile">
          {MENUS.map((m) => (
            <div key={m.key}>
              {m.items ? (
                <>
                  <h4>{l(m.label)}</h4>
                  {m.items.map((it) => (
                    <a key={it.href + l(it.title)} href={it.href}>
                      {l(it.title)}
                    </a>
                  ))}
                </>
              ) : (
                <a href={m.href}>{l(m.label)}</a>
              )}
            </div>
          ))}
          {signedIn && (
            <div>
              <a href="/percorso">{l({ it: "Il mio percorso", en: "My path" })}</a>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
