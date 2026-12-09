import { NextResponse } from "next/server";
import { briefFields } from "@/lib/chat/brief";
import { PACKAGE_COST, PACKAGE_MAX_TOKENS, PACKAGE_TOOL, MODELS, buildPackageSystem, checklist, cleanContext, cleanHistory, estimateCost, parsePackage } from "@/lib/chat/agent-core";
import { DEFAULT_STEP, getStep } from "@/lib/chat/steps";
import { authorize, giveBack, takeMessages } from "@/lib/chat/guard";
import type { SheetField } from "@/lib/chat/types";
import { buildFullMarkdown, limitMarkdown } from "@/lib/report";
import { validateAnswers } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 90;

// Genera il pacchetto del progetto: il documento scritto dall'AI (dalla scheda e dalla conversazione)
// più stack e prompt già esistenti, che si costruiscono dalle risposte del questionario.
// Costa PACKAGE_COST messaggi del mese.
export async function POST(request: Request) {
  const auth = await authorize();
  if (auth instanceof NextResponse) return auth;
  const { user, plan } = auth;

  const raw = await request.text();
  if (raw.length > 96_000) return NextResponse.json({ error: "Richiesta troppo grande." }, { status: 413 });
  let body: { messages?: unknown; answers?: unknown; sheet?: unknown; step?: unknown; context?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }
  const step = getStep(body.step ?? DEFAULT_STEP);
  if (!step) return NextResponse.json({ error: "Step non valido." }, { status: 400 });
  // Il Prodotto parte dal questionario iniziale (completo); gli altri step no.
  const checked = step.needsBrief ? validateAnswers(body.answers, true) : ({ ok: true, answers: {} } as const);
  if (!checked.ok) return NextResponse.json({ error: "Completa prima le domande iniziali." }, { status: 400 });

  const sheet: SheetField[] = Array.isArray(body.sheet)
    ? (body.sheet as SheetField[]).filter((f) => f && f.source === "chat" && typeof f.key === "string" && typeof f.label === "string" && typeof f.value === "string").slice(0, 30)
    : [];
  if (!checklist(sheet, step).ready) return NextResponse.json({ error: "La scheda non è ancora abbastanza completa." }, { status: 400 });
  const turns = cleanHistory(body.messages, 1500);

  const taken = await takeMessages(user.id, plan, PACKAGE_COST);
  if (!taken.ok) return NextResponse.json({ error: `Servono ${PACKAGE_COST} messaggi per generare il pacchetto: non ne hai abbastanza questo mese.`, code: "limit" }, { status: 429 });

  const model = MODELS[plan];
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: PACKAGE_MAX_TOKENS,
        system: buildPackageSystem(step, step.needsBrief ? briefFields(checked.answers) : [], sheet, turns, cleanContext(body.context, step.id)),
        messages: [{ role: "user", content: "Consegna il documento del progetto." }],
        tools: [PACKAGE_TOOL],
        tool_choice: { type: "tool", name: PACKAGE_TOOL.name },
      }),
      signal: AbortSignal.timeout(80_000),
    });
    const j = (await res.json().catch(() => ({}))) as { content?: unknown; usage?: { input_tokens?: number; output_tokens?: number }; error?: { message?: string } };
    const pkg = res.ok ? parsePackage(j.content) : null;
    if (!pkg) {
      giveBack(user.id, PACKAGE_COST);
      console.error("chat/package: risposta non valida", res.status, j.error?.message ?? "");
      return NextResponse.json({ error: "Non sono riuscito a preparare il pacchetto. Riprova." }, { status: 502 });
    }
    const inTok = j.usage?.input_tokens ?? 0;
    const outTok = j.usage?.output_tokens ?? 0;
    console.info("chat/package:", JSON.stringify({ user: user.id.slice(0, 8), plan, model, in: inTok, out: outTok, usd: estimateCost(model, inTok, outTok) }));
    // La parte tecnica (stack, passi, prompt) usa la descrizione scritta dall'agente come "idea".
    const technical = step.technical ? limitMarkdown(buildFullMarkdown({ ...checked.answers, idea: pkg.summary }), plan) : "";
    return NextResponse.json({ name: pkg.name, summary: pkg.summary, document: pkg.document, technical, used: taken.used });
  } catch {
    giveBack(user.id, PACKAGE_COST);
    return NextResponse.json({ error: "Il server non risponde. Riprova tra poco." }, { status: 504 });
  }
}
