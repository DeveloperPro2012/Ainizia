import { notFound } from "next/navigation";
import PercorsoView from "@/components/chat/PercorsoView";
import { loadProgressAction } from "@/app/actions/chat-store";
import { requireUser } from "@/lib/auth";
import { loadChatProject } from "@/lib/chat/project";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(`/progetti/${id}/percorso`);
  const data = await loadChatProject(id);
  if (!data) notFound();
  const progress = await loadProgressAction(id);
  return <PercorsoView project={data.project} projects={data.projects} progress={progress} />;
}
