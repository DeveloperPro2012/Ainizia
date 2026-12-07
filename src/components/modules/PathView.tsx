"use client";

import type { ModuleDef, Plan } from "@/lib/modules/types";
import { STAGES } from "@/lib/modules/path";
import { useL } from "@/components/site/ui";
import { usePathProgress } from "./usePath";

export default function PathView({ def, plan }: { def: ModuleDef; plan: Plan }) {
  const l = useL();
  const progress = usePathProgress(def);

  return (
    <div className="md-path">
      <p className="md-kicker">{l({ it: "Percorso consigliato", en: "Recommended path" })}</p>
      <h1 className="md-title">{l({ it: "Il mio percorso", en: "My path" })}</h1>
      <p className="md-lead">
        {l({
          it: "Le tappe nell'ordine consigliato. Nulla è bloccato: si può aprire qualsiasi tappa attiva, con un avviso se si salta un passaggio.",
          en: "The steps in the recommended order. Nothing is blocked: any active step can be opened, with a notice if a step is skipped.",
        })}
      </p>
      {plan === "free" && (
        <p className="md-note">
          {l({
            it: "Piano Free: nella tappa 1 è inclusa la sezione A e un'anteprima della scheda. Il resto è incluso nel piano Pro.",
            en: "Free plan: step 1 includes section A and a preview of the sheet. The rest is included in the Pro plan.",
          })}
        </p>
      )}

      <ol className="md-steps">
        {STAGES.map((s) => {
          const soon = s.status === "soon";
          const pct = s.id === "idea" ? progress?.idea : s.id === "product" ? progress?.product : undefined;
          return (
            <li key={s.id} className={soon ? "md-step soon" : s.id === "idea" ? "md-step active" : "md-step"}>
              <span className="md-step-num" aria-hidden>
                {s.n}
              </span>
              <div className="md-step-body">
                <strong>
                  <span className="md-small">{l({ it: "Tappa", en: "Step" })} {s.n}: </span>
                  {l(s.title)}
                </strong>
                <p>{l(s.desc)}</p>
              </div>
              <div className="md-step-side">
                {soon ? (
                  <span className="md-tag">{l({ it: "In arrivo", en: "Coming soon" })}</span>
                ) : (
                  <>
                    <a className={s.id === "idea" ? "md-btn md-btn-fill" : "md-btn"} href={s.href}>
                      {pct && pct > 0 ? l({ it: "Continua", en: "Continue" }) : l({ it: "Apri", en: "Open" })}
                    </a>
                    {pct !== undefined && (
                      <span className="md-pct">
                        {pct}% {l({ it: "completato", en: "complete" })}
                      </span>
                    )}
                  </>
                )}
              </div>
              {!soon && pct !== undefined && (
                <div className="md-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${l(s.title)}: ${pct}%`}>
                  <span style={{ width: `${pct}%` }} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
