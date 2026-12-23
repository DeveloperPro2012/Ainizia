"use client";

import { useEffect, useState } from "react";
import { Arrow, QMark, Shell } from "@/components/Wizard";
import type { Answers } from "@/lib/questions";
import { missingRequiredSite, pruneSiteAnswers, SITE_QUESTIONS } from "@/lib/site/questions";
import { createSiteProjectAction } from "@/app/actions/site-project";
import { SITE_DRAFT_KEY } from "@/lib/draft";

// Questionario per la sola landing page: stessa cornice visiva di Wizard
// (Shell/QMark/Arrow, condivisi da lì), domande e invio diversi. Alla fine
// porta allo style picker del sito, non al percorso a 7 step.
export default function QuestionarioSito() {
  const [intro, setIntro] = useState(true);
  const [answers, setAnswers] = useState<Answers>({});
  const [idx, setIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SITE_DRAFT_KEY);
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
    if (!restored) return;
    try {
      if (Object.keys(answers).length) window.localStorage.setItem(SITE_DRAFT_KEY, JSON.stringify({ answers, idx }));
    } catch {
      /* spazio esaurito o navigazione privata: si continua senza bozza */
    }
  }, [answers, idx, restored]);

  const at = Math.min(idx, SITE_QUESTIONS.length - 1);
  const q = SITE_QUESTIONS[at];
  const isLast = at === SITE_QUESTIONS.length - 1;
  const value = typeof answers[q.id] === "string" ? (answers[q.id] as string) : "";
  const answered = q.optional === true || value.trim() !== "";

  function setValue(v: string) {
    setAnswers((a) => ({ ...a, [q.id]: v }));
    setError("");
  }

  async function submit() {
    setError("");
    const clean = pruneSiteAnswers(answers);
    if (missingRequiredSite(clean).length) {
      setError("Mancano delle risposte. Torna indietro e completa le domande.");
      setFinishing(false);
      return;
    }
    setBusy(true);
    try {
      const res = await createSiteProjectAction(clean);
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
        window.localStorage.removeItem(SITE_DRAFT_KEY);
      } catch {
        /* niente da cancellare */
      }
      window.location.assign(`/progetti/${res.id}/sito`);
    } catch {
      setError("Il server non risponde. Controlla la connessione e riprova.");
      setBusy(false);
      setFinishing(false);
    }
  }

  function next() {
    if (!answered || busy || transitioning) return;
    if (isLast) {
      setFinishing(true);
      window.setTimeout(() => void submit(), 850);
    } else {
      setTransitioning(true);
      window.setTimeout(() => {
        setIdx(at + 1);
        setTransitioning(false);
      }, 520);
    }
  }

  if (intro) {
    return (
      <Shell>
        <div className="main-top" />
        <div className="main-body">
          <div className="col intro">
            <div className="kicker">Prima di iniziare</div>
            <h1 className="title">Pochi fatti, poi scegli lo stile</h1>
            <p className="lead">
              Rispondi a {SITE_QUESTIONS.length} domande brevi sulla tua attività. Alla fine scegli lo stile e la tua pagina viene scritta davanti a te.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setIntro(false)}>
              Inizia
              <Arrow />
            </button>
          </div>
        </div>
      </Shell>
    );
  }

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
            <p>Preparo la tua pagina</p>
          </div>
        ) : transitioning ? (
          <div className="step-loading" role="status" aria-live="polite">
            <span className="step-loader" aria-hidden>
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} />
              ))}
            </span>
            <span>Carico la prossima domanda</span>
          </div>
        ) : (
          <div className="col" key={q.id}>
            <div className="kicker">{q.section}</div>
            <div className="title-row">
              <h1 className="title">{q.text}</h1>
              {q.help && <QMark text={q.help} label={q.text} id={`pop-${q.id}-q`} />}
            </div>
            <textarea rows={q.id === "offerta" ? 5 : 3} value={value} onChange={(e) => setValue(e.target.value)} />
            {error && <p className="err">{error}</p>}
            <button type="button" className="btn btn-primary" disabled={!answered || busy || finishing} onClick={next}>
              {isLast ? (busy ? "Creo la tua pagina" : "Scegli lo stile") : "Continua"}
              <Arrow />
            </button>
          </div>
        )}
      </div>

      <div className="progress" aria-label="Avanzamento">
        {SITE_QUESTIONS.map((sq, i) => (
          <div key={sq.id} className={i === at ? "seg on" : "seg"}>
            <div className="seg-label" title={sq.text}>
              {i + 1}. {sq.text}
            </div>
            <div className="seg-track">
              <div className="seg-fill" style={{ width: `${i < at ? 100 : i === at ? 50 : 0}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
