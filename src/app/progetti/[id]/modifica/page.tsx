import { notFound } from "next/navigation";
import Wizard from "@/components/Wizard";
import { requireUser } from "@/lib/auth";
import { logoMap } from "@/lib/logos";
import { QUESTIONS, allLogoNames } from "@/lib/questions";
import type { Answers } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";

// Modifica le risposte di un progetto e rigenera il report.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(`/progetti/${id}/modifica`);
  const supabase = await createClient();
  const { data: project } = await supabase.from("projects").select("id, answers").eq("id", id).maybeSingle();
  if (!project) notFound();
  return (
    <Wizard
      questions={QUESTIONS}
      logos={logoMap(allLogoNames())}
      projectId={project.id}
      initialAnswers={project.answers as Answers}
    />
  );
}
