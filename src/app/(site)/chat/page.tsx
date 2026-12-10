import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { latestProjectId } from "@/lib/chat/project";

// Il percorso sta dentro ogni progetto: da qui si va all'ultimo progetto, o a crearne uno.
export default async function Page() {
  await requireUser("/chat");
  const id = await latestProjectId();
  redirect(id ? `/progetti/${id}/percorso` : "/questionario");
}
