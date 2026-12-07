import ProductGate from "@/components/modules/ProductGate";
import { moduleForPlan } from "@/lib/modules/gating";
import { IDEA_360 } from "@/lib/modules/idea-360";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  const plan = await currentPlan();
  return <ProductGate def={moduleForPlan(IDEA_360, plan)} />;
}
