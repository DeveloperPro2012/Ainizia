"use client";

import { useEffect, useRef, useState } from "react";
import { ALL_LOGOS, STACKS } from "./data";
import type { L } from "./data";
import { Glyph, useL } from "./ui";

/* ---------- Puntini che lampeggiano (sfondo dei blocchi arancioni) ---------- */

export function Particles({ count = 36 }: { count?: number }) {
  return (
    <div className="lp-particles" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            top: `${(i * 53 + 7) % 100}%`,
            width: 2 + (i % 3),
            height: 2 + (i % 3),
            animationDelay: `${((i * 0.37) % 4).toFixed(2)}s`,
            animationDuration: `${3 + (i % 4)}s`,
          }}
        />
      ))}
    </div>
  );
}


/* ---------- Puntini che reagiscono al mouse (sulle parti gialle) ---------- */

/**
 * Disegna sopra la trama a puntini del blocco: vicino al cursore i punti si
 * ingrandiscono e si spostano, poi tornano al loro posto quando il mouse se ne va.
 * Il disegno ricalca la griglia della trama (un punto ogni 6 pixel).
 */
export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const STEP = 6;
    const RADIUS = 120;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let mx = 0;
    let my = 0;
    let strength = reducedMotion ? 0.34 : 0.28;
    let target = strength;
    let pointerInside = false;
    let phase = 0;
    let raf = 0;
    let bg = "#ffd60a";

    const resize = () => {
      const r = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      bg = getComputedStyle(parent).backgroundColor || bg;
      if (!pointerInside) {
        mx = w * 0.5;
        my = h * 0.8;
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (strength < 0.01) return;
      const R = RADIUS * strength;
      // copre la trama statica nel cerchio, con lo stesso colore del blocco
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(mx, my, R + 3, 0, Math.PI * 2);
      ctx.fill();
      const x0 = Math.max(0, Math.floor((mx - R) / STEP));
      const x1 = Math.min(Math.floor(w / STEP), Math.ceil((mx + R) / STEP));
      const y0 = Math.max(0, Math.floor((my - R) / STEP));
      const y1 = Math.min(Math.floor(h / STEP), Math.ceil((my + R) / STEP));
      for (let gy = y0; gy <= y1; gy++) {
        for (let gx = x0; gx <= x1; gx++) {
          const bx = gx * STEP + 1;
          const by = gy * STEP + 1;
          const dx = bx - mx;
          const dy = by - my;
          const dist = Math.hypot(dx, dy);
          if (dist > R) continue;
          const f = 1 - dist / R;
          const push = f * f * 12 * strength;
          const nx = dist > 0.001 ? dx / dist : 0;
          const ny = dist > 0.001 ? dy / dist : 0;
          const size = 2 + f * 3.5 * strength;
          ctx.fillStyle = `rgba(21, 20, 20, ${0.14 + f * 0.7 * strength})`;
          ctx.fillRect(bx + nx * push - size / 2 + 1, by + ny * push - size / 2 + 1, size, size);
        }
      }
    };

    const loop = () => {
      if (!pointerInside && !reducedMotion) {
        phase += 0.018;
        mx = w * (0.5 + Math.sin(phase) * 0.17);
        my = h * (0.79 + Math.cos(phase * 0.7) * 0.045);
        target = 0.26 + Math.sin(phase * 1.4) * 0.08;
      }
      strength += (target - strength) * 0.14;
      draw();
      if (!reducedMotion) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent | MouseEvent) => {
      const r = parent.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      pointerInside = true;
      target = 1;
      kick();
    };
    const onLeave = () => {
      pointerInside = false;
      target = 0.28;
      kick();
    };

    resize();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    ro?.observe(parent);
    if (!ro) window.addEventListener("resize", resize);
    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);
    parent.addEventListener("mousemove", onMove);
    parent.addEventListener("mouseleave", onLeave);
    if (reducedMotion) draw();
    else kick();
    return () => {
      ro?.disconnect();
      if (!ro) window.removeEventListener("resize", resize);
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      parent.removeEventListener("mousemove", onMove);
      parent.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="lp-dotfield" aria-hidden />;
}

/* ---------- Loghi che fluttuano ai lati dell'hero ---------- */

