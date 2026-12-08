import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { syncSubscription } from "@/lib/subscription";
import { createAdminClient } from "@/lib/supabase/admin";
import { appUrl, sendEmail } from "@/lib/email";
import { formatAmount, paymentFailed, paymentReceived, subscriptionCanceled } from "@/lib/email-templates";

export const runtime = "nodejs";

function subIdFromInvoice(inv: Stripe.Invoice): string | null {
  const s = inv.parent?.subscription_details?.subscription;
  if (!s) return null;
  return typeof s === "string" ? s : s.id;
}

async function handle(stripe: Stripe, event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      if (s.mode === "subscription" && s.subscription) {
        const id = typeof s.subscription === "string" ? s.subscription : s.subscription.id;
        await syncSubscription(stripe, id, s.client_reference_id);
      }
      return;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
      await syncSubscription(stripe, event.data.object.id);
      return;
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      await syncSubscription(stripe, sub.id);
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const customer = await stripe.customers.retrieve(customerId).catch(() => null);
      if (customer && !customer.deleted) await sendEmail(customer.email, subscriptionCanceled(appUrl()));
      return;
    }
    case "invoice.paid":
    case "invoice.payment_failed": {
      const inv = event.data.object;
      const id = subIdFromInvoice(inv);
      if (id) await syncSubscription(stripe, id);
      // Le email sono accessorie: se non partono, il pagamento resta registrato.
      if (event.type === "invoice.paid") {
        if (inv.amount_paid > 0) await sendEmail(inv.customer_email, paymentReceived(appUrl(), formatAmount(inv.amount_paid, inv.currency)));
      } else {
        await sendEmail(inv.customer_email, paymentFailed(appUrl()));
      }
      return;
    }
    default:
      return; // altri eventi: ignorati
  }
}

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "non configurato" }, { status: 400 });

  // Corpo grezzo: serve intatto per verificare la firma.
  const body = await request.text();
  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ error: "firma non valida" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error: insErr } = await admin.from("stripe_events").insert({ id: event.id, type: event.type });
  if (insErr) {
    if (insErr.code !== "23505") return NextResponse.json({ error: "database" }, { status: 500 });
    // Evento gia' visto: se e' completato non si rifa'; altrimenti si rielabora.
    const { data: seen } = await admin.from("stripe_events").select("completed").eq("id", event.id).maybeSingle();
    if (seen?.completed) return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    await handle(stripe, event);
  } catch (e) {
    console.error("webhook:", event.type, e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "elaborazione fallita" }, { status: 500 }); // Stripe riprovera'
  }

  const { error: doneErr } = await admin
    .from("stripe_events")
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq("id", event.id);
  if (doneErr) return NextResponse.json({ error: "database" }, { status: 500 });
  return NextResponse.json({ received: true });
}
