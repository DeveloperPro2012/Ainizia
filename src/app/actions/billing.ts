"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getStripe, siteUrl, stripeConfigured } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

// "Gestisci abbonamento": apre il portale clienti di Stripe.
export async function openPortalAction() {
  const user = await getUser();
  if (!user) redirect("/login?next=/abbonamento");
  if (!stripeConfigured()) redirect("/abbonamento?error=config");
  const supabase = await createClient();
  const { data: row } = await supabase.from("subscriptions").select("stripe_customer_id").maybeSingle();
  if (!row?.stripe_customer_id) redirect("/abbonamento");
  let url: string;
  try {
    const session = await getStripe().billingPortal.sessions.create({
      customer: row.stripe_customer_id,
      return_url: `${siteUrl()}/abbonamento`,
    });
    url = session.url;
  } catch (e) {
    console.error("portal:", e instanceof Error ? e.message : e);
    redirect("/abbonamento?error=portal");
  }
  redirect(url);
}
