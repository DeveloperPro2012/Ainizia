import DocsList from "@/components/chat/DocsList";
import { listDocumentsAction } from "@/app/actions/chat-store";
import { requireUser } from "@/lib/auth";

export default async function Page() {
  await requireUser("/documenti");
  const res = await listDocumentsAction();
  return <DocsList docs={res.ok ? res.docs : []} off={!res.ok && res.off} failed={!res.ok && !res.off} />;
}
