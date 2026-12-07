import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { automaticTax, getStripe, priceFor, siteUrl, stripeConfigured } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

// "Scegli Pro": porta alla pagina di pagamento di Stripe (Checkout).
// Senza accesso si passa prima dal login e poi si torna qui.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const interval = url.searchParams.get("interval") === "year" ? "year" : "month";
  const lang = url.searchParams.get("lang") === "en" ? "en" : "it";
  const base = siteUrl();

  const user = await getUser();
  if (!user) {
    const back = `/api/stripe/checkout?interval=${interval}&lang=${lang}`;
    return NextResponse.redirect(`${base}/login?next=${encodeURIComponent(back)}`);
  }
  if (!stripeConfigured()) return NextResponse.redirect(`${base}/abbonamento?error=config`);

  try {
    const stripe = getStripe();
    const admin = createAdminClient();

    const { data: row } = await admin
      .from("subscriptions")
      .select("stripe_customer_id, status")
      .eq("user_id", user.id)
      .maybeSingle();
    // Gia' abbonato: niente secondo abbonamento, si gestisce dal portale.
    if (row && (row.status === "active" || row.status === "trialing" || row.status === "past_due")) {
      return NextResponse.redirect(`${base}/abbonamento`);
    }

    let customerId = row?.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create(
        { email: user.email ?? undefined, metadata: { user_id: user.id } },
        { idempotencyKey: `customer-${user.id}` },
      );
      customerId = customer.id;
      const { error } = await admin
        .from("subscriptions")
        .upsert({ user_id: user.id, stripe_customer_id: customerId }, { onConflict: "user_id" });
      if (error) throw new Error(error.message);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: user.id,
      line_items: [{ price: priceFor(interval), quantity: 1 }],
      subscription_data: { metadata: { user_id: user.id } },
      automatic_tax: { enabled: automaticTax() },
      locale: lang,
      success_url: `${base}/abbonamento?checkout=ok`,
      cancel_url: `${base}/prezzi`,
    });
    if (!session.url) throw new Error("Sessione senza indirizzo");
    return NextResponse.redirect(session.url);
  } catch (e) {
    console.error("checkout:", e instanceof Error ? e.message : e);
    return NextResponse.redirect(`${base}/abbonamento?error=checkout`);
  }
}
