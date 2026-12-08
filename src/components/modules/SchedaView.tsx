"use client";

import { useEffect, useState } from "react";
import { buildSchedaAction } from "@/app/actions/modules";
import { gapReason } from "@/lib/modules/scheda";
import type { Scheda } from "@/lib/modules/scheda";
import { moduleDraftKey } from "@/lib/modules/storage";
import { ideaToQuestionnaire } from "@/lib/modules/handoff";
import { DRAFT_KEY } from "@/lib/draft";
import type { Text } from "@/lib/modules/types";
import { useL, useSite } from "@/components/site/ui";
import { Badge } from "./parts";

type Props = {
  // Il prompt arriva dal server solo a chi ha il piano Pro.
  prompt: Text | null;
  promptNote: Text | null;
};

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

function CopyButton({ text, label, fill }: { text: string; label: string; fill?: boolean }) {
  const l = useL();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={fill ? "md-btn md-btn-fill" : "md-btn"}
      onClick={async () => {
        await copyText(text);
        setDone(true);
        window.setTimeout(() => setDone(false), 1600);
      }}
    >
      {done ? l({ it: "Copiato", en: "Copied" }) : label}
    </button>
  );
}

export default function SchedaView({ prompt, promptNote }: Props) {
  const l = useL();
  const { lang } = useSite();
  const [state, setState] = useState<"loading" | "empty" | "error" | "ready">("loading");
  const [scheda, setScheda] = useState<Scheda | null>(null);

  // Le risposte stanno nel browser. Al server si mandano per costruire la scheda: li' si
  // ricontrollano e si applica il piano.
  useEffect(() => {
    let cancelled = false;
    async function run() {
      // Si manda la bozza cosi' com'e': il server la ricontrolla. Il modulo completo non
      // viene importato qui, per non portare nel browser le domande riservate al Pro.
      let answers: unknown = null;
      try {
        const raw = window.localStorage.getItem(moduleDraftKey("idea"));
        answers = raw ? (JSON.parse(raw) as { answers?: unknown }).answers : null;
      } catch {
        answers = null;
      }
      if (!answers || typeof answers !== "object" || !Object.keys(answers).length) {
        if (!cancelled) setState("empty");
        return;
      }
      try {
        const res = await buildSchedaAction(answers, lang);
        if (cancelled) return;
        if (res.ok) {
          setScheda(res.scheda);
          setState("ready");
        } else setState("error");
      } catch {
        if (!cancelled) setState("error");
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [lang]);

  if (state === "loading") {
    return (
      <div className="md-wrap">
        <p className="md-lead" role="status">
          {l({ it: "Preparo la scheda.", en: "Preparing the sheet." })}
        </p>
      </div>
    );
  }
  if (state === "empty" || state === "error" || !scheda) {
    return (
      <div className="md-wrap">
        <div className="md-card">
          <h1 className="md-title">{state === "error" ? l({ it: "La scheda non è disponibile", en: "The sheet is not available" }) : l({ it: "Nessuna risposta da mostrare", en: "No answers to show" })}</h1>
          <p className="md-lead">
            {state === "error"
              ? l({ it: "Qualcosa non ha funzionato. Le risposte sono ancora su questo dispositivo: riprovare tra poco.", en: "Something went wrong. The answers are still on this device: please try again shortly." })
              : l({ it: "Su questo dispositivo non ci sono risposte per il modulo Idea a 360°. Rispondere almeno ad alcune domande per vedere la scheda.", en: "There are no answers for the Idea in the round module on this device. Answer at least a few questions to see the sheet." })}
          </p>
          <div className="md-actions">
            <a className="md-btn md-btn-fill" href="/percorso/idea">
              {l({ it: "Vai alle domande", en: "Go to the questions" })}
            </a>
          </div>
        </div>
      </div>
    );
  }

  const sc = scheda;
  // Porta la descrizione dell'idea nel questionario tecnico, senza riscriverla.
  const goToProject = () => {
    try {
      const mod = window.localStorage.getItem(moduleDraftKey("idea"));
      const moduleAnswers = mod ? (JSON.parse(mod) as { answers?: unknown }).answers : null;
      const raw = window.localStorage.getItem(DRAFT_KEY);
      const draft = raw ? (JSON.parse(raw) as { answers?: unknown; idx?: number }) : {};
      const merged = ideaToQuestionnaire(moduleAnswers, draft.answers);
      if (Object.keys(merged).length) window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers: merged, idx: typeof draft.idx === "number" ? draft.idx : 0 }));
    } catch {
      /* senza memoria nel browser si prosegue con il questionario vuoto */
    }
    window.location.href = "/questionario";
  };
  return (
    <div className="md-wrap md-sheet">
      <div className="md-card">
        <p className="md-kicker">{l({ it: "Tappa 1 · Idea a 360°", en: "Step 1 · Idea in the round" })}</p>
        <h1 className="md-title">{sc.preview ? l({ it: "Scheda dell'idea: anteprima", en: "Idea sheet: preview" }) : l({ it: "Scheda dell'idea", en: "Idea sheet" })}</h1>
        <div className="md-actions">
          {!sc.preview && <CopyButton fill text={sc.markdown} label={l({ it: "Copia la scheda", en: "Copy the sheet" })} />}
          <a className="md-btn" href="/percorso/idea">
            {l({ it: "Torna alle domande", en: "Back to the questions" })}
          </a>
          <button type="button" className={sc.preview ? "md-btn md-btn-fill" : "md-btn"} onClick={goToProject}>
            {l({ it: "Passa al progetto", en: "Move on to the project" })}
          </button>
        </div>
      </div>

      {sc.lockedNote && (
        <div className="md-card md-locked">
          <p className="md-lead">{sc.lockedNote}</p>
          <div className="md-actions">
            <a className="md-btn md-btn-fill" href="/prezzi">
              {l({ it: "Vedi i piani", en: "See plans" })}
            </a>
          </div>
        </div>
      )}

      <section className="md-card">
        <h2>{l({ it: "Sintesi", en: "Summary" })}</h2>
        {sc.summary.length ? (
          <dl>
            {sc.summary.map((x) => (
              <div key={x.label}>
                <dt>{x.label}</dt>
                <dd>{x.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="md-small">{l({ it: "Nessuna risposta ancora.", en: "No answers yet." })}</p>
        )}
      </section>

      <section className="md-card">
        <h2>{l({ it: "Indice di completezza", en: "Completeness index" })}</h2>
        <p className="md-index">
          <strong>{sc.completeness.percent}%</strong>
          <span>
            {l({ it: `${sc.completeness.answered} domande con risposta su ${sc.completeness.total}`, en: `${sc.completeness.answered} questions answered out of ${sc.completeness.total}` })}
          </span>
        </p>
        <p className="md-small">{l({ it: "Indica quanto è descritta l'idea. Non è un giudizio sull'idea.", en: "It shows how fully the idea is described. It is not a verdict on the idea." })}</p>
      </section>

      <section className="md-card">
        <h2>{l({ it: "Cosa è chiaro", en: "What is clear" })}</h2>
        {sc.clear.length ? (
          <ul>
            {sc.clear.map((c) => (
              <li key={c.section}>
                <strong>{c.section}:</strong> {l({ it: `${c.answered} ${c.answered === 1 ? "risposta" : "risposte"} su ${c.total}`, en: `${c.answered} ${c.answered === 1 ? "answer" : "answers"} out of ${c.total}` })}
              </li>
            ))}
          </ul>
        ) : (
          <p className="md-small">{l({ it: "Niente ancora.", en: "Nothing yet." })}</p>
        )}
      </section>

      <section className="md-card">
        <h2>{l({ it: "Lacune", en: "Gaps" })}</h2>
        {sc.gaps.length ? (
          <ul>
            {sc.gaps.map((g) => (
              <li key={g.id}>
                {g.label} <span className="md-small">({gapReason(g.reason, sc.lang)})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="md-small">{l({ it: "Nessuna lacuna.", en: "No gaps." })}</p>
        )}
      </section>

      {!sc.preview && (
        <>
          <section className="md-card">
            <h2>{l({ it: "Ipotesi da verificare", en: "Hypotheses to verify" })}</h2>
            {sc.hypotheses.length ? (
              <ul>
                {sc.hypotheses.map((h) => (
                  <li key={h.id} className="md-hyp">
                    <span>{h.label}</span>
                    <span>{h.value}</span>
                    {h.source && (
                      <span className="md-small">
                        {l({ it: "Fonte indicata", en: "Source given" })}: {h.source} ({l({ it: "da verificare nel modulo 2", en: "to be verified in module 2" })})
                      </span>
                    )}
                    <span>
                      <Badge kind={h.badge} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="md-small">{l({ it: "Nessuna.", en: "None." })}</p>
            )}
          </section>

          <section className="md-card">
            <h2>{l({ it: "Rischi indicati e avvisi", en: "Risks mentioned and warnings" })}</h2>
            {sc.risks.length || sc.warnings.length ? (
              <ul>
                {sc.risks.map((r, i) => (
                  <li key={`r${i}`}>
                    {l({ it: "Rischio indicato", en: "Risk mentioned" })}: {r}
                  </li>
                ))}
                {sc.warnings.map((w, i) => (
                  <li key={`w${i}`}>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="md-small">{l({ it: "Nessuno.", en: "None." })}</p>
            )}
          </section>
        </>
      )}

      <section className="md-card">
        <h2>{l({ it: "Prossimo passo", en: "Next step" })}</h2>
        <p className="md-lead">{sc.nextStep}</p>
      </section>

      {prompt && (
        <section className="md-card">
          <h2>{l({ it: "Mettimi alla prova", en: "Put me to the test" })}</h2>
          <p className="md-small">
            {l({
              it: "Da incollare nella propria AI (Claude, ChatGPT, Cursor o altra), insieme alla scheda copiata sopra.",
              en: "To paste into one's own AI (Claude, ChatGPT, Cursor or other), together with the sheet copied above.",
            })}
          </p>
          <p className="md-prompt">{l(prompt)}</p>
          <div className="md-actions">
            <CopyButton text={l(prompt)} label={l({ it: "Copia il prompt", en: "Copy the prompt" })} />
          </div>
          {promptNote && <p className="md-small">{l(promptNote)}</p>}
        </section>
      )}

      <p className="md-note md-disclaimer">{sc.disclaimer}</p>
    </div>
  );
}
