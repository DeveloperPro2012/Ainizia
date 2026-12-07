import { notFound } from "next/navigation";
import ProjectView from "@/components/account/ProjectView";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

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
  return <ProjectView project={project} reports={reports ?? []} plan={profile?.plan ?? "free"} />;
}
