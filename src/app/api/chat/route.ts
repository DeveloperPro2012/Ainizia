import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { CHAT_LIMITS, CHAT_MAX_CHARS } from "@/lib/chat/limits";
import { currentPlan } from "@/lib/plan";

// Percorso server dell'agente. SPENTO: risponde 503 finché CHAT_AI_ENABLED non è "true" e non c'è
// ANTHROPIC_API_KEY. Quando si accende deve, in quest'ordine:
//  1. controllare accesso, codice di verifica e consenso (già fatto dal proxy per le pagine);
//  2. controllare il piano e prendere un messaggio con chat_take_message (limite mensile atomico);
//  3. chiamare Anthropic solo da qui, con la chiave letta dall'ambiente, mai dal browser;
//  4. salvare messaggio e risposta e registrare i token usati per il costo.
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Devi accedere." }, { status: 401 });

  if (process.env.CHAT_AI_ENABLED !== "true" || !process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "L'agente non è ancora attivo." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }
  const text = typeof (body as { text?: unknown })?.text === "string" ? (body as { text: string }).text.trim() : "";
  if (!text || text.length > CHAT_MAX_CHARS) return NextResponse.json({ error: "Messaggio non valido." }, { status: 400 });

  const plan = await currentPlan();
  void CHAT_LIMITS[plan];
  // TODO (con la chiave e le stime dei costi): chat_take_message, chiamata ad Anthropic, salvataggio.
  return NextResponse.json({ error: "Non ancora implementato." }, { status: 501 });
}
