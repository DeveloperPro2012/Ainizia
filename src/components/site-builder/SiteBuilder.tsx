"use client";

import { useRef, useState, useTransition } from "react";
import { loadVersionAction, publishSiteAction, unpublishSiteAction } from "@/app/actions/site-store";
import { PREVIEW_SANDBOX, withCsp } from "@/lib/site/html";
import { EDIT_COST, SITE_COST } from "@/lib/site/prompt";
import { RESULT_MARK } from "@/lib/site/sse";
import { DEFAULT_STYLE, MOODS, MOTIONS, cleanSlug, type SiteStyle } from "@/lib/site/style";
import type { Published, VersionMeta } from "@/lib/site/store";
import "../chat/chat.css";
import "./site-builder.css";

type Initial = { versions: VersionMeta[]; html: string | null; versionId: string | null; style: SiteStyle | null; published: Published | null };
type Phase = "style" | "working" | "ready";

const QUICK = ["Rendi il titolo più grande", "Cambia i colori, più contrasto", "Aggiungi una sezione con le domande frequenti", "Togli le animazioni più pesanti", "Rendi il testo più semplice e diretto"];

export default function SiteBuilder({
  project,
  ai,
  persist,
  publishEnabled,
  origin,
  initial,
}: {
  project: { id: string; name: string };
  ai: boolean;
  persist: boolean;
  publishEnabled: boolean;
  origin: string;
  initial: Initial;
}) {
  const [phase, setPhase] = useState<Phase>(initial.html ? "ready" : "style");
  const [style, setStyle] = useState<SiteStyle>(initial.style ?? DEFAULT_STYLE);
  const [html, setHtml] = useState<string | null>(initial.html);
  const [versionId, setVersionId] = useState<string | null>(initial.versionId);
  const [versions, setVersions] = useState<VersionMeta[]>(initial.versions);
  const [lines, setLines] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [instruction, setInstruction] = useState("");
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [published, setPublished] = useState<Published | null>(initial.published);
  const [slug, setSlug] = useState(initial.published?.slug ?? "");
  const [pending, start] = useTransition();
  const abort = useRef<AbortController | null>(null);
  const working = phase === "working";

  async function run(payload: Record<string, unknown>, back: Phase) {
    setError("");
    setNotice("");
    setLines(0);
    setPhase("working");
    const ctl = new AbortController();
    abort.current = ctl;
    try {
      const res = await fetch("/api/site/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ projectId: project.id, ...payload }), signal: ctl.signal });
      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setError(j.error ?? "Qualcosa non ha funzionato. Riprova.");
        return setPhase(back);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const cut = acc.indexOf(RESULT_MARK);
        setLines((cut >= 0 ? acc.slice(0, cut) : acc).split("\n").length);
      }
      const cut = acc.indexOf(RESULT_MARK);
      const result = cut >= 0 ? (JSON.parse(acc.slice(cut + RESULT_MARK.length)) as { ok: boolean; error?: string; html?: string; versionId?: string | null; version?: number | null; warnings?: string[] }) : null;
      if (!result?.ok || !result.html) {
        setError(result?.error ?? "La connessione si è interrotta. Riprova.");
        return setPhase(back);
      }
      setHtml(result.html);
      setVersionId(result.versionId ?? null);
      if (result.versionId && result.version) {
        const meta: VersionMeta = { id: result.versionId, version: result.version, note: typeof payload.instruction === "string" ? payload.instruction : "Prima versione", created_at: new Date().toISOString() };
        setVersions((v) => [meta, ...v].slice(0, 15));
      }
      setInstruction("");
      if (result.warnings?.length) setNotice("Ho tolto dal codice alcune parti non ammesse per sicurezza.");
      setPhase("ready");
    } catch (e) {
      if ((e as { name?: string }).name === "AbortError") return setPhase(back);
      setError("La connessione si è interrotta. Riprova.");
      setPhase(back);
    }
  }

  const build = () => run({ style }, html ? "ready" : "style");
  const edit = () => instruction.trim() && run({ instruction: instruction.trim(), baseVersion: versionId, baseHtml: persist ? undefined : html, style }, "ready");

  function openVersion(id: string) {
    if (id === versionId) return;
    start(async () => {
      const r = await loadVersionAction(project.id, id);
      if (r.ok) {
        setHtml(r.html);
        setVersionId(r.id);
      } else setError(r.error);
    });
  }

  function download() {
    if (!html) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = `${cleanSlug(slug) ?? "sito"}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function publish() {
    if (!versionId) return;
    setError("");
    start(async () => {
      const r = await publishSiteAction(project.id, versionId, slug);
      if (r.ok) setPublished({ slug: r.slug, title: "", active: true, published_at: new Date().toISOString() });
      else setError(r.error);
    });
  }

  function unpublish() {
    start(async () => {
      const r = await unpublishSiteAction(project.id);
      if (r.ok) setPublished(null);
      else setError(r.error);
    });
  }

  const choice = (name: "mood" | "motion", list: typeof MOODS) => (
    <div className="sb-choices" role="radiogroup">
      {list.map((c) => (
        <label key={c.id} className={style[name] === c.id ? "on" : ""}>
          <input type="radio" name={name} value={c.id} checked={style[name] === c.id} onChange={() => setStyle({ ...style, [name]: c.id })} />
          <strong>{c.label}</strong>
          <small>{c.hint}</small>
        </label>
      ))}
    </div>
  );

  const stylePanel = (
    <section className="sb-panel" aria-labelledby="sb-style-h">
      <h2 id="sb-style-h">Che sito vuoi?</h2>
      <p className="ch-muted">Scrivo il codice da zero a partire dalle risposte del tuo progetto. Qui scegli come deve sembrare.</p>
      <fieldset>
        <legend>Stile</legend>
        {choice("mood", MOODS)}
      </fieldset>
      <fieldset>
        <legend>Movimento</legend>
        {choice("motion", MOTIONS)}
      </fieldset>
      <label className="sb-field">
        <span>Un sito che ti piace, o un'idea (facoltativo)</span>
        <input value={style.reference} maxLength={300} onChange={(e) => setStyle({ ...style, reference: e.target.value })} placeholder="Per esempio: un negozio di dischi, o un poster del cinema anni '60" />
      </label>
      <label className="sb-field">
        <span>Altro che devo sapere (facoltativo)</span>
        <textarea value={style.notes} maxLength={500} rows={3} onChange={(e) => setStyle({ ...style, notes: e.target.value })} placeholder="Colori da usare o da evitare, cose da mettere in primo piano" />
      </label>
      <div className="sb-actions">
        <button type="button" className="ch-btn ch-btn-fill" disabled={!ai || working} onClick={build}>Costruisci il sito · {SITE_COST} messaggi</button>
        {html && <button type="button" className="ch-btn" onClick={() => setPhase("ready")}>Torna al sito attuale</button>}
      </div>
      {!ai && <p className="ch-error">L'agente non è ancora attivo.</p>}
    </section>
  );

  return (
    <div className="ch-page sb-page">
      <header className="ch-head">
        <div>
          <p className="ch-project-name">{project.name}</p>
          <h1>Il sito del progetto</h1>
        </div>
        <div className="ch-head-actions">
          <a className="ch-btn" href={`/progetti/${project.id}/percorso`}>Percorso</a>
          <a className="ch-btn" href={`/progetti/${project.id}`}>Apri il progetto</a>
        </div>
      </header>

      {!persist && <p className="ch-demo">Salvataggio disattivato: il sito resta solo in questa pagina e si perde se la chiudi. Scaricalo prima.</p>}
      {error && <p className="ch-error" role="alert">{error} {/limit|messaggi/i.test(error) && <a href="/prezzi">Passa a Pro</a>}</p>}
      {notice && <p className="ch-muted" role="status">{notice}</p>}

      {working && (
        <div className="sb-working" role="status" aria-live="polite">
          <strong>Sto scrivendo il codice</strong>
          <span>{lines > 1 ? `${lines} righe finora. ` : ""}Un sito intero richiede da uno a tre minuti. Non chiudere la pagina.</span>
          <span className="sb-track" aria-hidden="true"><b style={{ width: `${Math.min(95, Math.round(lines / 9))}%` }} /></span>
          <button type="button" className="ch-btn" onClick={() => abort.current?.abort()}>Annulla</button>
        </div>
      )}

      {phase === "style" && stylePanel}

      {phase === "ready" && html && (
        <div className="sb-grid">
          <div className="sb-preview">
            <div className="sb-bar">
              <div className="ch-tabs" role="group" aria-label="Dimensione dell'anteprima">
                <button type="button" className={device === "desktop" ? "on" : ""} onClick={() => setDevice("desktop")}>Computer</button>
                <button type="button" className={device === "phone" ? "on" : ""} onClick={() => setDevice("phone")}>Telefono</button>
              </div>
              <div className="ch-pkg-actions">
                <button type="button" className="ch-btn" onClick={download}>Scarica il file</button>
                <button type="button" className="ch-btn" onClick={() => setPhase("style")}>Cambia stile</button>
              </div>
            </div>
            <div className={`sb-stage ${device}`}>
              <iframe key={versionId ?? html.length} title="Anteprima del sito" sandbox={PREVIEW_SANDBOX} srcDoc={withCsp(html)} />
            </div>
          </div>

          <aside className="sb-side">
            <section className="sb-panel" aria-labelledby="sb-edit-h">
              <h2 id="sb-edit-h">Cosa vuoi cambiare?</h2>
              <label className="sb-field">
                <span className="ch-sr">Cosa vuoi cambiare</span>
                <textarea value={instruction} maxLength={600} rows={3} onChange={(e) => setInstruction(e.target.value)} placeholder="Scrivilo come lo diresti a una persona" />
              </label>
              <div className="ch-chips">
                {QUICK.map((q) => <button key={q} type="button" onClick={() => setInstruction(q)}>{q}</button>)}
              </div>
              <button type="button" className="ch-btn ch-btn-fill" disabled={!instruction.trim() || working} onClick={edit}>Applica · {EDIT_COST} messaggi</button>
            </section>

            {versions.length > 0 && (
              <section className="sb-panel" aria-labelledby="sb-ver-h">
                <h2 id="sb-ver-h">Versioni</h2>
                <ul className="sb-versions">
                  {versions.map((v) => (
                    <li key={v.id}>
                      <button type="button" aria-current={v.id === versionId} className={v.id === versionId ? "on" : ""} disabled={pending} onClick={() => openVersion(v.id)}>
                        <b>{v.version}</b>
                        <span>{v.note || "Versione"}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="ch-muted">Se una modifica non va bene, riapri la versione di prima. Ne tengo le ultime 15.</p>
              </section>
            )}

            {publishEnabled && persist && (
              <section className="sb-panel" aria-labelledby="sb-pub-h">
                <h2 id="sb-pub-h">Pubblica</h2>
                {published && (
                  <p className="ch-muted">
                    Online: <a href={`/s/${published.slug}`} target="_blank" rel="noopener noreferrer">{origin}/s/{published.slug}</a>
                  </p>
                )}
                <label className="sb-field">
                  <span>Indirizzo</span>
                  <span className="sb-slug"><i>{origin.replace(/^https?:\/\//, "")}/s/</i><input value={slug} maxLength={30} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder="il-mio-sito" autoCapitalize="none" autoCorrect="off" spellCheck={false} /></span>
                </label>
                <div className="sb-actions">
                  <button type="button" className="ch-btn ch-btn-fill" disabled={pending || !cleanSlug(slug) || !versionId} onClick={publish}>{published ? "Aggiorna con questa versione" : "Pubblica questa versione"}</button>
                  {published && <button type="button" className="ch-btn" disabled={pending} onClick={unpublish}>Ritira</button>}
                </div>
                <p className="ch-muted">Chi apre la pagina vede una scritta "Fatto con Ainizia" con il modo di segnalarla.</p>
              </section>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
