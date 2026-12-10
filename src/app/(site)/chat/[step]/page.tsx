import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { latestProjectId } from "@/lib/chat/project";
import { getStep } from "@/lib/chat/steps";

// Vecchi indirizzi /chat/<step>: portano allo stesso step dell'ultimo progetto.
export default async function Page({ params }: { params: Promise<{ step: string }> }) {
  const { step: id } = await params;
  const step = getStep(id);
  await requireUser(`/chat/${id}`);
  const pid = await latestProjectId();
  redirect(pid ? `/progetti/${pid}/percorso${step ? `/${step.id}` : ""}` : "/questionario");
}
