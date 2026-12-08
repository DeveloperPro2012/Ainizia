import PathView from "@/components/modules/PathView";
import { getDashboardData } from "@/lib/dashboard";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  const [plan, data] = await Promise.all([currentPlan(), getDashboardData()]);
  return <PathView plan={plan} data={data} />;
}
