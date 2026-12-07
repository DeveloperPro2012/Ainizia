"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { BadgeKind, Text } from "@/lib/modules/types";
import { useL } from "@/components/site/ui";

const BADGES: Record<BadgeKind, { label: Text; hint: Text; icon: ReactNode }> = {
  hypothesis: {
    label: { it: "Ipotesi non verificata", en: "Unverified hypothesis" },
    hint: { it: "Nessuna fonte controllata: va verificata prima di fidarsene.", en: "No checked source: it must be verified before relying on it." },
    icon: <path d="M12 4l9 16H3zM12 10v4M12 17h.01" />,
  },
  user: {
    label: { it: "Dato dell'utente", en: "User data" },
    hint: { it: "Viene da conversazioni, prove o risultati dell'utente stesso.", en: "Comes from the user's own conversations, tests or results." },
    icon: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c0-4 3.6-6 8-6s8 2 8 6" />,
  },
  verified: {
    label: { it: "Fonte verificata", en: "Verified source" },
    hint: { it: "Il link è stato aperto e confermato.", en: "The link was opened and confirmed." },
    icon: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  },
};

// Il significato non e' affidato al colore: ogni badge ha icona e testo.
export function Badge({ kind }: { kind: BadgeKind }) {
  const l = useL();
  const b = BADGES[kind];
  return (
    <span className={`md-badge md-badge-${kind}`} title={l(b.hint)}>
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {b.icon}
      </svg>
      {l(b.label)}
    </span>
  );
}

// Un pulsante "?" che apre una spiegazione sotto di se. Funziona con tastiera e al tocco,
// non solo al passaggio del mouse. Escape la chiude.
export function HelpButton({ text, label }: { text: string; label: string }) {
  const l = useL();
  const id = useId();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="md-q"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${l({ it: "Cosa significa", en: "What this means" })}: ${label}`}
        onClick={() => setOpen(!open)}
      >
        ?
      </button>
      <div className="md-help" id={id} role="note" hidden={!open}>
        {text}
      </div>
    </>
  );
}
