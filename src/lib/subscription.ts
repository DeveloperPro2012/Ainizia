import type Stripe from "stripe";
import { createAdminClient } from "./supabase/admin";

// Giorni di tolleranza dopo il primo pagamento fallito: Pro resta attivo
// con un avviso. Stripe, con le sue regole di nuovo tentativo, annulla prima
// o poco dopo; questo limite e' solo una rete di sicurezza.
export const GRACE_DAYS = 15;

export type Plan = "free" | "pro";

export function planFor(status: string, failedAt: Date | null, now = new Date()): Plan {
  if (status === "active" || status === "trialing") return "pro";
  if (status === "past_due") {
    if (!failedAt) return "pro";
    return now.getTime() - failedAt.getTime() <= GRACE_DAYS * 86400_000 ? "pro" : "free";
  }
  return "free"; // canceled, unpaid, incomplete, incomplete_expired, paused
}

// Allinea il nostro database allo stato ATTUALE dell'abbonamento su Stripe.
// Non si usano i dati dell'evento: cosi' l'ordine di arrivo non conta.
// Ritorna false se l'abbonamento non appartiene a nessun nostro utente.
export async function syncSubscription(
  stripe: Stripe,
  subscriptionId: string,
  hintUserId?: string | null,
): Promise<boolean> {
  const admin = createAdminClient();
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

  // Utente: dal metadato, dal suggerimento dell'evento o dal cliente Stripe.
  let userId: string | null = sub.metadata?.user_id || hintUserId || null;
  const { data: existing } = await admin
    .from("subscriptions")
    .select("user_id, payment_failed_at")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (!userId) userId = existing?.user_id ?? null;
  if (!userId) return false;

  // L'utente potrebbe essere stato eliminato nel frattempo.
  const { data: profile } = await admin.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (!profile) return false;

  const item = sub.items.data[0];
  const price = item?.price;
  const interval = price?.recurring?.interval === "year" ? "year" : price?.recurring?.interval === "month" ? "month" : null;
  const periodEnd = item?.current_period_end ? new Date(item.current_period_end * 1000) : null;

  let failedAt: Date | null = existing?.payment_failed_at ? new Date(existing.payment_failed_at) : null;
  if (sub.status === "past_due" && !failedAt) failedAt = new Date();
  if (sub.status === "active" || sub.status === "trialing") failedAt = null;

  const { error } = await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: sub.id,
      status: sub.status,
      price_id: price?.id ?? null,
      interval,
      current_period_end: periodEnd?.toISOString() ?? null,
      cancel_at_period_end: sub.cancel_at_period_end,
      payment_failed_at: failedAt?.toISOString() ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw new Error(`subscriptions: ${error.message}`);

  const { error: e2 } = await admin
    .from("profiles")
    .update({ plan: planFor(sub.status, failedAt) })
    .eq("id", userId);
  if (e2) throw new Error(`profiles: ${e2.message}`);
  return true;
}

// Rete di sicurezza: chiede a Stripe lo stato reale degli abbonamenti del cliente e lo allinea al nostro
// database. Serve quando il webhook è in ritardo o non arriva: chi ha pagato non deve restare Free.
export async function reconcileSubscription(stripe: Stripe, userId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data: row } = await admin.from("subscriptions").select("stripe_customer_id").eq("user_id", userId).maybeSingle();
  if (!row?.stripe_customer_id) return false;
  const list = await stripe.subscriptions.list({ customer: row.stripe_customer_id, status: "all", limit: 10 });
  const live = list.data.find((s) => ["active", "trialing", "past_due"].includes(s.status)) ?? list.data[0];
  if (!live) return false;
  return syncSubscription(stripe, live.id, userId);
}
