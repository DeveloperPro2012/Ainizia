"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProjectAction, renameProjectAction, restartFromAction } from "@/app/actions/projects";
import { useL, useSite } from "@/components/site/ui";
import { fmtDate, typeName } from "./fmt";
import { LIMIT_MSG } from "./limits";
import AccountNav from "./AccountNav";

type P = { id: string; name: string; product_type: string; updated_at: string };

export default function ProjectsList({ projects }: { projects: P[] }) {
  const l = useL();
  const { lang } = useSite();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) {
    setError("");
    start(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error ?? "");
      else {
        after?.();
        router.refresh();
      }
    });
  }

  function restart(id: string) {
    setError("");
    start(async () => {
      const res = await restartFromAction(id);
      if (!res.ok) setError(res.code ? l(LIMIT_MSG[res.code]) : res.error);
      else router.push(`/progetti/${res.id}/modifica`);
    });
  }

  return (
    <div className="lp-frame ac-page ac-projects">
      <AccountNav />
      <div className="ac-head">
        <h1 className="lp-h2">{l({ it: "I miei progetti", en: "My projects" })}</h1>
        <a className="lp-pill lp-pill-fill" href="/questionario">{l({ it: "Nuovo progetto", en: "New project" })}</a>
      </div>
      {error && <p className="ac-err" role="alert">{error}</p>}

      {projects.length === 0 ? (
        <div className="ac-empty">
          <img className="ac-empty-mascot" src="/ainizia-mascot-v2.png" alt="" />
          <p>{l({ it: "Non hai ancora progetti salvati.", en: "You have no saved projects yet." })}</p>
          <a className="lp-pill lp-pill-fill" href="/questionario">{l({ it: "Compila il questionario", en: "Fill in the questionnaire" })}</a>
        </div>
      ) : (
        <ul className="ac-list">
          {projects.map((p) => (
            <li key={p.id} className="ac-item">
              <div className="ac-item-main">
                {renaming === p.id ? (
                  <form
                    className="ac-rename"
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(() => renameProjectAction(p.id, draft), () => setRenaming(null));
                    }}
                  >
                    <input value={draft} maxLength={120} autoFocus onChange={(e) => setDraft(e.target.value)} aria-label={l({ it: "Nome del progetto", en: "Project name" })} />
                    <button type="submit" className="lp-pill lp-pill-fill" disabled={pending}>{l({ it: "Salva", en: "Save" })}</button>
                    <button type="button" className="lp-pill" onClick={() => setRenaming(null)}>{l({ it: "Annulla", en: "Cancel" })}</button>
                  </form>
                ) : (
                  <a className="ac-name" href={`/progetti/${p.id}`}>{p.name}</a>
                )}
                <p className="ac-muted">
                  {typeName(p.product_type)} · {l({ it: "modificato il", en: "edited" })} {fmtDate(p.updated_at, lang)}
                </p>
              </div>

              {deleting === p.id ? (
                <div className="ac-confirm" role="alertdialog" aria-label={l({ it: "Conferma eliminazione", en: "Confirm deletion" })}>
                  <p>
                    {l({
                      it: "Eliminare questo progetto? Si cancellano anche tutti i suoi report. Non si può annullare.",
                      en: "Delete this project? All its reports are deleted too. This cannot be undone.",
                    })}
                  </p>
                  <div className="ac-row">
                    <button type="button" className="ac-danger" disabled={pending} onClick={() => run(() => deleteProjectAction(p.id), () => setDeleting(null))}>
                      {l({ it: "Sì, elimina", en: "Yes, delete" })}
                    </button>
                    <button type="button" className="lp-pill" onClick={() => setDeleting(null)}>{l({ it: "Annulla", en: "Cancel" })}</button>
                  </div>
                </div>
              ) : (
                <div className="ac-row">
                  <a className="lp-pill" href={`/progetti/${p.id}`}>{l({ it: "Apri", en: "Open" })}</a>
                  <button type="button" className="lp-pill" onClick={() => { setRenaming(p.id); setDraft(p.name); }}>{l({ it: "Rinomina", en: "Rename" })}</button>
                  <button
                    type="button"
                    className="lp-pill"
                    disabled={pending}
                    onClick={() => restart(p.id)}
                    title={l({ it: "Crea un nuovo progetto con le stesse risposte", en: "Create a new project with the same answers" })}
                  >
                    {l({ it: "Ripartire da qui", en: "Start from this" })}
                  </button>
                  <button type="button" className="lp-pill" onClick={() => setDeleting(p.id)}>{l({ it: "Elimina", en: "Delete" })}</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
