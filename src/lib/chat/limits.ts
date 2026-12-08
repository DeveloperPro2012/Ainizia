import type { Plan } from "../report.ts";

// Messaggi dell'utente al mese. Valori PROVVISORI: le stime dei costi si fanno prima di fissarli.
export const CHAT_LIMITS: Record<Plan, number> = { free: 20, pro: 500 };
export const CHAT_MAX_CHARS = 2000;

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export function remaining(plan: Plan, used: number): number {
  return Math.max(0, CHAT_LIMITS[plan] - used);
}

export function canSend(plan: Plan, used: number, text: string): { ok: true } | { ok: false; reason: "empty" | "long" | "limit" } {
  const t = text.trim();
  if (!t) return { ok: false, reason: "empty" };
  if (t.length > CHAT_MAX_CHARS) return { ok: false, reason: "long" };
  if (remaining(plan, used) <= 0) return { ok: false, reason: "limit" };
  return { ok: true };
}
