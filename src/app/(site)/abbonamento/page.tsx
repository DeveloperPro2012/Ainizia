import { SubscriptionView } from "@/components/site/subscription";
import type { SubInfo, Usage } from "@/components/site/subscription";
import { getUser } from "@/lib/auth";
import { getBillingInfo } from "@/lib/billing-info";
import type { BillingInfo } from "@/lib/billing-info";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { reconcileSubscription } from "@/lib/subscription";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ searchParams }: { searchParams: Promise<{ checkout?: string; error?: string }> }) {
  const sp = await searchParams;
  const user = await getUser();
  let plan: "free" | "pro" | "team" = "free";
  let sub: SubInfo | null = null;
  let usage: Usage | null = null;
  let billing: BillingInfo | null = null;
  let email: string | null = null;
  if (user) {
    const supabase = await createClient();
    // Dopo un pagamento (o se risulta ancora Free con un cliente Stripe) si controlla lo stato reale su Stripe:
    // non si dipende solo dal webhook, quindi chi ha pagato diventa Pro anche se il webhook è in ritardo.
    if (stripeConfigured()) {
      const [{ data: p0 }, { data: s0 }] = await Promise.all([
        supabase.from("profiles").select("plan").maybeSingle(),
        supabase.from("subscriptions").select("stripe_customer_id").maybeSingle(),
      ]);
      if (s0?.stripe_customer_id && (sp.checkout === "ok" || p0?.plan === "free")) {
        try {
          await reconcileSubscription(getStripe(), user.id);
        } catch (e) {
          console.error("abbonamento: allineamento con Stripe non riuscito", e instanceof Error ? e.message : e);
        }
      }
    }
    const [{ data: profile }, { data: s }, { data: u }] = await Promise.all([
      supabase.from("profiles").select("plan").maybeSingle(),
      supabase
        .from("subscriptions")
        .select("status, interval, current_period_end, cancel_at_period_end, payment_failed_at, stripe_subscription_id, stripe_customer_id")
        .maybeSingle(),
      supabase.rpc("my_usage"),
    ]);
    if (profile?.plan === "pro" || profile?.plan === "team") plan = profile.plan;
    email = user.email ?? null;
    if (s) {
      const { stripe_customer_id, ...rest } = s as SubInfo & { stripe_customer_id: string | null };
      sub = rest;
      billing = await getBillingInfo(stripe_customer_id);
    }
    const row = Array.isArray(u) ? u[0] : null;
    if (row) usage = row as Usage;
  }
  return (
    <SubscriptionView
      plan={plan}
      signedIn={!!user}
      sub={sub}
      usage={usage}
      billing={billing}
      email={email}
      checkout={sp.checkout === "ok"}
      error={sp.error ?? null}
    />
  );
}
