import { createClient } from "./supabase/server";
import type { Plan } from "./report";

// Piano dell'utente collegato, letto sul server (RLS: si vede solo il proprio profilo).
// Ospiti e Free: "free". Pro e Team: "pro".
export async function currentPlan(): Promise<Plan> {
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return "free";
    const { data: profile } = await supabase.from("profiles").select("plan").maybeSingle();
    return profile && profile.plan !== "free" ? "pro" : "free";
  } catch {
    return "free";
  }
}
