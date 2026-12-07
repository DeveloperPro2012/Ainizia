"use client";

import { useEffect } from "react";
import { ideaGate } from "@/lib/modules/path";
import type { ModuleDef } from "@/lib/modules/types";
import { useL } from "@/components/site/ui";
import { usePathProgress } from "./usePath";

// Blocco morbido: chi apre il Prodotto senza aver concluso la tappa 1 vede un avviso e
// puo' proseguire comunque. Chi ha concluso la tappa 1 va dritto al questionario.
export default function ProductGate({ def }: { def: ModuleDef }) {
  const l = useL();
  const progress = usePathProgress(def);
  const gate = progress ? ideaGate(progress.idea) : null;

  useEffect(() => {
    if (gate === "ok") window.location.replace("/questionario");
  }, [gate]);

  if (!gate || gate === "ok") {
    return (
      <div className="md-wrap">
        <p className="md-lead" role="status">
          {l({ it: "Un momento.", en: "One moment." })}
        </p>
      </div>
    );
  }

  return (
    <div className="md-wrap md-warn">
      <div className="md-card md-locked">
        <p className="md-kicker">{l({ it: "Tappa 6: Prodotto", en: "Step 6: Product" })}</p>
        <h1 className="md-title" role="alert">
          {gate === "none"
            ? l({ it: "L'idea non è ancora stata descritta e verificata", en: "The idea has not been described and verified yet" })
            : l({ it: "L'idea è stata descritta solo in parte", en: "The idea has only been described in part" })}
        </h1>
        <p className="md-lead">
          {l({
            it: "Il Prodotto è la tappa in cui si decide come costruire. Farlo senza aver chiarito l'idea comporta dei rischi:",
            en: "Product is the step where how to build is decided. Doing it before the idea is clear carries risks:",
          })}
        </p>
        <ul>
          <li>{l({ it: "si può costruire qualcosa che nessuno vuole o per cui nessuno paga;", en: "something nobody wants, or nobody pays for, may be built;" })}</li>
          <li>{l({ it: "tempo e denaro spesi sulla parte sbagliata;", en: "time and money may be spent on the wrong part;" })}</li>
          <li>{l({ it: "le ipotesi su cliente, prezzo e concorrenza restano non verificate.", en: "the hypotheses about customer, price and competition stay unverified." })}</li>
        </ul>
        <p className="md-small">{l({ it: "Non è un divieto: il percorso è consigliato, non obbligato.", en: "This is not a ban: the path is recommended, not mandatory." })}</p>
        <div className="md-actions">
          <a className="md-btn md-btn-fill" href="/percorso/idea">
            {l({ it: "Torna all'idea", en: "Back to the idea" })}
          </a>
          <a className="md-btn" href="/questionario">
            {l({ it: "Proseguire comunque", en: "Continue anyway" })}
          </a>
        </div>
      </div>
    </div>
  );
}
