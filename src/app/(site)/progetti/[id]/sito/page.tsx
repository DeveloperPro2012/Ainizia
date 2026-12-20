import { notFound } from "next/navigation";
import SiteBuilder from "@/components/site-builder/SiteBuilder";
import { requireUser } from "@/lib/auth";
import { loadChatProject } from "@/lib/chat/project";
import { getPublished, latestVersion, listVersions } from "@/lib/site/store";
import { siteUrl } from "@/lib/stripe";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(`/progetti/${id}/sito`);
  const data = await loadChatProject(id); // con i permessi dell'utente: un progetto di altri non si trova
  if (!data) notFound();
  const ai = process.env.CHAT_AI_ENABLED === "true" && !!process.env.ANTHROPIC_API_KEY;
  const persist = process.env.CHAT_DB_ENABLED === "true";
  const [latest, versions, published] = persist ? await Promise.all([latestVersion(id), listVersions(id), getPublished(id)]) : [null, [], null];
  return (
    <SiteBuilder
      key={id}
      project={{ id: data.project.id, name: data.project.name }}
      ai={ai}
      persist={persist}
      publishEnabled={process.env.SITES_PUBLISH_ENABLED === "true"}
      origin={siteUrl()}
      initial={{ versions, html: latest?.html ?? null, versionId: latest?.id ?? null, style: latest?.style ?? null, published }}
    />
  );
}
