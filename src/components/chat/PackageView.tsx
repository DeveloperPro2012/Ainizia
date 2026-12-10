"use client";

import { useState } from "react";
import { savePackageToProjectAction } from "@/app/actions/projects";
import { saveDocumentAction } from "@/app/actions/chat-store";
import { LIMIT_MSG } from "@/components/account/limits";
import { useL } from "@/components/site/ui";
import type { Answers } from "@/lib/questions";
import type { Plan } from "@/lib/report";
import type { StepDef } from "@/lib/chat/steps";

export type PackageData = { name: string; summary: string; document: string; technical: string };

export default function PackageView({ data, answers, projectId, plan, step, onBack }: { data: PackageData; answers: Answers; projectId: string; plan: Plan; step: StepDef; onBack: () => void }) {
  const l = useL();
  const [tab, setTab] = useState<"doc" | "tech">("doc");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  const full = data.technical ? `${data.document}\n\n---\n\n${data.technical}` : data.document;
  const shown = tab === "doc" ? data.document : data.technical;

  async function copy() {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(l({ it: "Non riesco a copiare. Seleziona il testo e copialo a mano.", en: "Could not copy. Select the text and copy it by hand." }));
    }
  }

  async function downloadPdf() {
    setError("");
    setPdfBusy(true);
    try {
      const { buildPdf } = await import("@/lib/pdf/render");
      const blob = await buildPdf({ name: data.name, document: data.document, technical: data.technical, subtitle: step.title });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "progetto"}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(l({ it: "Non sono riuscito a creare il PDF. Riprova.", en: "Could not create the PDF. Try again." }));
    } finally {
      setPdfBusy(false);
    }
  }

  async function saveDoc() {
    setError("");
    setBusy(true);
    try {
      const res = await saveDocumentAction(projectId, step.id, { name: data.name, document: data.document, technical: data.technical });
      if (res.ok) {
        window.location.assign("/documenti");
        return;
      }
      setError("off" in res && res.off
        ? l({ it: "Il salvataggio nell'account non è ancora attivo. Scarica il PDF per tenerlo.", en: "Saving to your account is not active yet. Download the PDF to keep it." })
        : "error" in res ? res.error : l({ it: "Non sono riuscito a salvare. Riprova.", en: "Could not save. Try again." }));
    } catch {
      setError(l({ it: "Il server non risponde. Riprova.", en: "The server is not responding. Try again." }));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setError("");
    setBusy(true);
    try {
      const res = await savePackageToProjectAction(projectId, data.document, data.name, data.summary);
      if (!res.ok) {
        setError(res.code ? l(LIMIT_MSG[res.code]) : res.error);
        return;
      }
      window.location.assign(`/progetti/${res.id}`);
    } catch {
      setError(l({ it: "Il server non risponde. Riprova.", en: "The server is not responding. Try again." }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ch-page ch-pkg">
      <header className="ch-head">
        <div>
          <h1>{data.name}</h1>
          <p>{step.title}</p>
        </div>
        <div className="ch-head-actions">
          <button type="button" className="ch-btn" onClick={onBack}>{l({ it: "Torna alla chat", en: "Back to chat" })}</button>
        </div>
      </header>

      <div className="ch-pkg-bar">
        {data.technical ? <div className="ch-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "doc"} className={tab === "doc" ? "on" : ""} onClick={() => setTab("doc")}>{l({ it: "Documento del progetto", en: "Project document" })}</button>
          <button type="button" role="tab" aria-selected={tab === "tech"} className={tab === "tech" ? "on" : ""} onClick={() => setTab("tech")}>{l({ it: "Stack e prompt", en: "Stack and prompts" })}</button>
        </div> : <span />}
        <div className="ch-pkg-actions">
          <button type="button" className="ch-btn" onClick={copy}>{copied ? l({ it: "Copiato", en: "Copied" }) : l({ it: "Copia il testo", en: "Copy the text" })}</button>
          <button type="button" className="ch-btn ch-btn-fill" onClick={downloadPdf} disabled={pdfBusy}>{pdfBusy ? l({ it: "Creo il PDF", en: "Creating PDF" }) : l({ it: "Scarica il PDF", en: "Download PDF" })}</button>
          {!step.technical && <button type="button" className="ch-btn" onClick={saveDoc} disabled={busy}>{busy ? l({ it: "Salvo", en: "Saving" }) : l({ it: "Salva tra i documenti", en: "Save to documents" })}</button>}
          {step.technical && <button type="button" className="ch-btn" onClick={save} disabled={busy}>{busy ? l({ it: "Salvo", en: "Saving" }) : l({ it: "Salva nei miei progetti", en: "Save to my projects" })}</button>}
        </div>
      </div>

      {error && <p className="ch-error" role="alert">{error}</p>}
      {tab === "tech" && plan === "free" && (
        <p className="ch-demo" role="note">{l({ it: "Con il piano Free vedi solo il primo prompt a passi. Il Pro li sblocca tutti.", en: "On the Free plan you only see the first step prompt. Pro unlocks them all." })}</p>
      )}
      <pre className="ch-md" tabIndex={0}>{shown}</pre>
      <p className="ch-muted">{l({ it: "Scritto da un'intelligenza artificiale a partire dalle tue risposte: rivedilo prima di usarlo.", en: "Written by an AI from your answers: review it before using it." })}</p>
    </div>
  );
}
