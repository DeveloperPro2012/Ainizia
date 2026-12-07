"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Logo } from "@/lib/logos";
import type { L } from "./data";

export type Lang = "it" | "en";

type Site = { lang: Lang; setLang: (l: Lang) => void; logos: Record<string, Logo>; signedIn: boolean };

const SiteContext = createContext<Site>({ lang: "it", setLang: () => {}, logos: {}, signedIn: false });

export function SiteProvider({ logos, signedIn = false, children }: { logos: Record<string, Logo>; signedIn?: boolean; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("it");

  useEffect(() => {
    const saved = window.localStorage.getItem("dema-lang");
    if (saved === "en" || saved === "it") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function setLang(l: Lang) {
    setLangState(l);
    window.localStorage.setItem("dema-lang", l);
  }

  return <SiteContext.Provider value={{ lang, setLang, logos, signedIn }}>{children}</SiteContext.Provider>;
}

export function useSite() {
  return useContext(SiteContext);
}

/** Restituisce una funzione che sceglie il testo nella lingua corrente. */
export function useL() {
  const { lang } = useSite();
  return (x: L) => x[lang];
}

export function Glyph({ name, size = 22 }: { name: string; size?: number }) {
  const { logos } = useSite();
  const logo = logos[name] ?? null;
  if (!logo) {
    return (
      <span className="lp-glyph-fallback" style={{ width: size, height: size }} title={name}>
        {name.charAt(0)}
      </span>
    );
  }
  return (
    <svg role="img" aria-label={name} viewBox="0 0 24 24" width={size} height={size} className="lp-glyph">
      <title>{name}</title>
      <path d={logo.path} fill="currentColor" />
    </svg>
  );
}

/** Mostra l'elemento con una piccola animazione quando entra nella schermata. */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`lp-reveal ${seen ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/** Numero che sale da 0 al valore quando entra nella schermata. */
export function CountUp({ to, suffix = "", duration = 1400 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

export type Seg = { t: string; hl?: boolean };

/** Frase che si "accende" parola per parola mentre scorri. Le parole evidenziate diventano arancioni. */
export function HighlightText({ segs }: { segs: Seg[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setProgress(1);
      return;
    }
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.6);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const words = segs.flatMap((s) => s.t.split(" ").filter(Boolean).map((w) => ({ w, hl: !!s.hl })));
  const lit = Math.ceil(progress * words.length);

  return (
    <p ref={ref} className="lp-statement">
      {words.map((x, i) => (
        <span key={i} className={`${i < lit ? "on" : ""} ${x.hl ? "hl" : ""}`}>
          {x.w}{" "}
        </span>
      ))}
    </p>
  );
}
