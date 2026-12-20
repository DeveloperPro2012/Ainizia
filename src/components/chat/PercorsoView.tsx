"use client";

import { useL } from "@/components/site/ui";
import { STEPS } from "@/lib/chat/steps";
import "./chat.css";

type Progress = { step: string; fields: number; messages: number; updated: string };

// Pagina del percorso di un progetto: i sette step con lo stato di ognuno.
export default function PercorsoView({ project, projects, progress }: { project: { id: string; name: string }; projects: { id: string; name: string }[]; progress: Progress[] }) {
  const l = useL();
  const by = new Map(progress.map((p) => [p.step, p]));
  return (
    <div className="ch-page">
      <header className="ch-head">
        <div>
          {projects.length > 1 ? (
            <label className="ch-project">
              <span>{l({ it: "Progetto", en: "Project" })}</span>
              <select value={project.id} onChange={(e) => window.location.assign(`/progetti/${e.target.value}/percorso`)}>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          ) : (
            <p className="ch-project-name">{project.name}</p>
          )}
          <h1>{l({ it: "Il percorso del progetto", en: "The project path" })}</h1>
          <p>{l({ it: "Sette step, dal prodotto al pitch. Puoi aprirli nell'ordine che vuoi: quello consigliato parte dal Prodotto.", en: "Seven steps, from product to pitch. Open them in any order: the suggested one starts with Product." })}</p>
        </div>
        <div className="ch-head-actions">
          <a className="ch-btn ch-btn-fill" href={`/progetti/${project.id}/sito`}>{l({ it: "Costruisci il sito", en: "Build the site" })}</a>
          <a className="ch-btn" href={`/progetti/${project.id}`}>{l({ it: "Apri il progetto", en: "Open the project" })}</a>
          <a className="ch-btn" href="/questionario">{l({ it: "Nuovo progetto", en: "New project" })}</a>
        </div>
      </header>
      <ul className="ch-docs">
        {STEPS.map((st) => {
          const p = by.get(st.id);
          const status = !p ? l({ it: "Da iniziare", en: "Not started" }) : l({ it: `In corso · ${p.fields} voci nella scheda`, en: `In progress · ${p.fields} sheet entries` });
          return (
            <li key={st.id}>
              <div>
                <strong>{st.order}. {st.title}</strong>
                <small>{st.desc} · {status}</small>
              </div>
              <div className="ch-pkg-actions">
                <a className="ch-btn ch-btn-fill" href={`/progetti/${project.id}/percorso/${st.id}`}>{p ? l({ it: "Continua", en: "Continue" }) : l({ it: "Inizia", en: "Start" })}</a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
