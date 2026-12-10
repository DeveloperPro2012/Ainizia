import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { getUser } from "@/lib/auth";
import { hasConsent } from "@/lib/consent";
import type { Plan } from "@/lib/report";
import { currentPlan } from "@/lib/plan";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasVerifiedDevice, requiresCode } from "@/lib/verify-server";
import { CHAT_LIMITS, monthKey } from "./limits";

// Controlli comuni ai percorsi server dell'agente: attivo, accesso, verifica del dispositivo,
// consenso. La chiave di Anthropic resta sul server.
export async function authorize(): Promise<{ user: User; plan: Plan } | NextResponse> {
  if (process.env.CHAT_AI_ENABLED !== "true" || !process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "L'agente non è ancora attivo." }, { status: 503 });
  }
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Devi accedere." }, { status: 401 });
  if (requiresCode(user.app_metadata) && !(await hasVerifiedDevice(user.id))) {
    return NextResponse.json({ error: "Verifica l'accesso con il codice." }, { status: 401 });
  }
  if (!hasConsent(user.app_metadata)) return NextResponse.json({ error: "Accetta prima Termini e privacy." }, { status: 403 });
  return { user, plan: await currentPlan() };
}

const memory = new Map<string, number>(); // solo sviluppo: conteggio per utente e mese

// Prende `count` messaggi dal limite del mese. Con il database (CHAT_DB_ENABLED) è atomico.
export async function takeMessages(userId: string, plan: Plan, count = 1): Promise<{ ok: boolean; used?: number }> {
  const limit = CHAT_LIMITS[plan];
  if (process.env.CHAT_DB_ENABLED === "true") {
    const { data, error } = await createAdminClient().rpc("chat_take_message", { p_user: userId, p_limit: limit, p_count: count });
    return { ok: !error && data === true };
  }
  // Senza database il limite non si può far rispettare davvero: ammesso solo in sviluppo.
  if (process.env.NODE_ENV === "production") return { ok: false };
  const key = `${userId}:${monthKey()}`;
  const used = memory.get(key) ?? 0;
  if (used + count > limit) return { ok: false, used };
  memory.set(key, used + count);
  return { ok: true, used: used + count };
}

export function giveBack(userId: string, count = 1) {
  if (process.env.CHAT_DB_ENABLED === "true") {
    // Restituzione dei messaggi nel database: se fallisce, l'errore resta nel log e l'utente non perde l'uso.
    void createAdminClient()
      .rpc("chat_refund_message", { p_user: userId, p_count: count })
      .then(({ error }) => {
        if (error) console.error("chat: restituzione messaggi non riuscita", error.message);
      });
    return;
  }
  const key = `${userId}:${monthKey()}`;
  const used = memory.get(key);
  if (used) memory.set(key, Math.max(0, used - count));
}

// Utente abilitato a usare i dati della chat (senza la parte AI): accesso, verifica del dispositivo, consenso.
export async function chatUser(): Promise<User | null> {
  const user = await getUser();
  if (!user) return null;
  if (requiresCode(user.app_metadata) && !(await hasVerifiedDevice(user.id))) return null;
  if (!hasConsent(user.app_metadata)) return null;
  return user;
}

export const dbEnabled = () => process.env.CHAT_DB_ENABLED === "true";
