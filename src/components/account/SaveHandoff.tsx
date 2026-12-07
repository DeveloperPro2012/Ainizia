"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveProjectAction } from "@/app/actions/projects";
import { DRAFT_KEY } from "@/lib/draft";
import { useL } from "@/components/site/ui";
import { LIMIT_MSG } from "./limits";

// Dopo l'accesso: prende le risposte rimaste nel browser, le porta
// nell'account e cancella la bozza locale.
export default function SaveHandoff() {
  const l = useL();
  const router = useRouter();
  const started = useRef(false);
  const [state, setState] = useState<"saving" | "empty" | "error">("saving");
  const [message, setMessage] = useState("");

  async function run() {
    setState("saving");
    let answers: unknown = null;
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      answers = raw ? (JSON.parse(raw) as { answers?: unknown }).answers : null;
    } catch {
      answers = null;
    }
    if (!answers || typeof answers !== "object" || !Object.keys(answers as object).length) {
      setState("empty");
      return;
    }
    const res = await saveProjectAction(answers);
    if (!res.ok) {
      setMessage(res.code ? l(LIMIT_MSG[res.code]) : res.error);
      setState("error");
      return;
    }
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* niente da cancellare */
    }
    router.replace(`/progetti/${res.id}`);
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="lp-frame ac-page ac-narrow ac-save-handoff">
      {state === "saving" && (
        <>
          <div className="ac-saving-mark" aria-hidden><span /><span /><span /></div>
          <h1 className="lp-h2">{l({ it: "Salvo il tuo progetto", en: "Saving your project" })}</h1>
          <p className="ac-muted">{l({ it: "Un momento.", en: "One moment." })}</p>
        </>
      )}
      {state === "empty" && (
        <>
          <img className="ac-handoff-mascot" src="/ainizia-mascot-v2.png" alt="" />
          <h1 className="lp-h2">{l({ it: "Non troviamo le tue risposte", en: "We can't find your answers" })}</h1>
          <p className="ac-muted">
            {l({
              it: "Su questo dispositivo non ci sono risposte da salvare. Compila di nuovo, salviamo subito.",
              en: "There are no answers to save on this device. Fill it in again, we save right away.",
            })}
          </p>
          <div className="ac-row">
            <a className="lp-pill lp-pill-fill" href="/questionario">{l({ it: "Compila il questionario", en: "Fill in the questionnaire" })}</a>
            <a className="lp-pill" href="/progetti">{l({ it: "I miei progetti", en: "My projects" })}</a>
          </div>
        </>
      )}
      {state === "error" && (
        <>
          <img className="ac-handoff-mascot" src="/ainizia-mascot-v2.png" alt="" />
          <h1 className="lp-h2">{l({ it: "Non sono riuscito a salvare", en: "Could not save" })}</h1>
          <p className="ac-muted">
            {message} {l({ it: "Le tue risposte sono ancora qui, non si perdono.", en: "Your answers are still here, nothing is lost." })}
          </p>
          <div className="ac-row">
            <button type="button" className="lp-pill lp-pill-fill" onClick={() => void run()}>{l({ it: "Riprova", en: "Try again" })}</button>
            <a className="lp-pill" href="/progetti">{l({ it: "I miei progetti", en: "My projects" })}</a>
            <a className="lp-pill" href="/prezzi">{l({ it: "Vedi i piani", en: "See plans" })}</a>
          </div>
        </>
      )}
    </div>
  );
}