const CHIPS: { n: string; x: string; y: string; d: number }[] = [
  { n: "Stripe", x: "7%", y: "18%", d: 0 },
  { n: "Supabase", x: "16%", y: "58%", d: 1.2 },
  { n: "Next.js", x: "5%", y: "78%", d: 2.1 },
  { n: "Shopify", x: "89%", y: "16%", d: 0.7 },
  { n: "Vercel", x: "80%", y: "52%", d: 1.8 },
  { n: "Expo", x: "92%", y: "76%", d: 2.6 },
];

export function FloatChips() {
  return (
    <div className="lp-chips-layer" aria-hidden>
      {CHIPS.map((c) => (
        <span key={c.n} className="lp-chip" style={{ left: c.x, top: c.y, animationDelay: `${c.d}s` }}>
          <Glyph name={c.n} size={18} />
          {c.n}
        </span>
      ))}
    </div>
  );
}

/* ---------- Striscia di loghi che scorre ---------- */

export function LogoMarquee() {
  const names = ALL_LOGOS;
  return (
    <div className="lp-marquee" aria-hidden>
      <div className="lp-track">
        {[...names, ...names].map((n, i) => (
          <span key={n + i} className="lp-logo-item">
            <Glyph name={n} size={22} />
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Finestra stile Mac con le schede dei tipi di prodotto ---------- */

export function StackWindow() {
  const l = useL();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const s = STACKS[active];

  const logoOf: Record<string, string> = {
    "sito-vetrina": "Astro",
    "web-app": "Next.js",
    "e-commerce": "Shopify",
    "app-mobile": "Expo",
    automazione: "n8n",
    "estensione-browser": "WXT",
  };

  return (
    <div className="lp-mac">
      <div className="lp-mac-bar">
        <span className="lp-dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <div className="lp-tabs" role="tablist">
          {STACKS.map((t, i) => (
            <button
              key={t.slug}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={i === active ? "lp-tab on" : "lp-tab"}
              onClick={() => setActive(i)}
            >
              <Glyph name={logoOf[t.slug]} size={16} />
              {l(t.name)}
              {i === active && (
                <span
                  key={`${active}-${paused}`}
                  className="lp-tab-fill"
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={() => setActive((a) => (a + 1) % STACKS.length)}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <button type="button" className="lp-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "Play" : "Pause"}>
        {paused ? (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
            <path d="M2 1l7 4-7 4z" />
          </svg>
        ) : (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
            <path d="M2 1h2v8H2zM6 1h2v8H6z" />
          </svg>
        )}
      </button>

      <div className="lp-mac-body" key={active}>
        <div className="lp-mac-copy">
          <p className="lp-quote">
            {l({ it: "Per un ", en: "For a " })}
            <b>{l(s.name).toLowerCase()}</b>
            {l({ it: ", Ainizia sceglie ", en: ", Ainizia picks " })}
            {s.items.map((it, i) => (
              <span key={it.name}>
                <b>{it.name}</b>
                {i < s.items.length - 2 ? ", " : i === s.items.length - 2 ? l({ it: " e ", en: " and " }) : ""}
              </span>
            ))}
            .
          </p>
          <p className="lp-quote-by">{l(s.short)}</p>
        </div>
        <div className="lp-mac-stack">
          {s.items.map((it, i) => (
            <div key={it.name} className="lp-row" style={{ animationDelay: `${i * 90}ms` }}>
              <Glyph name={it.name} size={22} />
              <span>
                <strong>{it.name}</strong>
                <small>{l(it.role)}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Avvisi che vanno e vengono ---------- */

const TOASTS: L[] = [
  { it: "Stack scelto: Next.js + Supabase", en: "Stack chosen: Next.js + Supabase" },
  { it: "Pagamenti: Stripe attivo", en: "Payments: Stripe on" },
  { it: "Prompt Codex pronto", en: "Codex prompt ready" },
  { it: "Report salvato sul tuo computer", en: "Report saved on your computer" },
  { it: "Lingua dell'agente: italiano", en: "Agent language: Italian" },
  { it: "Nessuna chiave nei prompt", en: "No keys in prompts" },
];

export function Toasts() {
  const l = useL();
  const [n, setN] = useState(2);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = setInterval(() => setN((x) => x + 1), 2200);
    return () => clearInterval(id);
  }, []);

  const shown = [n - 2, n - 1, n];
  return (
    <div className="lp-toasts" aria-hidden>
      {shown.map((k, pos) => (
        <div key={k} className={`lp-toast p${pos}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
          {l(TOASTS[((k % TOASTS.length) + TOASTS.length) % TOASTS.length])}
        </div>
      ))}
    </div>
  );
}

/* ---------- Terminale che si scrive da solo ---------- */

const LINES: L[] = [
  { it: "ainizia nuovo", en: "ainizia new" },
  { it: "Tipo di prodotto: web app", en: "Product type: web app" },
  { it: "Stack: Next.js, Supabase, Stripe", en: "Stack: Next.js, Supabase, Stripe" },
  { it: "Prompt Codex pronto", en: "Codex prompt ready" },
  { it: "Report salvato", en: "Report saved" },
];

export function Terminal() {
  const l = useL();
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setCount(LINES.length);
      return;
    }
    const id = setInterval(() => setCount((c) => (c >= LINES.length + 2 ? 0 : c + 1)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="lp-term" aria-hidden>
      {LINES.slice(0, count).map((t, i) => (
        <div key={i} className="lp-term-line">
          <span className="lp-term-mark">{i === 0 ? ">" : "✓"}</span>
          {l(t)}
        </div>
      ))}
      <span className="lp-caret" />
    </div>
  );
}

/* ---------- Chiusura: le icone si uniscono quando stai per iniziare ---------- */

const FLY: { n: string; x: string; y: string }[] = [
  { n: "Next.js", x: "8%", y: "18%" },
  { n: "Supabase", x: "20%", y: "62%" },
  { n: "Stripe", x: "6%", y: "70%" },
  { n: "Vercel", x: "28%", y: "14%" },
  { n: "Shopify", x: "92%", y: "20%" },
  { n: "Expo", x: "78%", y: "64%" },
  { n: "Python", x: "94%", y: "68%" },
  { n: "Astro", x: "70%", y: "12%" },
];

export function FinalCta() {
  const l = useL();
  const [hot, setHot] = useState(false);

  return (
    <section className={hot ? "lp-final hot" : "lp-final"}>
      <Particles count={28} />
      <DotField />
      <div className="lp-fly-layer" aria-hidden>
        {FLY.map((f, i) => (
          <span key={f.n} className="lp-fly" style={{ left: f.x, top: f.y, transitionDelay: `${i * 40}ms` }}>
            <Glyph name={f.n} size={20} />
          </span>
        ))}
      </div>
      <div className="lp-final-inner">
        <h2>{l({ it: "Parti con le idee chiare", en: "Start with a clear head" })}</h2>
        <p>
          {l({
            it: "Compila il questionario, copia il prompt e comincia a costruire. Nessuna carta di credito.",
            en: "Fill in the questionnaire, copy the prompt and start building. No credit card.",
          })}
        </p>
        <div className="lp-hero-cta">
          <a
            href="/questionario"
            className="lp-btn lp-btn-light"
            onMouseEnter={() => setHot(true)}
            onMouseLeave={() => setHot(false)}
            onFocus={() => setHot(true)}
            onBlur={() => setHot(false)}
          >
            {l({ it: "Inizia a costruire", en: "Start building" })}
          </a>
          <a href="/login" className="lp-btn lp-btn-ghost">
            {l({ it: "Accedi", en: "Log in" })}
          </a>
        </div>
      </div>
      <div className="lp-ticker" aria-hidden>
        <div className="lp-track lp-track-slow">
          {[0, 1, 2].flatMap((r) =>
            [
              { it: "Stack scelto per il tuo tipo di prodotto", en: "Stack chosen for your product type" },
              { it: "Prompt in inglese, conversazione nella tua lingua", en: "Prompt in English, conversation in your language" },
              { it: "Nessuna chiave segreta nei prompt", en: "No secret keys in prompts" },
              { it: "Report salvato sul tuo computer", en: "Report saved on your computer" },
            ].map((t, i) => <span key={`${r}-${i}`}>{l(t)}</span>),
          )}
        </div>
      </div>
    </section>
  );
}
