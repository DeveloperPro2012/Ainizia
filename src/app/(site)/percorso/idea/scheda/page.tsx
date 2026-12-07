import SchedaView from "@/components/modules/SchedaView";
import { METTIMI_ALLA_PROVA, TOOL_PROMPTS_PENDING } from "@/lib/modules/prompts";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  // Il prompt fa parte della scheda completa: a chi ha il piano Free non viene mandato.
  const plan = await currentPlan();
  return <SchedaView prompt={plan === "pro" ? METTIMI_ALLA_PROVA : null} promptNote={plan === "pro" ? TOOL_PROMPTS_PENDING : null} />;
}
