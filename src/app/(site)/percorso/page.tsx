import PathView from "@/components/modules/PathView";
import { getDashboardData } from "@/lib/dashboard";
import { moduleForPlan } from "@/lib/modules/gating";
import { IDEA_360 } from "@/lib/modules/idea-360";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  const [plan, data] = await Promise.all([currentPlan(), getDashboardData()]);
  return <PathView def={moduleForPlan(IDEA_360, plan)} plan={plan} data={data} />;
}
