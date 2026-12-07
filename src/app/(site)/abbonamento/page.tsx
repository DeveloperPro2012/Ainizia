import { SubscriptionView } from "@/components/site/subscription";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const user = await getUser();
  let plan: "free" | "pro" | "team" = "free";
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase.from("profiles").select("plan").maybeSingle();
    if (data?.plan === "pro" || data?.plan === "team") plan = data.plan;
  }
  return <SubscriptionView plan={plan} signedIn={!!user} />;
}
