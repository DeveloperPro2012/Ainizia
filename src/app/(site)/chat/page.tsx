import ChatView from "@/components/chat/ChatView";
import { requireUser } from "@/lib/auth";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  await requireUser("/chat");
  const plan = await currentPlan();
  return <ChatView plan={plan} />;
}
