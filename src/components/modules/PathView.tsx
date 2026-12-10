"use client";

import type { Plan } from "@/lib/modules/types";
import { CHAT_LIMITS } from "@/lib/chat/limits";
import { STEPS } from "@/lib/chat/steps";
import { useL, useSite } from "@/components/site/ui";
import type { DashboardData } from "@/lib/dashboard";
import { useState } from "react";
import Onboarding from "./Onboarding";

function Icon({ children }: { children: React.ReactNode }) {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>;
}

const TYPE_LABEL: Record<string, { it: string; en: string }> = {
  idea: { it: "Idea", en: "Idea" },
  sito: { it: "Sito web", en: "Website" },
  webapp: { it: "Web app", en: "Web app" },
  ecom: { it: "E-commerce", en: "E-commerce" },
  mobile: { it: "App mobile", en: "Mobile app" },
  auto: { it: "Automazione", en: "Automation" },
  ext: { it: "Estensione", en: "Extension" },
};
const WEEKDAYS = { it: ["L", "M", "M", "G", "V", "S", "D"], en: ["M", "T", "W", "T", "F", "S", "S"] };

export default function PathView({ plan, data }: { plan: Plan; data: DashboardData }) {
  const l = useL();
  const { lang } = useSite();
  const [guide, setGuide] = useState(0);
  const usage = data.usage;
  const week = data.week;
  const maxDay = Math.max(1, ...week.flatMap((d) => [d.reports, d.projects]));
  const weekActivity = week.reduce((n, d) => n + d.reports + d.projects, 0);
  const last = data.lastProject;
  const lastType = last ? (TYPE_LABEL[last.productType] ?? { it: last.productType, en: last.productType }) : null;
  const lastDate = last ? new Date(last.updatedAt).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "long" }) : "";

  return (
    <div className="md-dashboard">
      <Onboarding signedIn={data.signedIn} seen={data.onboarded} openSignal={guide} />
      <header className="md-dashboard-head">
        <div>
          <h1>{data.name ? l({ it: `Ciao ${data.name}`, en: `Hi ${data.name}` }) : l({ it: "Ciao", en: "Hi" })}</h1>
          <p>{l({ it: "Ecco il punto da cui ripartire con i tuoi progetti.", en: "Here is where to pick up your projects." })}</p>
        </div>
        <div className="md-head-actions">
          <button type="button" className="md-dash-action" onClick={() => setGuide((n) => n + 1)}>{l({ it: "Guida", en: "Guide" })}</button>
          <a className="md-dash-action" href="/questionario">{l({ it: "Nuovo progetto", en: "New project" })}</a>
        </div>
      </header>

      <div className="md-widget-grid">
        <section className="md-widget md-widget-project md-widget-agent">
          <div className="md-widget-top"><span>{l({ it: "Il tuo agente", en: "Your agent" })}</span><Icon><path d="M4 5h16v11H9l-5 4z" /></Icon></div>
          <div className="md-project-body"><div><strong>{l({ it: "Porta avanti il progetto a parole", en: "Move the project forward in conversation" })}</strong><p>{l({ it: "Sette step, dal prodotto al pitch. In ognuno parli con l'agente e alla fine scarichi un PDF.", en: "Seven steps, from product to pitch. In each one you talk to the agent and download a PDF at the end." })}</p>{last && <p className="md-project-name">{l({ it: "Ultimo progetto", en: "Latest project" })}: {last.name}</p>}</div></div>
          <div className="md-widget-progress"><span>{l({ it: "Messaggi al mese", en: "Messages per month" })}</span><b>{CHAT_LIMITS[plan]}</b></div>
          <a className="md-dash-action md-dash-action-fill" href={last ? `/progetti/${last.id}/percorso` : "/questionario"}>{l({ it: "Apri il percorso", en: "Open the path" })}</a>
        </section>

        <section className="md-widget md-widget-activity">
          <div className="md-widget-top"><h2>{l({ it: "Attività del percorso", en: "Path activity" })}</h2><span>{l({ it: "Questa settimana", en: "This week" })}</span></div>
          <div className="md-activity-chart" role="img" aria-label={l({ it: "Report e progetti creati ogni giorno di questa settimana", en: "Reports and projects created each day this week" })}>
            {week.map((d) => (
              <span key={d.key} className={d.today ? "today" : ""} title={`${d.reports} ${l({ it: "report", en: "reports" })}, ${d.projects} ${l({ it: "progetti", en: "projects" })}`}>
                <i className="rep" style={{ "--bar": d.reports ? `${Math.max(8, (d.reports / maxDay) * 100)}%` : "2px" } as React.CSSProperties} />
                <i className="prj" style={{ "--bar": d.projects ? `${Math.max(8, (d.projects / maxDay) * 100)}%` : "2px" } as React.CSSProperties} />
              </span>
            ))}
          </div>
          <div className="md-chart-days" aria-hidden>{week.map((d, i) => <span key={d.key}>{WEEKDAYS[lang][i]}</span>)}</div>
          <div className="md-chart-key"><span><i className="mint" />{l({ it: "Report", en: "Reports" })}</span><span><i className="violet" />{l({ it: "Progetti creati", en: "Projects created" })}</span>{weekActivity === 0 && <span>{l({ it: "Nessuna attività questa settimana", en: "No activity this week" })}</span>}</div>
        </section>

        <section className="md-widget md-widget-calendar">
          <div className="md-widget-top"><h2>{l({ it: "Calendario", en: "Calendar" })}</h2><span>{l({ it: "Questa settimana", en: "This week" })}</span></div>
          <div className="md-calendar-days" aria-label={l({ it: "Settimana corrente", en: "Current week" })}>
            {week.map((d, i) => <span key={d.key} className={`${d.today ? "today" : ""} ${d.reports + d.projects > 0 ? "has" : ""}`} aria-current={d.today ? "date" : undefined}><small>{WEEKDAYS[lang][i]}</small><b>{d.day}</b></span>)}
          </div>
          <p>{weekActivity > 0 ? l({ it: `${weekActivity} attività questa settimana. I giorni con un puntino hanno un report o un progetto.`, en: `${weekActivity} activities this week. Days with a dot have a report or a project.` }) : l({ it: "Nessuna attività questa settimana. Il primo report o progetto comparirà qui.", en: "No activity this week. Your first report or project will show up here." })}</p>
        </section>

        <section className="md-widget md-widget-usage">
          <div className="md-widget-top"><span>{l({ it: "Utilizzo", en: "Usage" })}</span><Icon><path d="M4 19V9M10 19V5M16 19v-7M22 19V3" /></Icon></div>
          {usage ? (
            <>
              <strong>{plan === "pro" ? usage.reports : `${usage.reports} / ${usage.maxReports}`}</strong>
              <p>{plan === "pro" ? l({ it: "report questo mese, senza limiti pratici", en: "reports this month, no practical limit" }) : l({ it: "report usati questo mese", en: "reports used this month" })}</p>
              <p>{plan === "pro" ? `${usage.projects} ${l({ it: "progetti salvati", en: "saved projects" })}` : `${usage.projects} / ${usage.maxProjects} ${l({ it: "progetti salvati", en: "saved projects" })}`}</p>
            </>
          ) : (
            <p>{l({ it: "Accedi per vedere l'uso del tuo piano.", en: "Log in to see your plan usage." })}</p>
          )}
          <a href={plan === "pro" ? "/abbonamento" : "/prezzi"}>{plan === "pro" ? l({ it: "Gestisci abbonamento", en: "Manage subscription" }) : l({ it: "Passa a Pro", en: "Upgrade to Pro" })}</a>
        </section>

        <section className="md-widget md-widget-time">
          <div className="md-widget-top"><h2>{l({ it: "Ultimo progetto", en: "Latest project" })}</h2><Icon><path d="M4 7h6l2 2h8v9H4z" /></Icon></div>
          {last && lastType ? (
            <>
              <strong className="md-last-name">{last.name}</strong>
              <p>{l(lastType)} · {l({ it: "aggiornato il", en: "updated" })} {lastDate}</p>
              <a href={`/progetti/${last.id}`}>{l({ it: "Apri il progetto", en: "Open project" })}</a>
            </>
          ) : (
            <>
              <p>{data.signedIn ? l({ it: "Nessun progetto ancora. Il primo che crei compare qui.", en: "No projects yet. The first one you create shows up here." }) : l({ it: "Accedi per vedere i tuoi progetti.", en: "Log in to see your projects." })}</p>
              <a href={data.signedIn ? "/questionario" : "/login?next=/percorso"}>{data.signedIn ? l({ it: "Nuovo progetto", en: "New project" }) : l({ it: "Accedi", en: "Log in" })}</a>
            </>
          )}
        </section>


        <section className="md-widget md-widget-stages">
          <div className="md-widget-top"><h2>{l({ it: "I tuoi step", en: "Your steps" })}</h2><span>{l({ it: "Ordine consigliato, puoi aprirli come vuoi", en: "Suggested order, open them as you like" })}</span></div>
          <ol className="md-stage-grid">
            {STEPS.map((st) => (
              <li key={st.id}>
                <span className="md-stage-number">{st.order}</span>
                <strong>{st.title}</strong>
                <a href={last ? `/progetti/${last.id}/percorso/${st.id}` : "/questionario"}>{l({ it: "Apri", en: "Open" })}</a>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
