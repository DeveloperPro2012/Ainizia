import { NextResponse } from "next/server";
import { briefFields } from "@/lib/chat/brief";
import { MAX_REPLY_TOKENS, MODELS, TOOL, buildSystem, cleanContext, cleanHistory, estimateCost, parseReply } from "@/lib/chat/agent-core";
import { DEFAULT_STEP, getStep } from "@/lib/chat/steps";
import { authorize, giveBack, takeMessages } from "@/lib/chat/guard";
import type { SheetField } from "@/lib/chat/types";

export const runtime = "nodejs";

// Percorso server dell'agente. Spento (503) finché CHAT_AI_ENABLED non è "true" e manca la chiave.
// Ordine: accesso, verifica del dispositivo, consenso, piano e limite mensile, poi la chiamata ad
// Anthropic. La chiave resta qui, mai nel browser.
export async function POST(request: Request) {
  const auth = await authorize();
  if (auth instanceof NextResponse) return auth;
  const { user, plan } = auth;

  const raw = await request.text();
  if (raw.length > 64_000) return NextResponse.json({ error: "Richiesta troppo grande." }, { status: 413 });
  let body: { messages?: unknown; answers?: unknown; sheet?: unknown; step?: unknown; context?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }
  const step = getStep(body.step ?? DEFAULT_STEP);
  if (!step) return NextResponse.json({ error: "Step non valido." }, { status: 400 });
  const turns = cleanHistory(body.messages);
  if (!turns.length || turns[turns.length - 1].role !== "user") return NextResponse.json({ error: "Messaggio mancante." }, { status: 400 });

  const answers = body.answers && typeof body.answers === "object" ? (body.answers as Record<string, string | string[] | undefined>) : {};
  const sheetIn: SheetField[] = Array.isArray(body.sheet)
    ? (body.sheet as SheetField[])
        .filter((f) => f && f.source === "chat" && typeof f.label === "string" && typeof f.value === "string")
        .slice(0, 30)
    : [];

  const taken = await takeMessages(user.id, plan, 1);
  if (!taken.ok) return NextResponse.json({ error: "Messaggi del mese finiti.", code: "limit" }, { status: 429 });

  const model = MODELS[plan];
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: MAX_REPLY_TOKENS,
        system: buildSystem(step, step.needsBrief ? briefFields(answers) : [], sheetIn, cleanContext(body.context, step.id)),
        messages: turns,
        tools: [TOOL],
        tool_choice: { type: "auto" },
      }),
      signal: AbortSignal.timeout(45_000),
    });
    const j = (await res.json().catch(() => ({}))) as { content?: unknown; stop_reason?: string; usage?: { input_tokens?: number; output_tokens?: number }; error?: { message?: string } };
    if (!res.ok) {
      giveBack(user.id, 1);
      console.error("chat: Anthropic ha risposto", res.status, j.error?.message ?? "");
      return NextResponse.json({ error: "L'agente non è raggiungibile in questo momento. Riprova." }, { status: 502 });
    }
    const parsed = parseReply(j.content, step.needsBrief);
    // Se il modello ha aggiornato la scheda ma non ha scritto testo, l'utente riceve un invito a continuare
    // (la scheda è già a posto) invece di un errore.
    if (!parsed.text && parsed.sheet.length) parsed.text = "Ho aggiornato la scheda con quello che mi hai detto. Vuoi aggiungere altro o passiamo alla voce successiva?";
    if (!parsed.text) {
      console.error("chat: risposta senza testo", j.stop_reason ?? "");
      giveBack(user.id, 1);
      return NextResponse.json({ error: "L'agente non ha risposto. Riprova." }, { status: 502 });
    }
    const inTok = j.usage?.input_tokens ?? 0;
    const outTok = j.usage?.output_tokens ?? 0;
    // Registro dei costi (per ora nel log del server; con il database va in chat_usage).
    console.info("chat:", JSON.stringify({ user: user.id.slice(0, 8), plan, model, stop: j.stop_reason, in: inTok, out: outTok, usd: estimateCost(model, inTok, outTok) }));
    return NextResponse.json({ ...parsed, used: taken.used });
  } catch {
    giveBack(user.id, 1);
    return NextResponse.json({ error: "L'agente non risponde. Riprova tra poco." }, { status: 504 });
  }
}
