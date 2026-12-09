"use client";

import { useState } from "react";
import { saveProjectAction } from "@/app/actions/projects";
import { LIMIT_MSG } from "@/components/account/limits";
import { useL } from "@/components/site/ui";
import type { Answers } from "@/lib/questions";
import type { Plan } from "@/lib/report";

export type PackageData = { name: string; summary: string; document: string; technical: string };

export default function PackageView({ data, answers, plan, onBack }: { data: PackageData; answers: Answers; plan: Plan; onBack: () => void }) {
  const l = useL();
  const [tab, setTab] = useState<"doc" | "tech">("doc");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const full = `${data.document}\n\n---\n\n${data.technical}`;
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

  function download() {
    const url = URL.createObjectURL(new Blob([full], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "progetto"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function save() {
    setError("");
    setBusy(true);
    try {
      const res = await saveProjectAction({ ...answers, idea: data.summary }, data.document, data.name);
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
          <p>{l({ it: "Il pacchetto del tuo progetto", en: "Your project package" })}</p>
        </div>
        <div className="ch-head-actions">
          <button type="button" className="ch-btn" onClick={onBack}>{l({ it: "Torna alla chat", en: "Back to chat" })}</button>
        </div>
      </header>

      <div className="ch-pkg-bar">
        <div className="ch-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "doc"} className={tab === "doc" ? "on" : ""} onClick={() => setTab("doc")}>{l({ it: "Documento del progetto", en: "Project document" })}</button>
          <button type="button" role="tab" aria-selected={tab === "tech"} className={tab === "tech" ? "on" : ""} onClick={() => setTab("tech")}>{l({ it: "Stack e prompt", en: "Stack and prompts" })}</button>
        </div>
        <div className="ch-pkg-actions">
          <button type="button" className="ch-btn" onClick={copy}>{copied ? l({ it: "Copiato", en: "Copied" }) : l({ it: "Copia tutto", en: "Copy all" })}</button>
          <button type="button" className="ch-btn" onClick={download}>{l({ it: "Scarica .md", en: "Download .md" })}</button>
          <button type="button" className="ch-btn ch-btn-fill" onClick={save} disabled={busy}>{busy ? l({ it: "Salvo", en: "Saving" }) : l({ it: "Salva nei miei progetti", en: "Save to my projects" })}</button>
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
