"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { badgeFor, getProgress, statusOf, visibleList, visibleQuestions } from "@/lib/modules/engine";
import { loadModuleAction, saveModuleAction } from "@/app/actions/modules";
import { mergeAnswers, moduleDraftKey, parseDraft, serializeDraft } from "@/lib/modules/storage";
import type { Answer, Answers, ModuleDef, Plan, Question } from "@/lib/modules/types";
import { MAX_SOURCE, MAX_TEXT } from "@/lib/modules/validate";
import { useL, useSite } from "@/components/site/ui";
import { Badge, HelpButton } from "./parts";

// sync: salvataggio anche nell'account (solo se l'interruttore e' acceso e l'utente e' collegato).
// Con sync spento il wizard usa solo la bozza nel browser.
type Props = { def: ModuleDef; plan: Plan; schedaHref: string; sync?: boolean };
type View = "intro" | "question" | "end";

export default function ModuleWizard({ def, plan, schedaHref, sync = false }: Props) {
  const l = useL();
  const { lang } = useSite();
  const key = moduleDraftKey(def.id);
  const openIds = useMemo(() => def.sections.filter((s) => !s.locked).map((s) => s.id), [def]);
  const lockedSections = def.sections.filter((s) => s.locked);

  const [answers, setAnswers] = useState<Answers>({});
  const [at, setAt] = useState<string | null>(null);
  const [view, setView] = useState<View>("intro");
  const [ready, setReady] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Riprende da dove si era: la bozza resta nel browser, anche da ospite.
  useEffect(() => {
    try {
      const d = parseDraft(def, window.localStorage.getItem(key), openIds);
      if (Object.keys(d.answers).length) {
        setAnswers(d.answers);
        setAt(d.at ?? null);
        setView("question");
      }
    } catch {
      /* bozza non leggibile: si riparte da zero */
    }
    setReady(true);
  }, [def, key, openIds]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (Object.keys(answers).length) window.localStorage.setItem(key, serializeDraft({ answers, at: at ?? undefined }));
      else window.localStorage.removeItem(key);
    } catch {
      /* spazio esaurito o navigazione privata: si continua senza bozza */
    }
  }, [answers, at, ready, key]);

  // Account: dopo aver letto la bozza locale si leggono le risposte salvate e si uniscono
  // (vince la bozza, vedi mergeAnswers). Se qualcosa non va si resta sulla bozza locale.
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    if (!sync || !ready) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await loadModuleAction();
        if (!cancelled && res.ok) setAnswers((prev) => mergeAnswers(res.answers, prev));
      } catch {
        /* resta la bozza locale */
      }
      if (!cancelled) setSynced(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [sync, ready]);

  useEffect(() => {
    if (!sync || !synced || !Object.keys(answers).length) return;
    const timer = window.setTimeout(() => {
      saveModuleAction(answers).catch(() => {
        /* il salvataggio nell'account e' un di piu': la bozza locale c'e' sempre */
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [answers, sync, synced]);

  const list = visibleList(def, answers, openIds);
  const idx = Math.max(0, list.findIndex((x) => x.question.id === at));
  const cur = list[idx];
  const progress = getProgress(def, answers, openIds);

  // Dopo ogni spostamento il focus va al titolo della domanda, per chi usa la tastiera o uno screen reader.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus();
  }, [cur?.question.id, view]);

  function go(id: string | null, to: View = "question") {
    moved.current = true;
    setConfirmReset(false);
    setAt(id);
    setView(to);
    window.scrollTo({ top: 0 });
  }

  function put(qid: string, a: Answer | null) {
    setAnswers((prev) => {
      const next = { ...prev };
      if (a) next[qid] = a;
      else delete next[qid];
      return next;
    });
  }

  function next() {
    if (idx < list.length - 1) go(list[idx + 1].question.id);
    else go(null, "end");
  }
  function back() {
    if (idx > 0) go(list[idx - 1].question.id);
    else go(null, "intro");
  }
  function skipQuestion() {
    if (cur && statusOf(cur.question, answers[cur.question.id]) === "empty") put(cur.question.id, { status: "skipped" });
    next();
  }
  function skipSection() {
    if (!cur) return;
    const sec = cur.section;
    setAnswers((prev) => {
      const out = { ...prev };
      for (const q of visibleQuestions(def, sec, prev)) {
        if (statusOf(q, prev[q.id]) === "empty") out[q.id] = { status: "skipped" };
      }
      return out;
    });
    const after = list.find((x, i) => i > idx && x.section.id !== sec.id);
    if (after) go(after.question.id);
    else go(null, "end");
  }
  function jumpToSection(id: string) {
    const inSec = list.filter((x) => x.section.id === id);
    if (!inSec.length) return;
    const first = inSec.find((x) => statusOf(x.question, answers[x.question.id]) === "empty") ?? inSec[0];
    go(first.question.id);
  }
  function reset() {
    setAnswers({});
    go(null, "intro");
  }

  const pct = progress.percent;
  const hasAny = Object.keys(answers).length > 0;
  // Si riprende dalla prima domanda ancora senza risposta.
  const firstOpen = list.find((x) => statusOf(x.question, answers[x.question.id]) === "empty") ?? list[0];

  const bar = (
    <div className="md-total" role="group" aria-label={l({ it: "Avanzamento", en: "Progress" })}>
      <div className="md-total-row">
        <strong>{l(def.title)}</strong>
        <span>
          {pct}% {l({ it: "completato", en: "complete" })}
        </span>
      </div>
      <div className="md-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={l({ it: "Avanzamento totale", en: "Total progress" })}>
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );

  const nav = (
    <nav className="md-sections" aria-label={l({ it: "Sezioni", en: "Sections" })}>
      <ol>
        {def.sections.map((s) => {
          const p = progress.sections.find((x) => x.id === s.id);
          const current = view === "question" && cur?.section.id === s.id;
          if (s.locked) {
            return (
              <li key={s.id}>
                <span className="md-sec md-sec-locked">
                  <span className="md-sec-name">{l(s.title)}</span>
                  <span className="md-sec-meta">{l({ it: "Piano Pro", en: "Pro plan" })}</span>
                </span>
              </li>
            );
          }
          return (
            <li key={s.id}>
              <button type="button" className={current ? "md-sec on" : "md-sec"} aria-current={current ? "step" : undefined} onClick={() => jumpToSection(s.id)}>
                <span className="md-sec-name">{l(s.title)}</span>
                <span className="md-sec-meta">{p ? `${p.done}/${p.total}` : ""}</span>
                <span className="md-sec-track" aria-hidden>
                  <span style={{ width: `${p?.percent ?? 0}%` }} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  // ---------- Introduzione ----------
  if (view === "intro") {
    return (
      <div className="md-wrap">
        <div className="md-card">
          <p className="md-kicker">{l({ it: "Tappa 1", en: "Step 1" })}</p>
          <h1 className="md-title" ref={heading} tabIndex={-1}>
            {l(def.title)}
          </h1>
          <p className="md-lead">
            {l({
              it: "Una serie di domande, una alla volta, per descrivere l'idea a fondo. Alla fine nasce la Scheda dell'idea: mostra cosa è chiaro, cosa manca e cosa è ancora da verificare.",
              en: "A series of questions, one at a time, to describe the idea in depth. At the end the Idea sheet shows what is clear, what is missing and what is still to be verified.",
            })}
          </p>
          <ul className="md-points">
            <li>{l({ it: "Nessun giudizio: Ainizia non dice se l'idea è buona né se avrà clienti.", en: "No verdict: Ainizia does not say whether the idea is good or whether it will have customers." })}</li>
            <li>{l({ it: "Si può sempre rispondere «Non lo so» o saltare una domanda.", en: "“I don't know” can always be answered, and any question can be skipped." })}</li>
            <li>{l({ it: "Accanto a ogni domanda c'è un ? con una spiegazione e un esempio.", en: "Next to each question there is a ? with an explanation and an example." })}</li>
            <li>{l({ it: "Le risposte si salvano da sole su questo dispositivo, anche senza account.", en: "Answers are saved automatically on this device, even without an account." })}</li>
          </ul>
          {plan === "free" && (
            <p className="md-note">
              {l({
                it: "Il piano Free comprende la sezione A (l'idea) e un'anteprima della scheda. Le altre sezioni e la scheda completa sono incluse nel piano Pro.",
                en: "The Free plan includes section A (the idea) and a preview of the sheet. The other sections and the full sheet are included in the Pro plan.",
              })}
            </p>
          )}
          <div className="md-actions">
            <button type="button" className="md-btn md-btn-fill" onClick={() => go(firstOpen?.question.id ?? null)}>
              {hasAny ? l({ it: "Riprendi", en: "Resume" }) : l({ it: "Inizia", en: "Start" })}
            </button>
            <a className="md-btn" href="/percorso">
              {l({ it: "Torna al percorso", en: "Back to the path" })}
            </a>
          </div>
          {hasAny && (
            <div className="md-reset">
              {confirmReset ? (
                <div role="alertdialog" aria-label={l({ it: "Conferma", en: "Confirm" })}>
                  <p>{l({ it: "Cancellare tutte le risposte di questo dispositivo? Non si può annullare.", en: "Delete all answers on this device? This cannot be undone." })}</p>
                  <div className="md-actions">
                    <button type="button" className="md-btn md-btn-danger" onClick={reset}>
                      {l({ it: "Sì, cancella", en: "Yes, delete" })}
                    </button>
                    <button type="button" className="md-btn" onClick={() => setConfirmReset(false)}>
                      {l({ it: "Annulla", en: "Cancel" })}
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="md-link" onClick={() => setConfirmReset(true)}>
                  {l({ it: "Ricomincia da capo", en: "Start over" })}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------- Fine ----------
  if (view === "end") {
    return (
      <div className="md-wrap">
        {bar}
        {nav}
        <div className="md-card">
          <h1 className="md-title" ref={heading} tabIndex={-1}>
            {l({ it: "Domande finite", en: "Questions finished" })}
          </h1>
          <p className="md-lead">
            {l({
              it: `Risposte: ${progress.answered}. «Non lo so»: ${progress.unknown}. Saltate: ${progress.skipped}. Le risposte mancanti diventano lacune nella scheda, non un blocco.`,
              en: `Answered: ${progress.answered}. “I don't know”: ${progress.unknown}. Skipped: ${progress.skipped}. Missing answers become gaps in the sheet, not a block.`,
            })}
          </p>
          <div className="md-actions">
            <a className="md-btn md-btn-fill" href={schedaHref}>
              {l({ it: plan === "pro" ? "Vedi la scheda dell'idea" : "Vedi l'anteprima della scheda", en: plan === "pro" ? "See the idea sheet" : "See the sheet preview" })}
            </a>
            <button type="button" className="md-btn" onClick={() => go(list[0]?.question.id ?? null)}>
              {l({ it: "Rivedi le risposte", en: "Review answers" })}
            </button>
          </div>
        </div>
        {lockedSections.length > 0 && (
          <div className="md-card md-locked">
            <h2 className="md-h2">{l({ it: "Le altre sezioni sono incluse nel piano Pro", en: "The other sections are included in the Pro plan" })}</h2>
            <ol className="md-plain">
              {lockedSections.map((s) => (
                <li key={s.id}>{l(s.title)}</li>
              ))}
            </ol>
            <a className="md-btn" href="/prezzi">
              {l({ it: "Vedi i piani", en: "See plans" })}
            </a>
          </div>
        )}
      </div>
    );
  }

  // ---------- Domanda ----------
  if (!cur) {
    return (
      <div className="md-wrap">
        <div className="md-card">
          <p>{l({ it: "Nessuna domanda disponibile.", en: "No questions available." })}</p>
        </div>
      </div>
    );
  }
  const q = cur.question;
  const a = answers[q.id];
  const status = statusOf(q, a);
  const badge = badgeFor(q, a);
  const label = l(q.label);

  return (
    <div className="md-wrap">
      {bar}
      {nav}
      <div className="md-card" key={q.id}>
        <p className="md-kicker">
          {l(cur.section.title)} · {l({ it: "domanda", en: "question" })} {idx + 1} {l({ it: "di", en: "of" })} {list.length}
        </p>
        <div className="md-qrow">
          <h1 className="md-title" id={`q-${q.id}`} ref={heading} tabIndex={-1}>
            {label}
          </h1>
          <HelpButton text={l(q.help)} label={label} />
        </div>
        {q.warning && <p className="md-note">{l(q.warning)}</p>}

        <QuestionInput q={q} a={a} status={status} lang={lang} onChange={(v) => put(q.id, v)} />

        {badge && (
          <p className="md-badge-row">
            <Badge kind={badge} />
            {badge === "hypothesis" && a?.source && (
              <span className="md-small">{l({ it: "Fonte indicata, da verificare nel modulo 2.", en: "Source given, to be verified in module 2." })}</span>
            )}
          </p>
        )}

        <div className="md-unknown">
          <button
            type="button"
            className="md-btn"
            aria-pressed={status === "unknown"}
            onClick={() => put(q.id, status === "unknown" ? null : { status: "unknown" })}
          >
            {l({ it: "Non lo so", en: "I don't know" })}
          </button>
          {status === "unknown" && (
            <span className="md-small" role="status">
              {l({ it: "Segnata come lacuna nella scheda.", en: "Marked as a gap in the sheet." })}
            </span>
          )}
        </div>

        <div className="md-actions md-actions-main">
          <button type="button" className="md-btn" onClick={back}>
            {l({ it: "Indietro", en: "Back" })}
          </button>
          <button type="button" className="md-btn md-btn-fill" onClick={next}>
            {idx === list.length - 1 ? l({ it: "Concludi", en: "Finish" }) : l({ it: "Continua", en: "Continue" })}
          </button>
        </div>
        <div className="md-actions md-actions-skip">
          <button type="button" className="md-link" onClick={skipQuestion}>
            {l({ it: "Salta questa domanda", en: "Skip this question" })}
          </button>
          <button type="button" className="md-link" onClick={skipSection}>
            {l({ it: "Salta la sezione", en: "Skip the section" })}
          </button>
        </div>
      </div>
    </div>
  );
}

function QuestionInput({
  q,
  a,
  status,
  lang,
  onChange,
}: {
  q: Question;
  a: Answer | undefined;
  status: ReturnType<typeof statusOf>;
  lang: "it" | "en";
  onChange: (v: Answer | null) => void;
}) {
  const l = useL();
  const labelledBy = `q-${q.id}`;

  if (q.kind === "text") {
    const v = a?.status === "answered" ? (a.text ?? "") : "";
    return (
      <div className="md-field">
        <textarea
          rows={6}
          maxLength={MAX_TEXT}
          aria-labelledby={labelledBy}
          value={v}
          onChange={(e) => onChange(e.target.value.trim() ? { status: "answered", text: e.target.value } : null)}
        />
        <span className="md-small md-count">
          {v.length}/{MAX_TEXT}
        </span>
      </div>
    );
  }

  if (q.kind === "single" || q.kind === "multi") {
    const chosen = a?.status === "answered" ? (q.kind === "single" ? (a.value ? [a.value] : []) : (a.values ?? [])) : [];
    const multi = q.kind === "multi";
    return (
      <fieldset className="md-opts" aria-labelledby={labelledBy}>
        {q.options?.map((o) => {
          const on = chosen.includes(o.value);
          return (
            <div className={on ? "md-opt on" : "md-opt"} key={o.value}>
              <label>
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={q.id}
                  value={o.value}
                  checked={on}
                  onChange={() => {
                    if (!multi) onChange({ status: "answered", value: o.value });
                    else {
                      const values = on ? chosen.filter((x) => x !== o.value) : [...chosen, o.value];
                      onChange(values.length ? { status: "answered", values } : null);
                    }
                  }}
                />
                <span>{l(o.label)}</span>
              </label>
              <HelpButton text={l(o.help)} label={l(o.label)} />
            </div>
          );
        })}
      </fieldset>
    );
  }

  // number e number-source
  const cur = a?.status === "answered" ? a : undefined;
  const set = (patch: Partial<Answer>) => {
    const merged: Answer = { status: "answered", number: cur?.number, text: cur?.text, source: cur?.source, ...patch };
    const clean: Answer = { status: "answered" };
    if (merged.number !== undefined) clean.number = merged.number;
    if (merged.text?.trim()) clean.text = merged.text;
    if (merged.source?.trim()) clean.source = merged.source;
    onChange(Object.keys(clean).length > 1 ? clean : null);
  };
  return (
    <div className="md-field md-numbers">
      <label className="md-flabel" htmlFor={`${q.id}-n`}>
        {l({ it: "Numero", en: "Number" })}
        {q.unit ? ` (${l(q.unit)})` : ""}
      </label>
      <input
        id={`${q.id}-n`}
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        defaultValue={cur?.number ?? ""}
        key={`${q.id}-${status === "unknown" ? "u" : "a"}`}
        onChange={(e) => {
          const raw = e.target.value;
          const n = raw === "" ? undefined : Number(raw);
          set({ number: n !== undefined && Number.isFinite(n) && n >= 0 ? n : undefined });
        }}
      />
      {q.withText && (
        <>
          <label className="md-flabel" htmlFor={`${q.id}-t`}>
            {l({ it: "Testo", en: "Text" })}
          </label>
          <textarea
            id={`${q.id}-t`}
            rows={4}
            maxLength={MAX_TEXT}
            defaultValue={cur?.text ?? ""}
            key={`${q.id}-t-${status === "unknown" ? "u" : "a"}`}
            onChange={(e) => set({ text: e.target.value })}
          />
        </>
      )}
      {q.kind === "number-source" && (
        <>
          <label className="md-flabel" htmlFor={`${q.id}-s`}>
            {l({ it: "Fonte (link), facoltativa", en: "Source (link), optional" })}
          </label>
          <input
            id={`${q.id}-s`}
            type="url"
            inputMode="url"
            maxLength={MAX_SOURCE}
            placeholder="https://"
            defaultValue={cur?.source ?? ""}
            key={`${q.id}-s-${status === "unknown" ? "u" : "a"}-${lang}`}
            onChange={(e) => set({ source: e.target.value })}
          />
        </>
      )}
    </div>
  );
}
