import ModuleWizard from "@/components/modules/ModuleWizard";
import { getUser } from "@/lib/auth";
import { moduleForPlan } from "@/lib/modules/gating";
import { IDEA_360 } from "@/lib/modules/idea-360";
import { modulesDbEnabled } from "@/lib/modules-db";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  // Il piano si legge sul server: a un utente Free le sezioni riservate non arrivano al browser.
  const plan = await currentPlan();
  // Il salvataggio nell'account e' spento finche' MODULES_DB_ENABLED non e' "true".
  const sync = modulesDbEnabled() && !!(await getUser());
  return <ModuleWizard def={moduleForPlan(IDEA_360, plan)} plan={plan} schedaHref="/percorso/idea/scheda" sync={sync} />;
}
