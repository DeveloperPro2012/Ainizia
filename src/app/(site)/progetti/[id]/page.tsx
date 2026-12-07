import { notFound } from "next/navigation";
import ProjectView from "@/components/account/ProjectView";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { limitMarkdown } from "@/lib/report";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(`/progetti/${id}`);
  const supabase = await createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("id, name, product_type, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (!project) notFound();
  const { data: reports } = await supabase
    .from("reports")
    .select("id, created_at, markdown")
    .eq("project_id", id)
    .order("created_at", { ascending: false });
  const { data: profile } = await supabase.from("profiles").select("plan").maybeSingle();
  const plan = profile?.plan ?? "free";
  // Il piano si applica qui, alla lettura: chi passa a Pro vede subito tutti i passi.
  const shown = (reports ?? []).map((r) => ({ ...r, markdown: limitMarkdown(r.markdown, plan === "free" ? "free" : "pro") }));
  return <ProjectView project={project} reports={shown} plan={plan} />;
}
