"use client";

import type { ReactNode } from "react";
import { FAQ, STACKS } from "./data";
import { BILLING_FAQ, PricingBody } from "./pricing";
import type { L } from "./data";
import { CountUp, Glyph, HighlightText, Reveal, useL, useSite } from "./ui";
import { DotField, FinalCta, FloatChips, LogoMarquee, Particles, StackWindow, Terminal, Toasts } from "./widgets";

const STACK_LOGO: Record<string, string> = {
  "sito-vetrina": "Astro",
  "web-app": "Next.js",
  "e-commerce": "Shopify",
  "app-mobile": "Expo",
  automazione: "n8n",
  "estensione-browser": "WXT",
};

function Head({ title, sub }: { title: string; sub?: string }) {
  return (
    <section className="lp-page-head">
      <Particles count={24} />
      <div className="lp-hero-inner">
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
    </section>
  );
}

function Section({ id, title, sub, children }: { id?: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="lp-section">
      <Reveal>
        <div className="lp-head">
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
      </Reveal>
      {children}
    </section>
  );
}

/* ============================== HOME ============================== */

export function HomeView() {
  const l = useL();
  const { lang } = useSite();

  const before: L[] = [
    { it: "Dove creo la cartella? In quale sotto-cartella?", en: "Where do I create the folder? In which sub-folder?" },
    { it: "Quale database? Stripe sì o no? Chi gestisce le email?", en: "Which database? Stripe or not? Who sends the emails?" },
    { it: "Le stesse decisioni, rifatte a ogni nuovo progetto.", en: "The same decisions, redone on every new project." },
    { it: "Chiavi segrete incollate nei prompt \"per fare prima\".", en: "Secret keys pasted into prompts \"to go faster\"." },
  ];
  const after: L[] = [
    { it: "Cartella e struttura decise per te.", en: "Folder and structure decided for you." },
    { it: "Stack scelto in base alle tue risposte.", en: "Stack chosen from your answers." },
    { it: "Le decisioni restano scritte nel report.", en: "Decisions stay written down in the report." },
    { it: "Prompt senza segreti: solo i nomi delle variabili.", en: "Prompts without secrets: only variable names." },
  ];

  return (
    <>
      <section className="lp-hero">
        <Particles />
        <DotField />
        <FloatChips />
        <div className="lp-hero-inner">
          <h1>{l({ it: "Tutte le scelte tecniche del tuo prodotto, prese prima di scrivere una riga.", en: "Every technical choice for your product, made before you write a line." })}</h1>
          <p>
            {l({
              it: "Rispondi a un questionario tecnico. Ricevi stack, funzioni e un prompt pronto da incollare in Codex o ChatGPT.",
              en: "Answer a technical questionnaire. Get a stack, a feature list and a prompt ready to paste into Codex or ChatGPT.",
            })}
          </p>
          <div className="lp-hero-cta">
            <a href="/questionario" className="lp-btn lp-btn-light">
              {l({ it: "Inizia gratis", en: "Start for free" })}
            </a>
            <a href="/prodotto" className="lp-btn lp-btn-ghost">
              {l({ it: "Vedi come funziona", en: "See how it works" })}
            </a>
          </div>
        </div>
        <div className="lp-sun" aria-hidden />
      </section>

      <div className="lp-frame">
        <section className="lp-section lp-statement-wrap">
          <HighlightText
            segs={
              lang === "it"
                ? [
                    { t: "Tutte le " },
                    { t: "scelte tecniche", hl: true },
                    { t: "già fatte, scritte e pronte da copiare. Tu pensi solo a " },
                    { t: "cosa costruire.", hl: true },
                  ]
                : [
                    { t: "Every " },
                    { t: "technical choice", hl: true },
                    { t: "already made, written down and ready to copy. You only think about " },
                    { t: "what to build.", hl: true },
                  ]
            }
          />
        </section>

        <div className="lp-counters">
          {[
            { n: 20, s: "+", t: { it: "domande tecniche", en: "technical questions" } },
            { n: 6, s: "", t: { it: "tipi di prodotto", en: "product types" } },
            { n: 2, s: "", t: { it: "prompt pronti da copiare", en: "ready prompts to copy" } },
            { n: 0, s: "", t: { it: "chiavi segrete nei prompt", en: "secret keys in prompts" } },
          ].map((c, i) => (
            <Reveal key={c.t.it} delay={i * 80} className="lp-cell lp-counter">
              <span className="lp-big">
                <CountUp to={c.n} suffix={c.s} />
              </span>
              <p>{l(c.t)}</p>
            </Reveal>
          ))}
        </div>

        <Section
          title={l({ it: "Lo stack giusto per ogni prodotto", en: "The right stack for every product" })}
          sub={l({ it: "Scegli un tipo di prodotto e guarda cosa decide Ainizia.", en: "Pick a product type and see what Ainizia decides." })}
        >
          <Reveal>
            <StackWindow />
          </Reveal>
          <p className="lp-strip-label">{l({ it: "Strumenti che Ainizia conosce già", en: "Tools Ainizia already knows" })}</p>
          <LogoMarquee />
          <p className="lp-more">
            <a href="/stack">{l({ it: "Vedi tutti gli stack", en: "See all stacks" })} →</a>
          </p>
        </Section>

        <Section
          title={l({ it: "Perché Ainizia", en: "Why Ainizia" })}
          sub={l({ it: "La differenza tra ricominciare ogni volta e partire già pronti.", en: "The difference between starting over every time and starting ready." })}
        >
          <Reveal>
            <div className="lp-versus">
              <div className="lp-cell lp-before">
                <h3>{l({ it: "Senza Ainizia", en: "Without Ainizia" })}</h3>
                <ul>
                  {before.map((t, i) => (
                    <li key={t.it} style={{ animationDelay: `${i * 0.6}s` }}>
                      <span className="lp-tag">?</span>
                      {l(t)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lp-cell lp-after">
                <Particles count={16} />
                <h3>{l({ it: "Con Ainizia", en: "With Ainizia" })}</h3>
                <ul>
                  {after.map((t) => (
                    <li key={t.it}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4 12.5l5 5L20 6.5" />
                      </svg>
                      {l(t)}
                    </li>
                  ))}
                </ul>
                <Toasts />
              </div>
            </div>
          </Reveal>
        </Section>

        <Section
          title={l({ it: "Fatto per chi costruisce da solo", en: "Made for people who build alone" })}
          sub={l({ it: "Pensato per partire in fretta, senza un team tecnico alle spalle.", en: "Designed to start fast, without a technical team behind you." })}
        >
          <Reveal>
            <div className="lp-bento">
              <div className="lp-cell lp-b1">
                <div className="lp-mock">
                  <div className="lp-mock-bar">
                    <strong>Codex</strong>
                    <span>{l({ it: "copia", en: "copy" })}</span>
                  </div>
                  <pre>{`Build a web app with
Next.js, Supabase, Stripe.
Keep secrets in env vars.`}</pre>
                </div>
                <h3>{l({ it: "Funziona con il tuo agente", en: "Works with your agent" })}</h3>
                <p>{l({ it: "Il prompt è pensato per Codex e ChatGPT: copi, incolli e l'agente sa già cosa costruire.", en: "The prompt is made for Codex and ChatGPT: copy, paste, and the agent already knows what to build." })}</p>
              </div>
              <div className="lp-cell lp-b2 lp-orange">
                <h3>{l({ it: "Nella tua lingua", en: "In your language" })}</h3>
                <p>{l({ it: "Il prompt è in inglese, ma scegli in che lingua continuare la conversazione con l'agente.", en: "The prompt is in English, but you choose which language to keep talking to the agent in." })}</p>
                <div className="lp-langs" aria-hidden>
                  {["IT", "EN", "FR", "DE", "ES"].map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              </div>
              <div className="lp-cell lp-b3">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <h3>{l({ it: "Sicuro per impostazione", en: "Secure by default" })}</h3>
                <p>{l({ it: "Nei prompt finiscono solo i nomi delle variabili d'ambiente. I valori restano con te.", en: "Only environment variable names go into prompts. The values stay with you." })}</p>
              </div>
              <div className="lp-cell lp-b4">
                <Terminal />
                <h3>{l({ it: "Dal questionario al report", en: "From questionnaire to report" })}</h3>
                <p>{l({ it: "Ogni risposta si trasforma in una scelta scritta: stack, funzioni e avvertenze.", en: "Every answer turns into a written choice: stack, features and warnings." })}</p>
              </div>
            </div>
          </Reveal>
        </Section>
      </div>

      <FinalCta />
    </>
  );
}

/* ============================== PRODOTTO ============================== */

export function ProductView() {
  const l = useL();

  const steps: { n: string; t: L; d: L; visual: ReactNode; id?: string }[] = [
    {
      n: "01",
      t: { it: "Rispondi al questionario", en: "Answer the questionnaire" },
      d: { it: "Una domanda alla volta, solo cose tecniche: login, pagamenti, database, lingue. Non ti chiede mai qual è l'idea. Le domande cambiano in base al tipo di prodotto.", en: "One question at a time, technical things only: login, payments, database, languages. It never asks what your idea is. Questions change with the product type." },
      visual: (
        <div className="lp-qmock">
          <p>{l({ it: "Deve incassare pagamenti al suo interno?", en: "Should it take payments inside?" })}</p>
          <div>
            <span className="sel">{l({ it: "Pagamento singolo", en: "One-off payment" })}</span>
            <span>{l({ it: "Abbonamento", en: "Subscription" })}</span>
            <span>No</span>
          </div>
        </div>
      ),
    },
    {
      n: "02",
      t: { it: "Ricevi lo stack", en: "Get your stack" },
      d: { it: "Lo stack cambia in base al tipo di prodotto. Ogni scelta ha il suo motivo scritto accanto, così sai perché è quella giusta.", en: "The stack changes with the product type. Every choice has its reason written beside it, so you know why it fits." },
      visual: (
        <div className="lp-mac-stack">
          {STACKS[1].items.slice(0, 4).map((it) => (
            <div key={it.name} className="lp-row">
              <Glyph name={it.name} size={22} />
              <span>
                <strong>{it.name}</strong>
                <small>{l(it.role)}</small>
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      n: "03",
      t: { it: "Copia il prompt", en: "Copy the prompt" },
      d: { it: "Un prompt completo per Codex e uno per ChatGPT, in inglese, con stack, funzioni in ordine e avvertenze. Scegli in che lingua continuare a parlare con l'agente.", en: "A complete prompt for Codex and one for ChatGPT, in English, with stack, ordered features and warnings. You choose the language to keep talking to the agent in." },
      id: "report",
      visual: (
        <div className="lp-mock">
          <div className="lp-mock-bar">
            <strong>ChatGPT</strong>
            <span>{l({ it: "copia", en: "copy" })}</span>
          </div>
          <pre>{`You are helping me build a web app.
Stack: Next.js, Supabase, Stripe.
Never hard-code secrets.
Continue in: Italian.`}</pre>
        </div>
      ),
    },
  ];

  return (
    <>
      <Head
        title={l({ it: "Dal questionario al prompt, in tre passi", en: "From questionnaire to prompt, in three steps" })}
        sub={l({ it: "Niente decisioni tecniche da rifare ogni volta.", en: "No technical decisions to redo every time." })}
      />
      <div className="lp-frame">
        {steps.map((s, i) => (
          <section key={s.n} id={s.id} className="lp-section lp-step">
            <Reveal className={i % 2 ? "lp-step-grid flip" : "lp-step-grid"}>
              <div>
                <span className="lp-num">{s.n}</span>
                <h2>{l(s.t)}</h2>
                <p>{l(s.d)}</p>
              </div>
              <div className="lp-cell lp-step-visual">{s.visual}</div>
            </Reveal>
          </section>
        ))}

        <Section
          id="guida"
          title={l({ it: "Guida passo passo", en: "Step-by-step guide" })}
          sub={l({ it: "In arrivo: la configurazione di ogni programma, in base alle tue risposte.", en: "Coming soon: the setup of every program, based on your answers." })}
        >
          <Reveal>
            <div className="lp-guide">
              {["Supabase", "Stripe", "Vercel", "GitHub"].map((n, i) => (
                <div key={n} className={i < 2 ? "lp-cell lp-guide-item done" : "lp-cell lp-guide-item"}>
                  <Glyph name={n} size={26} />
                  <strong>{n}</strong>
                  <small>{i < 2 ? l({ it: "Primo gruppo", en: "First batch" }) : l({ it: "Dopo", en: "Later" })}</small>
                </div>
              ))}
            </div>
          </Reveal>
        </Section>
      </div>
      <FinalCta />
    </>
  );
}

/* ============================== STACK (indice) ============================== */

export function StackIndexView() {
  const l = useL();
  return (
    <>
      <Head
        title={l({ it: "Lo stack giusto per ogni prodotto", en: "The right stack for every product" })}
        sub={l({ it: "Scelte che funzionano in produzione, con i motivi scritti accanto.", en: "Choices that work in production, with the reasons written next to them." })}
      />
      <div className="lp-frame">
        <section className="lp-section">
          <div className="lp-grid3">
            {STACKS.map((s, i) => (
              <Reveal key={s.slug} delay={i * 60} className="lp-reveal-cell">
                <a href={`/stack/${s.slug}`} className="lp-cell lp-card lp-card-link">
                  <div className="lp-logos">
                    {s.items.slice(0, 4).map((it) => (
                      <Glyph key={it.name} name={it.name} size={26} />
                    ))}
                  </div>
                  <h3>{l(s.name)}</h3>
                  <p>{l(s.short)}</p>
                  <span className="lp-chips">{s.items.map((it) => it.name).join(" · ")}</span>
                </a>
              </Reveal>
            ))}
          </div>
          <p className="lp-strip-label">{l({ it: "Strumenti che Ainizia conosce già", en: "Tools Ainizia already knows" })}</p>
          <LogoMarquee />
        </section>
      </div>
      <FinalCta />
    </>
  );
}

/* ============================== STACK (dettaglio) ============================== */

export function StackDetailView({ slug }: { slug: string }) {
  const l = useL();
  const s = STACKS.find((x) => x.slug === slug);
  if (!s) return null;
  const others = STACKS.filter((x) => x.slug !== slug);

  return (
    <>
      <Head title={l(s.name)} sub={l(s.short)} />
      <div className="lp-frame">
        <Section title={l({ it: "Stack consigliato", en: "Recommended stack" })} sub={l({ it: "Ogni scelta con il suo motivo.", en: "Each choice with its reason." })}>
          <div className="lp-stack-list">
            {s.items.map((it, i) => (
              <Reveal key={it.name} delay={i * 70} className="lp-cell lp-stack-row">
                <Glyph name={it.name} size={34} />
                <div>
                  <h3>
                    {it.name} <span>{l(it.role)}</span>
                  </h3>
                  <p>{l(it.why)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        <section className="lp-section">
          <Reveal>
            <div className="lp-versus">
              <div className="lp-cell">
                <h3>{l({ it: "Funzioni da costruire, in ordine", en: "Features to build, in order" })}</h3>
                <ol className="lp-ol">
                  {s.features.map((f) => (
                    <li key={f.it}>{l(f)}</li>
                  ))}
                </ol>
              </div>
              <div className="lp-cell">
                <h3>{l({ it: "Avvertenze", en: "Warnings" })}</h3>
                <ul className="lp-ul">
                  {s.warnings.map((w) => (
                    <li key={w.it}>{l(w)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
          <p className="lp-more">
            <a href="/questionario">{l({ it: "Usa questo stack nel questionario", en: "Use this stack in the questionnaire" })} →</a>
          </p>
        </section>

        <Section title={l({ it: "Altri tipi di prodotto", en: "Other product types" })}>
          <div className="lp-other">
            {others.map((o) => (
              <a key={o.slug} href={`/stack/${o.slug}`} className="lp-cell lp-other-item">
                <Glyph name={STACK_LOGO[o.slug]} size={22} />
                {l(o.name)}
              </a>
            ))}
          </div>
        </Section>
      </div>
      <FinalCta />
    </>
  );
}

/* ============================== PREZZI ============================== */

export function PricingView() {
  const l = useL();
  return (
    <>
      <Head
        title={l({ it: "Inizia gratis, passa a un piano quando i tuoi progetti crescono", en: "Start free, move to a plan when your projects grow" })}
        sub={l({ it: "Free ti basta per provare. Ti serve altro solo se costruisci spesso.", en: "Free is enough to try it. You only need more if you build often." })}
      />
      <div className="lp-frame">
        <section className="lp-section">
          <PricingBody />
        </section>

        <Section id="faq" title={l({ it: "Domande frequenti", en: "Frequently asked questions" })}>
          <div className="lp-faq">
            {[...BILLING_FAQ, ...FAQ].map((f) => (
              <details key={f.q.it} className="lp-cell">
                <summary>{l(f.q)}</summary>
                <p>{l(f.a)}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>
      <FinalCta />
    </>
  );
}
