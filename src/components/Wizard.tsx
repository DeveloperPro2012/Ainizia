"use client";

import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import type { Answers, Question } from "@/lib/questions";
import { isVisible, missingRequired, pruneAnswers } from "@/lib/questions";
import type { Logo } from "@/lib/logos";
import type { Report } from "@/lib/report";
import { generateReportAction } from "@/app/actions/report";
import { createProjectFromBriefAction, saveVersionAction } from "@/app/actions/projects";
import { DRAFT_KEY } from "@/lib/draft";

// In modalita progetto (projectId) le risposte arrivano dall'account e ogni
// generazione aggiunge una versione allo storico, senza usare la bozza locale.
type Props = {
  questions: Question[];
  logos: Record<string, Logo>;
  projectId?: string;
  initialAnswers?: Answers;
};
type Result = { report: Report };


function readable(hex: string): string {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.82 ? "#000029" : `#${hex}`;
}

function LogoMark({ logo, name, size = 20 }: { logo: Logo; name: string; size?: number }) {
  if (logo) {
    return (
      <svg role="img" aria-label={name} viewBox="0 0 24 24" width={size} height={size} className="logo">
        <title>{name}</title>
        <path d={logo.path} fill={readable(logo.hex)} />
      </svg>
    );
  }
  return (
    <span
      className="logo-fallback"
      title={name}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.55) }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function LogoRow({
  names,
  logos,
  size = 20,
}: {
  names?: string[];
  logos: Record<string, Logo>;
  size?: number;
}) {
  if (!names?.length) return null;
  return (
    <span className="logo-row">
      {names.map((n) => (
        <LogoMark key={n} name={n} logo={logos[n] ?? null} size={size} />
      ))}
    </span>
  );
}

export function Arrow({ dir = "right" }: { dir?: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {dir === "right" ? (
        <path d="M5 12h14M13 6l6 6-6 6" />
      ) : (
        <path d="M19 12H5M11 6l-6 6 6 6" />
      )}
    </svg>
  );
}

