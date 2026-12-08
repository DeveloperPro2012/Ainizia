import { getStripe, stripeConfigured } from "@/lib/stripe";

// Solo codice server, solo lettura. Dati di fatturazione, carta e ultime fatture
// del cliente Stripe. Se qualcosa non va restituisce null: la pagina funziona lo stesso.
export type BillingInfo = {
  name: string | null;
  email: string | null;
  address: string | null;
  card: { brand: string; last4: string; expMonth: number; expYear: number } | null;
  invoices: { date: string; number: string; total: number; currency: string; url: string | null }[];
};

export async function getBillingInfo(customerId: string | null | undefined): Promise<BillingInfo | null> {
  if (!customerId || !stripeConfigured()) return null;
  try {
    const stripe = getStripe();
    const [customer, list] = await Promise.all([
      stripe.customers.retrieve(customerId, { expand: ["invoice_settings.default_payment_method"] }),
      stripe.invoices.list({ customer: customerId, limit: 7 }),
    ]);
    if (customer.deleted) return null;
    const pm = customer.invoice_settings?.default_payment_method;
    const card = pm && typeof pm !== "string" && pm.card ? pm.card : null;
    const a = customer.address;
    const address = a ? [a.line1, [a.postal_code, a.city].filter(Boolean).join(" "), a.country].filter(Boolean).join(", ") : "";
    return {
      name: customer.name ?? null,
      email: customer.email ?? null,
      address: address || null,
      card: card ? { brand: card.brand, last4: card.last4, expMonth: card.exp_month, expYear: card.exp_year } : null,
      invoices: list.data
        .filter((i) => i.status !== "draft")
        .map((i) => ({
          date: new Date(i.created * 1000).toISOString(),
          number: i.number ?? i.id,
          total: i.total / 100,
          currency: i.currency,
          url: i.hosted_invoice_url ?? null,
        })),
    };
  } catch (e) {
    console.error("billing-info:", e instanceof Error ? e.message : e);
    return null;
  }
}
