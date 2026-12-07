import Stripe from "stripe";

// Solo codice server. Per ora SOLO chiavi di test: una chiave live viene
// rifiutata di proposito finche' non decidiamo il passaggio a Stripe live.
export function stripeConfigured() {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY mancante");
  if (!key.startsWith("sk_test_")) throw new Error("Chiave Stripe non di test: rifiutata");
  return new Stripe(key);
}

export function priceFor(interval: "month" | "year") {
  const id = interval === "year" ? process.env.STRIPE_PRICE_PRO_YEARLY : process.env.STRIPE_PRICE_PRO_MONTHLY;
  if (!id) throw new Error("Prezzo Stripe mancante");
  return id;
}

// IVA: spenta finche' il commercialista non conferma.
// [IVA DA VERIFICARE CON IL COMMERCIALISTA]
export function automaticTax() {
  return process.env.STRIPE_AUTOMATIC_TAX === "true";
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "");
}