function YesNoMark({ value }: { value: string }) {
  if (value !== "yes" && value !== "no") return null;
  return (
    <svg className="mark" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {value === "yes" ? <path d="M4 12.5l5 5L20 6.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
    </svg>
  );
}

const FLAG_NAMES: Record<string, string> = {
  it: "Italia",
  gb: "Regno Unito",
  fr: "Francia",
  de: "Germania",
  es: "Spagna",
};

// Bandiere disegnate come immagini vettoriali, senza emoji.
function Flag({ code, width }: { code: string; width: number }) {
  const uid = useId().replace(/:/g, "");
  const height = Math.round((width * 2) / 3);
  let body: ReactNode = null;
  if (code === "it") {
    body = (
      <>
        <rect width="20" height="40" fill="#009246" />
        <rect x="20" width="20" height="40" fill="#ffffff" />
        <rect x="40" width="20" height="40" fill="#ce2b37" />
      </>
    );
  } else if (code === "fr") {
    body = (
      <>
        <rect width="20" height="40" fill="#0055a4" />
        <rect x="20" width="20" height="40" fill="#ffffff" />
        <rect x="40" width="20" height="40" fill="#ef4135" />
      </>
    );
  } else if (code === "de") {
    body = (
      <>
        <rect width="60" height="14" fill="#000000" />
        <rect y="13.34" width="60" height="13.34" fill="#dd0000" />
        <rect y="26.66" width="60" height="13.34" fill="#ffce00" />
      </>
    );
  } else if (code === "es") {
    body = (
      <>
        <rect width="60" height="40" fill="#aa151b" />
        <rect y="10" width="60" height="20" fill="#f1bf00" />
      </>
    );
  } else if (code === "gb") {
    body = (
      <g transform="scale(1 1.3333)">
        <clipPath id={`s${uid}`}>
          <path d="M0,0 v30 h60 v-30 z" />
        </clipPath>
        <clipPath id={`t${uid}`}>
          <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
        </clipPath>
        <g clipPath={`url(#s${uid})`}>
          <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#ffffff" strokeWidth="6" />
          <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#t${uid})`} stroke="#c8102e" strokeWidth="4" />
          <path d="M30,0 v30 M0,15 h60" stroke="#ffffff" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
        </g>
      </g>
    );
  }
  return (
    <svg
      className="flag"
      role="img"
      aria-label={FLAG_NAMES[code] ?? code}
      width={width}
      height={height}
      viewBox="0 0 60 40"
      preserveAspectRatio="none"
    >
      <title>{FLAG_NAMES[code] ?? code}</title>
      {body}
    </svg>
  );
}

function FlagRow({ codes, width }: { codes?: string[]; width: number }) {
  if (!codes?.length) return null;
  return (
    <span className="flag-row">
      {codes.map((c) => (
        <Flag key={c} code={c} width={width} />
      ))}
    </span>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

function CopyButton({ text, label, primary }: { text: string; label: string; primary?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={primary ? "btn btn-primary" : "btn"}
      onClick={async () => {
        await copyText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
    >
      {done ? "Copiato" : label}
    </button>
  );
}

export function BrandLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={inverse ? "brand-logo brand-logo-inverse" : "brand-logo"}>
      <img className="brand-icon" src="/ainizia-icon-dark.png" alt="" />
      <img className="brand-word" src="/ainizia-logo-dark.png" alt="Ainizia" />
    </span>
  );
}

export function Shell({ children, report = false }: { children: ReactNode; report?: boolean }) {
  return (
    <div className={report ? "stage stage-report" : "stage"}>
      <div className={report ? "win win-report" : "win"}>
        {!report && (
          <aside className="side">
            <BrandLogo inverse />
          </aside>
        )}
        <section className="main">{children}</section>
      </div>
    </div>
  );
}

export function QMark({ text, label, id }: { text: string; label: string; id: string }) {
  return (
    <>
      <button type="button" className="qmark" aria-describedby={id} aria-label={`Cosa significa: ${label}`}>
        ?
      </button>
      <div className="tile-pop" id={id} role="tooltip">
        {text}
      </div>
    </>
  );
}

export default function Wizard({ questions, logos, projectId, initialAnswers }: Props) {
  const [intro, setIntro] = useState(!projectId);
  const [answers, setAnswers] = useState<Answers>(initialAnswers ?? {});
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const visible = questions.filter((q) => isVisible(q, answers));
  const at = Math.min(idx, visible.length - 1);
  const q = visible[at];
  const isLast = at === visible.length - 1;
  const sel = answers[q.id];
  const answered = q.kind !== "single" || (typeof sel === "string" && sel !== "");
  const wide = (q.options?.length ?? 0) <= 2;

  function setOne(id: string, v: string) {
    setAnswers((a) => ({ ...a, [id]: v }));
    setError("");
  }
  // Ripristina la bozza all'apertura e la aggiorna a ogni risposta.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    if (projectId) {
      setRestored(true);
      return;
    }
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { answers?: Answers; idx?: number };
        if (d.answers && typeof d.answers === "object" && Object.keys(d.answers).length) {
          setAnswers(d.answers);
          setIdx(typeof d.idx === "number" ? d.idx : 0);
          setIntro(false);
        }
      }
    } catch {
      /* bozza non leggibile: si riparte da zero */
    }
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored || projectId) return;
    try {
      if (Object.keys(answers).length) window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, idx }));
    } catch {
      /* spazio esaurito o navigazione privata: si continua senza bozza */
    }
  }, [answers, idx, restored]);

  function toggle(id: string, v: string) {
    setAnswers((a) => {
      const cur = Array.isArray(a[id]) ? (a[id] as string[]) : [];
      return { ...a, [id]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    });
  }

  async function submit() {
    setError("");
    const clean = pruneAnswers(answers);
    if (missingRequired(clean).length) {
      setError("Mancano delle risposte. Torna indietro e completa le domande.");
      return;
    }
    // Nuovo progetto: il questionario non genera più il report. Crea il progetto nell'account (con le
    // risposte) e apre il suo percorso con l'agente.
    if (!projectId) {
      setBusy(true);
      try {
        const res = await createProjectFromBriefAction(clean);
        if (!res.ok) {
          setError(
            res.code === "limit_projects"
              ? "Hai già il numero di progetti del tuo piano. Cancellane uno dalla pagina Progetti o passa a Pro."
              : res.error === "Devi accedere per salvare."
                ? "La sessione è scaduta. Accedi di nuovo."
                : "Qualcosa non ha funzionato. Riprova.",
          );
          setBusy(false);
          setFinishing(false);
          return;
        }
        try {
          window.localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* niente da cancellare */
        }
        window.location.assign(`/progetti/${res.id}/percorso/prodotto`);
      } catch {
        setError("Il server non risponde. Controlla la connessione e riprova.");
        setBusy(false);
        setFinishing(false);
      }
      return;
    }
    setBusy(true);
    try {
      const res = projectId ? await saveVersionAction(projectId, clean) : await generateReportAction(clean);
      if (!res.ok) {
        setError("code" in res && res.code === "limit_reports" ? "Hai usato i 3 report di questo mese, il massimo del piano Free. Passa a Pro o riprova dal 1° del mese prossimo." : res.error === "Devi accedere per salvare." ? "La sessione è scaduta. Accedi di nuovo." : res.error === "Mancano risposte" ? "Mancano delle risposte. Torna indietro e completa le domande." : "Qualcosa non ha funzionato. Riprova.");
      } else {
        setResult({ report: res.report });
      }
    } catch {
      setError("Il server non risponde. Controlla la connessione e riprova.");
    } finally {
      setBusy(false);
      setFinishing(false);
    }
  }

  function next() {
    if (!answered || busy || transitioning) return;
    if (isLast) {
      setFinishing(true);
      window.setTimeout(() => void submit(), 850);
    }
    else {
      setTransitioning(true);
      window.setTimeout(() => {
        setIdx(at + 1);
        setTransitioning(false);
      }, 520);
    }
  }

  function restart() {
    setResult(null);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* niente da cancellare */
    }
    setAnswers({});
    setIntro(true);
    setIdx(0);
    setError("");
    setTransitioning(false);
    setFinishing(false);
  }

  // ---------- Report ----------
  if (result) {
    const r = result.report;
    return (
      <Shell report>
        <div className="report-top">
          <BrandLogo />
        </div>
        <div className="main-body">
          <div className="report-col">
            <div className="report-head">
              <div>
                <h1 className="title">Piano per {r.typeLabel}</h1>
              </div>
              <div className="actions">
                <CopyButton primary text={r.markdown} label="Copia tutto il report" />
                {projectId ? (
                  <a className="btn" href={`/progetti/${projectId}`}>
                    Torna al progetto
                  </a>
                ) : (
                  <a className="btn" href="/salva">
                    Salva il tuo progetto
                  </a>
                )}
                {!projectId && (
                  <button type="button" className="btn" onClick={restart}>
                    Nuovo questionario
                  </button>
                )}
              </div>
            </div>

            {r.decisions.length > 0 && (
              <section className="card">
                <h2>Decisioni da prendere prima di iniziare</h2>
                <p className="help">
                  Il prompt contiene questi valori come già decisi. Se vuoi cambiarli, modificali nel prompt prima di incollarlo.
                </p>
                <dl className="summary">
                  {r.decisions.map((d) => (
                    <div key={d.topic}>
                      <dt>{d.topic}</dt>
                      <dd>
                        {d.value}
                        <span className="stack-why"> {d.why}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {r.accounts.length > 0 && (
              <section className="card">
                <h2>Prima di iniziare: account e chiavi</h2>
                <p className="help">
                  Nell&apos;ordine in cui conviene crearli. I costi sono indicativi: verificali sul sito del servizio prima di pagare.
                </p>
                <ol className="setup-list">
                  {r.accounts.map((a) => (
                    <li key={a.name}>
                      <strong>{a.name}.</strong> {a.cost} Ti serve: {a.keys} Quando: {a.when}.
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="prompt-area">
              <h2>Prompt pronti</h2>
              <div className="prompt-sheet">
                <div className="prompt-bar">
                  <strong>Per Codex</strong>
                  <CopyButton primary text={r.promptCodex} label="Copia prompt Codex" />
                </div>
                <p className="prompt-text">{r.promptCodex}</p>
              </div>
              <div className="prompt-sheet">
                <div className="prompt-bar">
                  <strong>Per ChatGPT</strong>
                  <CopyButton primary text={r.promptChatGPT} label="Copia prompt ChatGPT" />
                </div>
                <p className="prompt-text">{r.promptChatGPT}</p>
              </div>
            </section>

            <section className="prompt-area">
              <h2>Prompt a passi</h2>
              <p className="help">
                Un prompt per ogni passo. Incollali uno alla volta, anche in una sessione nuova: l&apos;Agent riparte dal file PROJECT_STATE.md, dove non finiscono mai chiavi o password.
              </p>
              {r.steps.map((st) => (
                <div className="prompt-sheet" key={st.n}>
                  <div className="prompt-bar">
                    <strong>
                      Passo {st.n} di {st.total}: {st.title}
                    </strong>
                    <CopyButton primary={st.n === 1} text={st.prompt} label="Copia il passo" />
                  </div>
                  <details>
                    <summary>Mostra il prompt</summary>
                    <p className="prompt-text">{st.prompt}</p>
                  </details>
                </div>
              ))}
              {r.lockedSteps.length > 0 && (
                <div className="prompt-sheet">
                  <div className="prompt-bar">
                    <strong>Gli altri {r.lockedSteps.length} passi sono inclusi nel piano Pro</strong>
                    <a className="btn" href="/prezzi">
                      Vedi i piani
                    </a>
                  </div>
                  <ol className="plain">
                    {r.lockedSteps.map((x) => (
                      <li key={x.n} value={x.n}>
                        {x.title}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </section>

            <section className="card">
              <h2>Stack consigliato</h2>
              <ul className="stack">
                {r.stack.map((s) => (
                  <li key={s.name + s.role}>
                    <LogoMark name={s.name} logo={s.logo} size={30} />
                    <div>
                      <div className="stack-name">
                        {s.name} <span className="stack-role">{s.role}</span>
                      </div>
                      <div className="stack-why">{s.why}</div>
                      <ol className="setup-list">
                        {s.setup.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card">
              <h2>Funzioni da costruire, in ordine</h2>
              <ol className="plain">
                {r.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ol>
            </section>

            <section className="card">
              <h2>Avvertenze</h2>
              <ul className="plain">
                {r.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </section>

            <section className="card">
              <h2>Variabili d&apos;ambiente</h2>
              <p className="help">Solo i nomi. I valori li inserisci tu, mai nel prompt.</p>
              <ul className="plain mono">
                {(r.envVars.length ? r.envVars : ["Nessuna per ora"]).map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </section>

            <section className="card">
              <h2>Report delle risposte</h2>
              <dl className="summary">
                {r.summary.map((x, i) => (
                  <div key={i}>
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </Shell>
    );
  }

  // ---------- Avanzamento per sezioni ----------
  const sections: { name: string; total: number; before: number }[] = [];
  visible.forEach((v, i) => {
    let s = sections.find((x) => x.name === v.section);
    if (!s) {
      s = { name: v.section, total: 0, before: 0 };
      sections.push(s);
    }
    s.total += 1;
    if (i < at) s.before += 1;
  });
  const curSection = q.section;
  const curPos = sections.findIndex((s) => s.name === curSection);

  // ---------- Introduzione ----------
  if (intro) {
    return (
      <Shell>
        <div className="main-top" />
        <div className="main-body">
          <div className="col intro">
            <div className="kicker">Prima di iniziare</div>
            <h1 className="title">Rispondi a poche domande tecniche</h1>
            <p className="lead">
              Non ti chiediamo l&apos;idea, solo come deve funzionare il prodotto. Alla fine ricevi lo stack consigliato e i prompt da incollare in Codex e ChatGPT.
            </p>
            <p className="lead">Accanto a ogni risposta c&apos;è un ?. Passaci sopra con il mouse per capire cosa significa quella risposta.</p>

            <div className="demo">
              <span className="demo-tag">Prova ora</span>
              <div className="tile-wrap">
                <div className="tile demo-tile">
                  <span className="tile-label">Sito vetrina</span>
                </div>
                <QMark text="Un sito fatto di pagine da leggere: chi sei, cosa offri, come contattarti. Esempio: il sito di un ristorante. Chi lo visita guarda e basta, non ha un account." label="Sito vetrina" id="demo-pop" />
              </div>
              <p className="demo-hint">Passa il mouse sul ? per leggere la spiegazione. Non sceglie la risposta.</p>
            </div>

            <button type="button" className="btn btn-primary" onClick={() => setIntro(false)}>
              Inizia
              <Arrow />
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  // ---------- Questionario ----------
  return (
    <Shell>
      <div className="main-top">
        <button
          type="button"
          className="back"
          disabled={busy || transitioning || finishing}
          onClick={() => (at === 0 ? setIntro(true) : setIdx(at - 1))}
        >
          <Arrow dir="left" />
          Indietro
        </button>
      </div>

      <div className="main-body">
        {finishing ? (
          <div className="completion" role="status" aria-live="polite">
            <div className="completion-label">
              <span>Risposte completate</span>
              <span>100%</span>
            </div>
            <div className="completion-track">
              <span className="completion-fill" />
            </div>
            <p>Preparo il tuo piano di sviluppo</p>
          </div>
        ) : transitioning ? (
          <div className="step-loading" role="status" aria-live="polite">
            <span className="step-loader" aria-hidden>
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} />
              ))}
            </span>
            <span>Carico il prossimo step</span>
          </div>
        ) : (
          <div className="col" key={q.id}>
            <div className="kicker">
              {q.section}
              <LogoRow names={q.logos} logos={logos} size={18} />
            </div>
            <div className="title-row">
              <h1 className="title">{q.text}</h1>
              {q.help && <QMark text={q.help} label={q.text} id={`pop-${q.id}-q`} />}
            </div>
            {q.note && <p className="lead">{q.note}</p>}

            {q.kind === "text" ? (
              <textarea
                rows={5}
                value={typeof sel === "string" ? sel : ""}
                onChange={(e) => setOne(q.id, e.target.value)}
              />
            ) : (
              <div
                className={wide ? "tiles tiles-wide" : "tiles"}
                role={q.kind === "multi" ? "group" : "radiogroup"}
                aria-label={q.text}
              >
                {q.options?.map((o) => {
                  const checked =
                    q.kind === "multi"
                      ? Array.isArray(sel) && sel.includes(o.value)
                      : sel === o.value;
                  const hk = `${q.id}:${o.value}`;
                  return (
                    <div key={o.value} className={o.help ? "tile-wrap has-q" : "tile-wrap"}>
                      <button
                        type="button"
                        role={q.kind === "multi" ? "checkbox" : "radio"}
                        aria-checked={checked}
                        className={checked ? "tile sel" : "tile"}
                        onClick={() =>
                          q.kind === "multi" ? toggle(q.id, o.value) : setOne(q.id, o.value)
                        }
                      >
                        <LogoRow names={o.logos} logos={logos} size={wide ? 40 : 28} />
                        <FlagRow codes={o.flags} width={wide ? (o.flags && o.flags.length > 1 ? 44 : 72) : 40} />
                        {wide && q.kind === "single" && <YesNoMark value={o.value} />}
                        <span className="tile-label">{o.label}</span>
                      </button>
                      {o.help && <QMark text={o.help} label={o.label} id={`pop-${hk}`} />}
                    </div>
                  );
                })}
              </div>
            )}

            {error && <p className="err">{error}</p>}
            <button type="button" className="btn btn-primary" disabled={!answered || busy || finishing} onClick={next}>
              {isLast ? (projectId ? (busy ? "Genero il report" : "Genera report") : busy ? "Apro la chat" : "Parla con l'agente") : "Continua"}
              <Arrow />
            </button>
          </div>
        )}
      </div>

      <div className="progress" aria-label="Avanzamento">
        {sections.map((s, i) => {
          const pct = i < curPos ? 100 : i === curPos ? ((s.before + 0.5) / s.total) * 100 : 0;
          return (
            <div key={s.name} className={i === curPos ? "seg on" : "seg"}>
              <div className="seg-label" title={s.name}>
                {s.name}
              </div>
              <div className="seg-track">
                <div className="seg-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
