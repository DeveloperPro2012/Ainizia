"use client";

import { useEffect, useRef, useState } from "react";
import { useL } from "@/components/site/ui";
import type { Answers } from "@/lib/questions";
import type { Plan } from "@/lib/report";
import { hasBrief, productTypeLabel } from "@/lib/chat/brief";
import { CHAT_LIMITS, CHAT_MAX_CHARS, canSend, monthKey, remaining } from "@/lib/chat/limits";
import { openingState, progress, reply } from "@/lib/chat/mock-agent";
import { PACKAGE_COST, checklist, mergeSheet } from "@/lib/chat/agent-core";
import { STEPS, getStep, type StepDef, type StepId } from "@/lib/chat/steps";
import PackageView, { type PackageData } from "./PackageView";
import { loadContextAction, loadStepAction, loadUsedAction, saveStepAction } from "@/app/actions/chat-store";
import { briefFields } from "@/lib/chat/brief";
import type { ChatMessage, ChatState } from "@/lib/chat/types";
import "./chat.css";

const STORE = "ainizia-chat-v1";
const STORE_AI = "ainizia-chat-ai-v1";

const mkId = () => `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const USED_KEY = "ainizia-chat-used";
const keyFor = (pid: string, id: StepId, ai: boolean) => (ai ? `${STORE_AI}-${pid}-${id}` : `${STORE}-${pid}`);

// I messaggi del mese sono uno solo per tutti gli step.
function readUsed(): number {
  try {
    const u = JSON.parse(window.localStorage.getItem(USED_KEY) ?? "null") as { month?: string; used?: number } | null;
    return u && u.month === monthKey() && typeof u.used === "number" ? u.used : 0;
  } catch {
    return 0;
  }
}
function writeUsed(used: number) {
  try {
    window.localStorage.setItem(USED_KEY, JSON.stringify({ month: monthKey(), used }));
  } catch {
    /* niente */
  }
}

// Cosa si è già deciso negli altri step: l'agente lo conosce e non lo richiede.
function readContext(pid: string, except: StepId) {
  const out: { step: StepId; fields: { label: string; value: string }[] }[] = [];
  for (const st of STEPS) {
    if (st.id === except) continue;
    try {
      const s = JSON.parse(window.localStorage.getItem(keyFor(pid, st.id, true)) ?? "null") as ChatState | null;
      const fields = (s?.sheet ?? []).filter((f) => f.source === "chat").map((f) => ({ label: f.label, value: f.value }));
      if (fields.length) out.push({ step: st.id, fields });
    } catch {
      /* step non ancora iniziato */
    }
  }
  return out;
}

function aiOpening(step: StepDef, answers: Answers, month: string, used = 0): ChatState {
  return { messages: [{ id: mkId(), role: "agent", text: step.opener, at: Date.now() }], sheet: step.needsBrief ? briefFields(answers) : [], step: 0, used, month };
}

function load(pid: string, step: StepDef, answers: Answers, ai: boolean): ChatState {
  const month = monthKey();
  const used = readUsed();
  try {
    const raw = window.localStorage.getItem(keyFor(pid, step.id, ai));
    if (raw) {
      const s = JSON.parse(raw) as ChatState;
      if (Array.isArray(s.messages) && s.messages.length) return { ...s, used, month };
    }
  } catch {
    /* si riparte da capo */
  }
  return ai ? aiOpening(step, answers, month, used) : openingState(answers, month, used);
}

export type ChatProject = { id: string; name: string; answers: Answers };

export default function ChatView({ plan, ai = false, stepId = "prodotto", persist = false, project, projects }: { plan: Plan; ai?: boolean; stepId?: StepId; persist?: boolean; project: ChatProject; projects: { id: string; name: string }[] }) {
  const l = useL();
  const step = getStep(stepId)!;
  const answers: Answers = project.answers;
  const pid = project.id;
  const [state, setState] = useState<ChatState | null>(null);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pkg, setPkg] = useState<{ status: "loading" } | { status: "ready"; data: PackageData } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ctxRef = useRef<ReturnType<typeof readContext> | null>(null);
  const loaded = useRef(false);
  const [saveNote, setSaveNote] = useState<"" | "saving" | "saved" | "error">("");

  useEffect(() => {
    const base: Answers = answers;
    if (!step.needsBrief || hasBrief(base)) {
      const local = load(pid, step, base, ai);
      if (persist && ai) {
        // Con l'account collegato la conversazione vera sta sul server: il browser è solo la copia.
        void (async () => {
          const [srv, used, ctx] = await Promise.all([loadStepAction(pid, step.id), loadUsedAction(), loadContextAction(pid, step.id)]);
          ctxRef.current = ctx.length ? (ctx as ReturnType<typeof readContext>) : [];
          if (srv.ok && srv.messages.length) {
            setState({ messages: srv.messages, sheet: srv.sheet ?? (step.needsBrief ? briefFields(base) : []), step: 0, used: used ?? local.used, month: monthKey() });
          } else {
            setState({ ...local, used: used ?? local.used });
          }
          loaded.current = true;
        })();
      } else {
        setState(local);
        loaded.current = true;
      }
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [step, ai, persist, pid, answers]);

  useEffect(() => {
    if (state) {
      try {
        window.localStorage.setItem(keyFor(pid, step.id, ai), JSON.stringify(state));
        writeUsed(state.used);
      } catch {
        /* memoria piena: la conversazione resta solo a schermo */
      }
    }
    endRef.current?.scrollIntoView({ block: "end" });
    if (persist && ai && state && loaded.current && !typing && state.messages.length > 1) {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        setSaveNote("saving");
        const r = await saveStepAction(pid, step.id, { messages: state.messages, sheet: state.sheet });
        setSaveNote(r.ok ? "saved" : "error");
      }, 900);
    }
  }, [state, typing, ai, step.id, persist, pid]);

  if (!ai && !step.needsBrief) {
    return (
      <div className="ch-page ch-empty">
        <h1>{step.title}</h1>
        <p>{l({ it: "Questo step funziona con l'agente AI, che non è attivo in questo momento.", en: "This step works with the AI agent, which is not active right now." })}</p>
        <a className="ch-btn" href={`/progetti/${pid}/percorso`}>{l({ it: "Torna al percorso", en: "Back to the path" })}</a>
      </div>
    );
  }

  if (step.needsBrief && (!hasBrief(answers) || !state)) {
    return (
      <div className="ch-page ch-empty">
        <h1>{l({ it: "Prima le domande iniziali", en: "Initial questions first" })}</h1>
        <p>{l({ it: "L'agente parte da quello che gli racconti nel questionario: tipo di prodotto, accessi, pagamenti e così via. Servono pochi minuti, poi si continua a parole.", en: "The agent starts from what you tell it in the questionnaire: product type, sign-in, payments and so on. It takes a few minutes, then you continue in conversation." })}</p>
        <a className="ch-btn ch-btn-fill" href="/questionario">{l({ it: "Nuovo progetto", en: "New project" })}</a>
      </div>
    );
  }

  if (!state) return <div className="ch-page"><p className="ch-muted" role="status">{l({ it: "Carico la conversazione", en: "Loading the conversation" })}</p></div>;

  const left = remaining(plan, state.used);
  const cl = checklist(state.sheet, step);
  const limitHit = left <= 0;
  const prog = progress(state, answers);
  const type = productTypeLabel(answers);

  function send(value: string) {
    if (!state || typing) return;
    const ok = canSend(plan, state.used, value);
    if (!ok.ok) {
      setError(
        ok.reason === "long"
          ? l({ it: `Il messaggio è troppo lungo (massimo ${CHAT_MAX_CHARS} caratteri).`, en: `The message is too long (max ${CHAT_MAX_CHARS} characters).` })
          : ok.reason === "limit"
            ? l({ it: "Hai finito i messaggi di questo mese.", en: "You have used all your messages this month." })
            : "",
      );
      return;
    }
    setError("");
    setText("");
    if (ai) {
      void sendAi(state, answers, value);
      return;
    }
    const mid = reply(state, answers, value);
    // Mostro subito il messaggio dell'utente, poi la risposta dell'agente dopo una breve pausa.
    const withUser = { ...mid, messages: mid.messages.slice(0, -1) };
    setState(withUser);
    setTyping(true);
    timer.current = setTimeout(() => {
      setState(mid);
      setTyping(false);
    }, 700);
  }

  async function sendAi(cur: ChatState, a: Answers, value: string) {
    const userMsg: ChatMessage = { id: mkId(), role: "user", text: value.trim(), at: Date.now() };
    const history = [...cur.messages.map((m) => ({ ...m, suggestions: undefined })), userMsg];
    setState({ ...cur, messages: history });
    setTyping(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, text: m.text })),
          answers: a,
          sheet: cur.sheet.filter((f) => f.source === "chat"),
          step: step.id,
          context: ctxRef.current ?? readContext(pid, step.id),
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { text?: string; suggestions?: string[]; sheet?: ChatState["sheet"]; used?: number; error?: string; code?: string };
      if (!res.ok || !j.text) {
        // Il messaggio non è andato a buon fine: torna nel campo di testo, senza duplicati.
        setState(cur);
        setText(value);
        if (j.code === "limit") setState({ ...cur, used: CHAT_LIMITS[plan] });
        setError(j.error ?? l({ it: "Qualcosa non ha funzionato. Riprova.", en: "Something went wrong. Try again." }));
        return;
      }
      const agentMsg: ChatMessage = { id: mkId(), role: "agent", text: j.text, at: Date.now(), suggestions: j.suggestions?.length ? j.suggestions : undefined };
      setState({
        ...cur,
        messages: [...history, agentMsg],
        sheet: mergeSheet(cur.sheet, j.sheet ?? []),
        used: typeof j.used === "number" ? j.used : cur.used + 1,
      });
    } catch {
      setState(cur);
      setText(value);
      setError(l({ it: "Il server non risponde. Controlla la connessione e riprova.", en: "The server is not responding. Check your connection and try again." }));
    } finally {
      setTyping(false);
    }
  }

  async function makePackage() {
    if (!state || pkg?.status === "loading") return;
    setError("");
    setSheetOpen(false);
    setPkg({ status: "loading" });
    try {
      const res = await fetch("/api/chat/package", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: state.messages.map((m) => ({ role: m.role, text: m.text })),
          answers,
          sheet: state.sheet.filter((f) => f.source === "chat"),
          step: step.id,
          context: ctxRef.current ?? readContext(pid, step.id),
        }),
      });
      const j = (await res.json().catch(() => ({}))) as Partial<PackageData> & { used?: number; error?: string };
      if (!res.ok || !j.document) {
        setPkg(null);
        setError(j.error ?? l({ it: "Non sono riuscito a preparare il pacchetto. Riprova.", en: "Could not prepare the package. Try again." }));
        return;
      }
      setPkg({ status: "ready", data: { name: j.name ?? "Il tuo progetto", summary: j.summary ?? "", document: j.document, technical: j.technical ?? "" } });
      setState((cur) => (cur ? { ...cur, used: typeof j.used === "number" ? j.used : cur.used + PACKAGE_COST } : cur));
    } catch {
      setPkg(null);
      setError(l({ it: "Il server non risponde. Controlla la connessione e riprova.", en: "The server is not responding. Check your connection and try again." }));
    }
  }

  function reset() {
    const fresh = ai ? aiOpening(step, answers, monthKey(), state?.used ?? 0) : openingState(answers, monthKey(), state?.used ?? 0);
    setState(fresh);
    if (persist && ai) void saveStepAction(pid, step.id, { messages: fresh.messages, sheet: fresh.sheet });
    setConfirmReset(false);
    setTyping(false);
  }

  if (pkg?.status === "ready") return <PackageView data={pkg.data} answers={answers} projectId={pid} plan={plan} step={step} onBack={() => setPkg(null)} />;

  const last = state.messages[state.messages.length - 1];
  const suggestions = !typing && last?.role === "agent" ? last.suggestions : undefined;

  return (
    <div className="ch-page">
      <nav className="ch-steps" aria-label={l({ it: "Step del percorso", en: "Path steps" })}>
        {STEPS.map((st) => (
          <a key={st.id} href={`/progetti/${pid}/percorso/${st.id}`} className={st.id === step.id ? "on" : ""} aria-current={st.id === step.id ? "page" : undefined}>
            <b>{st.order}</b>
            <span>{st.title}</span>
          </a>
        ))}
      </nav>

      <header className="ch-head">
        <div>
          {projects.length > 1 ? (
            <label className="ch-project">
              <span>{l({ it: "Progetto", en: "Project" })}</span>
              <select value={pid} onChange={(e) => window.location.assign(`/progetti/${e.target.value}/percorso/${step.id}`)}>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          ) : (
            <p className="ch-project-name">{project.name}</p>
          )}
          <h1>{step.title}</h1>
          <p>{step.id === "prodotto" && type ? `${l({ it: "Prodotto", en: "Product" })}: ${type}` : step.desc}{ai || step.id !== "prodotto" ? "" : ` · ${l({ it: "domande", en: "questions" })} ${prog.done}/${prog.total}`}</p>
        </div>
        <div className="ch-head-actions">
          <span className={`ch-counter ${left <= 3 ? "low" : ""}`} aria-live="polite">
            {left} {l({ it: "messaggi rimasti", en: "messages left" })}
            <small>{l({ it: `su ${CHAT_LIMITS[plan]} al mese`, en: `of ${CHAT_LIMITS[plan]} per month` })}</small>
          </span>
          <button type="button" className="ch-btn ch-sheet-toggle" onClick={() => setSheetOpen((v) => !v)} aria-expanded={sheetOpen}>
            {l({ it: "Scheda", en: "Sheet" })}
          </button>
        </div>
      </header>

      <p className="ch-demo" role="note">
        {ai
          ? l({ it: "Le risposte sono generate da un'intelligenza artificiale e possono contenere errori: controlla sempre le scelte importanti.", en: "Answers are generated by an AI and may contain mistakes: always double-check important choices." })
          : l({ it: "Modalità di prova: l'agente segue una scaletta scritta a mano. L'intelligenza artificiale vera si collega più avanti.", en: "Trial mode: the agent follows a hand-written script. The real AI is connected later." })}
      </p>

      {pkg?.status === "loading" && (
        <p className="ch-demo" role="status">{l({ it: "Sto preparando il pacchetto: ci vogliono circa 30 secondi. Non chiudere la pagina.", en: "Preparing the package: it takes about 30 seconds. Do not close the page." })}</p>
      )}

      <div className="ch-grid">
        <section className="ch-chat" aria-label={l({ it: "Conversazione", en: "Conversation" })}>
          <ol className="ch-list" aria-live="polite">
            {state.messages.map((m) => (
              <li key={m.id} className={`ch-msg ${m.role}`}>
                <span className="ch-who">{m.role === "agent" ? l({ it: "Agente", en: "Agent" }) : l({ it: "Tu", en: "You" })}</span>
                <p>{m.text}</p>
              </li>
            ))}
            {typing && (
              <li className="ch-msg agent" aria-label={l({ it: "L'agente sta scrivendo", en: "The agent is typing" })}>
                <span className="ch-who">{l({ it: "Agente", en: "Agent" })}</span>
                <p className="ch-dots" aria-hidden><i /><i /><i /></p>
              </li>
            )}
            <div ref={endRef} />
          </ol>

          {suggestions && !limitHit && (
            <div className="ch-chips" role="group" aria-label={l({ it: "Risposte rapide", en: "Quick replies" })}>
              {suggestions.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}
            </div>
          )}

          {limitHit ? (
            <div className="ch-limit" role="alert">
              <strong>{l({ it: "Messaggi del mese finiti", en: "Monthly messages used up" })}</strong>
              <p>
                {plan === "pro"
                  ? l({ it: "Tornano disponibili il primo del mese prossimo.", en: "They come back on the 1st of next month." })
                  : l({ it: "Con il piano Pro hai molti più messaggi ogni mese. Altrimenti si riparte il primo del mese prossimo.", en: "The Pro plan has many more messages each month. Otherwise they reset on the 1st of next month." })}
              </p>
              {plan !== "pro" && <a className="ch-btn ch-btn-fill" href="/prezzi">{l({ it: "Passa a Pro", en: "Upgrade to Pro" })}</a>}
            </div>
          ) : (
            <form className="ch-composer" onSubmit={(e) => { e.preventDefault(); send(text); }}>
              <label className="ch-sr" htmlFor="ch-input">{l({ it: "Scrivi un messaggio", en: "Write a message" })}</label>
              <textarea
                id="ch-input"
                rows={2}
                value={text}
                maxLength={CHAT_MAX_CHARS + 200}
                placeholder={l({ it: "Scrivi qui. Invio per mandare, Maiusc+Invio per andare a capo.", en: "Write here. Enter to send, Shift+Enter for a new line." })}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(text);
                  }
                }}
              />
              <button type="submit" className="ch-btn ch-btn-fill" disabled={typing || !text.trim()}>{l({ it: "Invia", en: "Send" })}</button>
            </form>
          )}
          {error && <p className="ch-error" role="alert">{error}</p>}
        </section>

        <aside className={`ch-sheet ${sheetOpen ? "open" : ""}`} aria-label={l({ it: "Scheda del progetto", en: "Project sheet" })}>
          <div className="ch-sheet-top">
            <h2>{l({ it: "Scheda del progetto", en: "Project sheet" })}</h2>
            <button type="button" className="ch-sheet-close" onClick={() => setSheetOpen(false)} aria-label={l({ it: "Chiudi la scheda", en: "Close the sheet" })}>×</button>
          </div>
          <p className="ch-muted">{l({ it: "Si riempie mentre parli con l'agente.", en: "It fills in as you talk to the agent." })}</p>
          {ai && (
            <div className="ch-check">
              <div className="ch-check-top"><strong>{l({ it: "Completezza", en: "Completeness" })}</strong><span>{cl.done}/{cl.total}</span></div>
              <i className="ch-bar"><b style={{ width: `${(cl.done / cl.total) * 100}%` }} /></i>
              <ul>
                {cl.items.map((i) => <li key={i.key} className={i.done ? "done" : ""}>{i.label}</li>)}
              </ul>
              <button type="button" className="ch-btn ch-btn-fill" onClick={makePackage} disabled={!cl.ready || pkg?.status === "loading" || remaining(plan, state.used) < PACKAGE_COST}>
                {pkg?.status === "loading" ? l({ it: "Preparo il pacchetto", en: "Preparing the package" }) : l({ it: "Genera il pacchetto", en: "Generate the package" })}
              </button>
              <small>
                {cl.ready
                  ? l({ it: `Costa ${PACKAGE_COST} messaggi. Ci vogliono circa 30 secondi.`, en: `Costs ${PACKAGE_COST} messages. Takes about 30 seconds.` })
                  : l({ it: "Si sblocca quando la scheda è abbastanza completa.", en: "Unlocks when the sheet is complete enough." })}
              </small>
            </div>
          )}
          <dl>
            {state.sheet.map((f) => (
              <div key={f.key} className={f.source === "chat" ? "new" : ""}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          {persist && ai && saveNote && (
            <p className="ch-muted" role="status">
              {saveNote === "saving" ? l({ it: "Salvo nel tuo account", en: "Saving to your account" }) : saveNote === "saved" ? l({ it: "Salvato nel tuo account", en: "Saved to your account" }) : l({ it: "Non riesco a salvare: la conversazione resta in questo browser.", en: "Could not save: the conversation stays in this browser." })}
            </p>
          )}
          <div className="ch-sheet-foot">
            {confirmReset ? (
              <>
                <span>{l({ it: "Ricominciare cancella questa conversazione.", en: "Starting over deletes this conversation." })}</span>
                <button type="button" className="ch-btn" onClick={reset}>{l({ it: "Sì, ricomincia", en: "Yes, start over" })}</button>
                <button type="button" className="ch-btn" onClick={() => setConfirmReset(false)}>{l({ it: "Annulla", en: "Cancel" })}</button>
              </>
            ) : (
              <button type="button" className="ch-btn" onClick={() => setConfirmReset(true)}>{l({ it: "Ricomincia la conversazione", en: "Start the conversation over" })}</button>
            )}
            <a className="ch-btn" href={`/progetti/${pid}`}>{l({ it: "Apri il progetto", en: "Open the project" })}</a>
          </div>
        </aside>
      </div>
    </div>
  );
}
