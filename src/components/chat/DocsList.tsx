"use client";

import { useState } from "react";
import { deleteDocumentAction, type DocRow } from "@/app/actions/chat-store";
import { useL } from "@/components/site/ui";
import { getStep } from "@/lib/chat/steps";
import "./chat.css";

export default function DocsList({ docs: initial, off, failed }: { docs: DocRow[]; off: boolean; failed: boolean }) {
  const l = useL();
  const [docs, setDocs] = useState(initial);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function pdf(d: DocRow) {
    setError("");
    setBusy(d.id);
    try {
      const { buildPdf } = await import("@/lib/pdf/render");
      const blob = await buildPdf({ name: d.name, document: d.document, technical: d.technical, subtitle: getStep(d.step)?.title });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${d.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "documento"}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(l({ it: "Non sono riuscito a creare il PDF.", en: "Could not create the PDF." }));
    } finally {
      setBusy(null);
    }
  }

  async function remove(d: DocRow) {
    setBusy(d.id);
    const r = await deleteDocumentAction(d.id);
    setBusy(null);
    setConfirm(null);
    if (r.ok) setDocs((cur) => cur.filter((x) => x.id !== d.id));
    else setError(l({ it: "Non sono riuscito a cancellare. Riprova.", en: "Could not delete. Try again." }));
  }

  return (
    <div className="ch-page">
      <header className="ch-head">
        <div>
          <h1>{l({ it: "I tuoi documenti", en: "Your documents" })}</h1>
          <p>{l({ it: "I PDF prodotti dagli step del percorso.", en: "The PDFs produced by the path steps." })}</p>
        </div>
        <a className="ch-btn ch-btn-fill" href="/chat">{l({ it: "Vai al percorso", en: "Go to the path" })}</a>
      </header>
      {off && <p className="ch-demo" role="note">{l({ it: "Il salvataggio nell'account non è ancora attivo: per ora i documenti si scaricano in PDF dal termine di ogni step.", en: "Saving to your account is not active yet: for now documents are downloaded as PDF at the end of each step." })}</p>}
      {failed && <p className="ch-error" role="alert">{l({ it: "Non riesco a caricare i documenti. Riprova.", en: "Could not load the documents. Try again." })}</p>}
      {error && <p className="ch-error" role="alert">{error}</p>}
      {!off && !failed && docs.length === 0 && <p className="ch-muted">{l({ it: "Nessun documento ancora. Alla fine di uno step, «Salva tra i documenti» lo mette qui.", en: "No documents yet. At the end of a step, “Save to documents” puts it here." })}</p>}
      <ul className="ch-docs">
        {docs.map((d) => (
          <li key={d.id}>
            <div>
              <strong>{d.name}</strong>
              <small>{d.project_name ? `${d.project_name} · ` : ""}{getStep(d.step)?.title ?? d.step} · {new Date(d.created_at).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}</small>
            </div>
            <div className="ch-pkg-actions">
              <button type="button" className="ch-btn ch-btn-fill" onClick={() => pdf(d)} disabled={busy === d.id}>{busy === d.id ? l({ it: "Un momento", en: "One moment" }) : l({ it: "Scarica il PDF", en: "Download PDF" })}</button>
              {confirm === d.id ? (
                <>
                  <button type="button" className="ch-btn" onClick={() => remove(d)} disabled={busy === d.id}>{l({ it: "Sì, cancella", en: "Yes, delete" })}</button>
                  <button type="button" className="ch-btn" onClick={() => setConfirm(null)}>{l({ it: "Annulla", en: "Cancel" })}</button>
                </>
              ) : (
                <button type="button" className="ch-btn" onClick={() => setConfirm(d.id)}>{l({ it: "Cancella", en: "Delete" })}</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
