import ChatView from "@/components/chat/ChatView";
import { requireUser } from "@/lib/auth";
import { currentPlan } from "@/lib/plan";

export default async function Page() {
  await requireUser("/chat");
  const plan = await currentPlan();
  const ai = process.env.CHAT_AI_ENABLED === "true" && !!process.env.ANTHROPIC_API_KEY;
  return <ChatView plan={plan} ai={ai} />;
}
