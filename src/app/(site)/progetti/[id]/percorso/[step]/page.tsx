import { notFound } from "next/navigation";
import ChatView from "@/components/chat/ChatView";
import { requireUser } from "@/lib/auth";
import { loadChatProject } from "@/lib/chat/project";
import { getStep } from "@/lib/chat/steps";
import { currentPlan } from "@/lib/plan";

export default async function Page({ params }: { params: Promise<{ id: string; step: string }> }) {
  const { id, step: stepId } = await params;
  const step = getStep(stepId);
  if (!step) notFound();
  await requireUser(`/progetti/${id}/percorso/${step.id}`);
  const data = await loadChatProject(id);
  if (!data) notFound();
  const plan = await currentPlan();
  const ai = process.env.CHAT_AI_ENABLED === "true" && !!process.env.ANTHROPIC_API_KEY;
  const persist = process.env.CHAT_DB_ENABLED === "true";
  return <ChatView key={`${data.project.id}-${step.id}`} plan={plan} ai={ai} stepId={step.id} persist={persist} project={data.project} projects={data.projects} />;
}
