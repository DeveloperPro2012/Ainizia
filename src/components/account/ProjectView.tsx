"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProjectAction, renameProjectAction, restartFromAction } from "@/app/actions/projects";
import { useL, useSite } from "@/components/site/ui";
import { fmtDate, typeName } from "./fmt";
import { LIMIT_MSG } from "./limits";
import AccountNav from "./AccountNav";

type Project = { id: string; name: string; product_type: string; created_at: string; updated_at: string };
type Rep = { id: string; created_at: string; markdown: string };

function Copy({ text }: { text: string }) {
  const l = useL();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="lp-pill lp-pill-fill"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const t = document.createElement("textarea");
          t.value = text;
          document.body.appendChild(t);
          t.select();
          document.execCommand("copy");
          t.remove();
        }
        setDone(true);
        window.setTimeout(() => setDone(false), 1800);
      }}
    >
      {done ? l({ it: "Copiato", en: "Copied" }) : l({ it: "Copia il report", en: "Copy the report" })}
    </button>
  );
}

export default function ProjectView({ project, reports, plan }: { project: Project; reports: Rep[]; plan: string }) {
  const l = useL();
  const { lang } = useSite();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(project.name);
  const [deleting, setDeleting] = useState(false);
  const [openId, setOpenId] = useState<string | null>(reports[0]?.id ?? null);
  const [error, setError] = useState("");

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) {
    setError("");
    start(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error ?? "");
      else after?.();
    });
  }

  function restart() {
    setError("");
    start(async () => {
      const res = await restartFromAction(project.id);
      if (!res.ok) setError(res.code ? l(LIMIT_MSG[res.code]) : res.error);
      else router.push(`/progetti/${res.id}/modifica`);
    });
  }

  return (
    <div className="lp-frame ac-page ac-project-view">
      <AccountNav />
      <p className="ac-crumb"><a href="/progetti">← {l({ it: "I miei progetti", en: "My projects" })}</a></p>

      <div className="ac-head">
        {renaming ? (
          <form
            className="ac-rename"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => renameProjectAction(project.id, name), () => { setRenaming(false); router.refresh(); });
            }}
          >
            <input value={name} maxLength={120} autoFocus onChange={(e) => setName(e.target.value)} aria-label={l({ it: "Nome del progetto", en: "Project name" })} />
            <button type="submit" className="lp-pill lp-pill-fill" disabled={pending}>{l({ it: "Salva", en: "Save" })}</button>
            <button type="button" className="lp-pill" onClick={() => { setRenaming(false); setName(project.name); }}>{l({ it: "Annulla", en: "Cancel" })}</button>
          </form>
        ) : (
          <h1 className="lp-h2">{project.name}</h1>
        )}
      </div>
      <p className="ac-muted ac-project-meta">
        {typeName(project.product_type)} · {l({ it: "creato il", en: "created" })} {fmtDate(project.created_at, lang)} · {l({ it: "modificato il", en: "edited" })} {fmtDate(project.updated_at, lang)}
      </p>
      {error && <p className="ac-err" role="alert">{error}</p>}

      {deleting ? (
        <div className="ac-confirm" role="alertdialog" aria-label={l({ it: "Conferma eliminazione", en: "Confirm deletion" })}>
          <p>
            {l({
              it: "Eliminare questo progetto? Si cancellano anche tutti i suoi report. Non si può annullare.",
              en: "Delete this project? All its reports are deleted too. This cannot be undone.",
            })}
          </p>
          <div className="ac-row">
            <button type="button" className="ac-danger" disabled={pending} onClick={() => run(() => deleteProjectAction(project.id), () => router.replace("/progetti"))}>
              {l({ it: "Sì, elimina", en: "Yes, delete" })}
            </button>
            <button type="button" className="lp-pill" onClick={() => setDeleting(false)}>{l({ it: "Annulla", en: "Cancel" })}</button>
          </div>
        </div>
      ) : (
        <div className="ac-row ac-actions">
          <a className="lp-pill lp-pill-fill" href={`/progetti/${project.id}/percorso`}>{l({ it: "Percorso con l'agente", en: "Path with the agent" })}</a>
          <a className="lp-pill" href={`/progetti/${project.id}/sito`}>{l({ it: "Costruisci il sito", en: "Build the site" })}</a>
          <a className="lp-pill" href={`/progetti/${project.id}/modifica`}>{l({ it: "Modifica le risposte e rigenera", en: "Edit answers and regenerate" })}</a>
          <button type="button" className="lp-pill" onClick={() => setRenaming(true)}>{l({ it: "Rinomina", en: "Rename" })}</button>
          <button
            type="button"
            className="lp-pill"
            disabled={pending}
            onClick={restart}
          >
            {l({ it: "Ripartire da qui", en: "Start from this" })}
          </button>
          <button type="button" className="lp-pill" onClick={() => setDeleting(true)}>{l({ it: "Elimina", en: "Delete" })}</button>
        </div>
      )}

      <h2 className="ac-h3">{l({ it: "Storico dei report", en: "Report history" })}</h2>
      {reports.length === 0 ? (
        <p className="ac-muted">
          {l({ it: "Nessun report ancora. Modifica le risposte e genera il primo.", en: "No reports yet. Edit the answers and generate the first one." })}
        </p>
      ) : (
        <ol className="ac-list">
          {reports.map((r, i) => {
            const open = openId === r.id;
            return (
              <li key={r.id} className="ac-item ac-report">
                <div className="ac-report-head">
                  <strong>
                    {l({ it: "Versione", en: "Version" })} {reports.length - i}
                    {i === 0 ? ` · ${l({ it: "ultima", en: "latest" })}` : ""}
                  </strong>
                  <span className="ac-muted">{fmtDate(r.created_at, lang, true)}</span>
                  <button type="button" className="lp-pill" aria-expanded={open} onClick={() => setOpenId(open ? null : r.id)}>
                    {open ? l({ it: "Chiudi", en: "Close" }) : l({ it: "Apri", en: "Open" })}
                  </button>
                </div>
                {open && (
                  <>
                    <div className="ac-row">
                      <Copy text={r.markdown} />
                      {plan === "free" ? (
                        <a className="lp-pill" href="/prezzi" title={l({ it: "Il download come file è incluso in Pro", en: "Downloading as a file is included in Pro" })}>
                          {l({ it: "Scarica .md (con Pro)", en: "Download .md (with Pro)" })}
                        </a>
                      ) : (
                        <a className="lp-pill" href={`/api/reports/${r.id}/download`}>
                          {l({ it: "Scarica .md", en: "Download .md" })}
                        </a>
                      )}
                    </div>
                    <pre className="ac-md">{r.markdown}</pre>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
