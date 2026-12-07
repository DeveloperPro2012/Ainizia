import ProjectsList from "@/components/account/ProjectsList";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  await requireUser("/progetti");
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("id, name, product_type, updated_at")
    .order("updated_at", { ascending: false });
  return <ProjectsList projects={data ?? []} />;
}
