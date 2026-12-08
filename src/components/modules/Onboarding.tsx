"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { completeOnboardingAction } from "@/app/actions/profile";
import { useL } from "@/components/site/ui";

const GUEST_KEY = "ainizia.onboarding";

const STEPS = [
  {
    title: { it: "Benvenuto in Ainizia", en: "Welcome to Ainizia" },
    text: {
      it: "Ainizia aiuta a trasformare un'idea in un prodotto, un passo alla volta. Non costruisce al posto di chi la usa e non promette risultati: dà un metodo e strumenti pronti.",
      en: "Ainizia helps turn an idea into a product, one step at a time. It does not build for you and it does not promise results: it gives a method and ready-made tools.",
    },
  },
  {
    title: { it: "Il percorso", en: "The path" },
    text: {
      it: "Il percorso ha sette tappe. Oggi sono attive due: Idea a 360° (descrivere e controllare l'idea) e Prodotto (il questionario tecnico che produce il report e i prompt per un Agent AI). Le altre arrivano dopo.",
      en: "The path has seven stages. Two are active today: Idea 360° (describe and check the idea) and Product (the technical questionnaire that produces the report and the prompts for an AI Agent). The others come later.",
    },
  },
  {
    title: { it: "Da dove cominciare", en: "Where to start" },
    text: {
      it: "Si parte dalla tappa Idea. Ogni domanda ha un «?» che spiega cosa chiede, «Non lo so» è sempre una risposta valida e si può saltare ciò che non serve. Le risposte restano salvate e si riprende quando si vuole.",
      en: "Start with the Idea stage. Every question has a “?” that explains what it asks, “I don't know” is always a valid answer and anything can be skipped. Answers are kept and you can resume any time.",
    },
  },
];

// Guida iniziale in tre schermate, saltabile. Chi e' collegato la vede una volta (lo stato e' nel
// profilo); l'ospite una volta per browser. Si puo' riaprire dal pulsante "Guida" nella dashboard.
export default function Onboarding({ signedIn, seen, openSignal }: { signedIn: boolean; seen: boolean | null; openSignal: number }) {
  const l = useL();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (signedIn) {
      if (seen === false) setOpen(true);
      return;
    }
    try {
      if (!window.localStorage.getItem(GUEST_KEY)) setOpen(true);
    } catch {
      /* browser senza memoria: non si mostra */
    }
  }, [signedIn, seen]);

  useEffect(() => {
    if (openSignal > 0) {
      returnTo.current = document.activeElement as HTMLElement | null;
      setStep(0);
      setOpen(true);
    }
  }, [openSignal]);

  const close = useCallback(() => {
    setOpen(false);
    if (signedIn) {
      if (seen === false) void completeOnboardingAction();
    } else {
      try {
        window.localStorage.setItem(GUEST_KEY, "1");
      } catch {
        /* ignora */
      }
    }
    returnTo.current?.focus();
  }, [signedIn, seen]);

  useEffect(() => {
    if (!open) return;
    boxRef.current?.querySelector<HTMLElement>("[data-first]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && boxRef.current) {
        const items = Array.from(boxRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  if (!open) return null;
  const s = STEPS[step];
  const lastStep = step === STEPS.length - 1;

  return (
    <div className="md-ob-back">
      <div className="md-ob" role="dialog" aria-modal="true" aria-labelledby="md-ob-title" ref={boxRef}>
        <p className="md-ob-count">{step + 1} / {STEPS.length}</p>
        <h2 id="md-ob-title">{l(s.title)}</h2>
        <p>{l(s.text)}</p>
        <div className="md-ob-dots" aria-hidden>{STEPS.map((_, i) => <i key={i} className={i === step ? "on" : ""} />)}</div>
        <div className="md-ob-actions">
          <button type="button" className="md-ob-skip" onClick={close}>{l({ it: "Salta", en: "Skip" })}</button>
          <div>
            {step > 0 && <button type="button" className="md-dash-action" onClick={() => setStep(step - 1)}>{l({ it: "Indietro", en: "Back" })}</button>}
            {lastStep ? (
              <a className="md-dash-action md-dash-action-fill" data-first href="/percorso/idea" onClick={close}>{l({ it: "Inizia dall'idea", en: "Start with the idea" })}</a>
            ) : (
              <button type="button" className="md-dash-action md-dash-action-fill" data-first onClick={() => setStep(step + 1)}>{l({ it: "Avanti", en: "Next" })}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
