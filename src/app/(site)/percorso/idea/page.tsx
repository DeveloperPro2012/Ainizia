import ModuleWizard from "@/components/modules/ModuleWizard";
import { moduleForPlan } from "@/lib/modules/gating";
import { IDEA_360 } from "@/lib/modules/idea-360";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  // Il piano si legge sul server: a un utente Free le sezioni riservate non arrivano al browser.
  const plan = await currentPlan();
  return <ModuleWizard def={moduleForPlan(IDEA_360, plan)} plan={plan} schedaHref="/percorso/idea/scheda" />;
}
