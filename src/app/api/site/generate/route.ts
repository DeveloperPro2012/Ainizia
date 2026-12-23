import { NextResponse } from "next/server";
import { briefFields } from "@/lib/chat/brief";
import { isSiteQuestionnaire, siteBriefFields } from "@/lib/site/questions";
import { MODELS, estimateCost } from "@/lib/chat/agent-core";
import { authorize, dbEnabled, giveBack, takeMessages } from "@/lib/chat/guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanStoredSheet } from "@/lib/chat/store-core";
import type { SheetField } from "@/lib/chat/types";
import { checkSiteHtml } from "@/lib/site/html";
import { EDIT_COST, SITE_COST, SITE_MAX_TOKENS, buildEditSystem, buildEditUser, buildSiteSystem, pickTwist, thinkingOff } from "@/lib/site/prompt";
import { RESULT_MARK, newStreamState, pushChunk } from "@/lib/site/sse";
import { getVersion, latestVersion, ownedProject, saveVersion, sitesReady } from "@/lib/site/store";
import { cleanStyle } from "@/lib/site/style";

export const runtime = "nodejs";
export const maxDuration = 300;

const enc = new TextEncoder();
const jsonError = (error: string, status: number, code?: string) => NextResponse.json({ error, code }, { status });

// Scrive il sito (o lo modifica) in streaming: il codice arriva a pezzi, in coda c'è il risultato.
// Costa SITE_COST messaggi per un sito nuovo, EDIT_COST per una modifica. Se qualcosa va storto si restituiscono.
export async function POST(request: Request) {
  const auth = await authorize();
  if (auth instanceof NextResponse) return auth;
  const { user, plan } = auth;

  const raw = await request.text();
  if (raw.length > 160_000) return jsonError("Richiesta troppo grande.", 413);
  let body: { projectId?: unknown; style?: unknown; instruction?: unknown; baseVersion?: unknown; baseHtml?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError("Richiesta non valida.", 400);
  }

  if (dbEnabled() && !(await sitesReady())) return jsonError("Questa funzione non è ancora attiva.", 503);
  const project = await ownedProject(user.id, body.projectId);
  if (!project) return jsonError("Progetto non trovato.", 404);

  const instruction = typeof body.instruction === "string" ? body.instruction.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, 600) : "";
  const edit = instruction.length > 0;
  let style = cleanStyle(body.style);
  let baseHtml = "";
  if (edit) {
    if (dbEnabled()) {
      const base = (body.baseVersion ? await getVersion(project.id, body.baseVersion) : null) ?? (await latestVersion(project.id));
      if (!base) return jsonError("Non c'è ancora un sito da modificare.", 400);
      baseHtml = base.html;
      style = base.style;
    } else {
      baseHtml = typeof body.baseHtml === "string" ? body.baseHtml.slice(0, 120_000) : "";
      if (!baseHtml) return jsonError("Non c'è ancora un sito da modificare.", 400);
    }
  }

  const cost = edit ? EDIT_COST : SITE_COST;
  const taken = await takeMessages(user.id, plan, cost);
  if (!taken.ok) return jsonError(`Servono ${cost} messaggi per ${edit ? "questa modifica" : "costruire il sito"}: non ne hai abbastanza questo mese.`, 429, "limit");

  let system: string;
  try {
    if (edit) system = buildEditSystem();
    else {
      // Quello che si è deciso con l'agente negli step, se c'è.
      let extra: SheetField[] = [];
      if (dbEnabled()) {
        const { data } = await createAdminClient().from("chat_conversations").select("step, sheet").eq("project_id", project.id);
        extra = (data ?? []).flatMap((r) => cleanStoredSheet(r.sheet).filter((f) => f.source === "chat")).slice(0, 40);
      }
      const brief = isSiteQuestionnaire(project.answers) ? siteBriefFields(project.answers) : briefFields(project.answers);
      system = buildSiteSystem(style, brief, extra, pickTwist(Math.floor(Math.random() * 1_000_000)), project.name);
    }
  } catch {
    giveBack(user.id, cost);
    return jsonError("Qualcosa non ha funzionato. Riprova.", 500);
  }

  const model = MODELS[plan];
  const upstreamAbort = new AbortController();
  const timer = setTimeout(() => upstreamAbort.abort(), 285_000);
  let upstream: Response;
  try {
    upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: SITE_MAX_TOKENS,
        stream: true,
        thinking: thinkingOff(model),
        system,
        messages: [{ role: "user", content: edit ? buildEditUser(baseHtml, instruction) : "Costruisci il sito." }],
      }),
      signal: upstreamAbort.signal,
    });
  } catch {
    clearTimeout(timer);
    giveBack(user.id, cost);
    return jsonError("Il server non risponde. Riprova tra poco.", 504);
  }
  if (!upstream.ok || !upstream.body) {
    clearTimeout(timer);
    giveBack(user.id, cost);
    console.error("site/generate: risposta non valida", upstream.status);
    return jsonError("Non sono riuscito a costruire il sito. Riprova.", 502);
  }

  const reader = upstream.body.getReader();
  const dec = new TextDecoder();
  const st = newStreamState();
  let cancelled = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const finish = (result: Record<string, unknown>) => {
        controller.enqueue(enc.encode(RESULT_MARK + JSON.stringify(result)));
        controller.close();
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const fresh = pushChunk(st, dec.decode(value, { stream: true }));
          if (fresh) controller.enqueue(enc.encode(fresh));
        }
      } catch {
        clearTimeout(timer);
        if (cancelled) return; // chiusa dall'utente: niente restituzione, il lavoro è già stato fatto
        giveBack(user.id, cost);
        return finish({ ok: false, error: "La connessione si è interrotta. Riprova." });
      }
      clearTimeout(timer);
      console.info("site/generate:", JSON.stringify({ user: user.id.slice(0, 8), plan, model, edit, in: st.input, out: st.output, stop: st.stop, usd: estimateCost(model, st.input, st.output) }));
      if (st.error) {
        giveBack(user.id, cost);
        return finish({ ok: false, error: "Il servizio è sovraccarico. Riprova tra poco." });
      }
      const checked = checkSiteHtml(st.text);
      if (!checked.ok) {
        giveBack(user.id, cost);
        const long = st.stop === "max_tokens";
        return finish({ ok: false, error: long ? "Il sito è venuto troppo lungo. Riprova: ti restituisco i messaggi." : `${checked.error} Riprova: ti restituisco i messaggi.` });
      }
      let saved: { id: string; version: number } | null = null;
      if (dbEnabled()) {
        saved = await saveVersion(user.id, project.id, checked.html, style, edit ? instruction : "Prima versione");
        if (!saved) {
          giveBack(user.id, cost);
          return finish({ ok: false, error: "Non sono riuscito a salvare il sito. Riprova." });
        }
      }
      finish({ ok: true, html: checked.html, versionId: saved?.id ?? null, version: saved?.version ?? null, warnings: checked.warnings, used: taken.used ?? null });
    },
    cancel() {
      // L'utente ha chiuso la pagina: si smette di leggere e di pagare.
      cancelled = true;
      clearTimeout(timer);
      upstreamAbort.abort();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" },
  });
}
