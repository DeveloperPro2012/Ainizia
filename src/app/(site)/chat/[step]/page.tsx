import { notFound } from "next/navigation";
import ChatView from "@/components/chat/ChatView";
import { requireUser } from "@/lib/auth";
import { getStep } from "@/lib/chat/steps";
import { currentPlan } from "@/lib/plan";

export default async function Page({ params }: { params: Promise<{ step: string }> }) {
  const { step: id } = await params;
  const step = getStep(id);
  if (!step) notFound();
  await requireUser(`/chat/${step.id}`);
  const plan = await currentPlan();
  const ai = process.env.CHAT_AI_ENABLED === "true" && !!process.env.ANTHROPIC_API_KEY;
  return <ChatView key={step.id} plan={plan} ai={ai} stepId={step.id} />;
}
