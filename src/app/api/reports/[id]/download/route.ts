import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// "Scarica .md": riservato a Pro. Il piano si controlla qui, sul server.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "id non valido" }, { status: 400 });
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "accesso richiesto" }, { status: 401 });

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("plan").maybeSingle();
  if (!profile || profile.plan === "free") {
    return NextResponse.json({ error: "Il download e' incluso nel piano Pro" }, { status: 403 });
  }
  // RLS: si trovano solo i report dell'utente.
  const { data: report } = await supabase
    .from("reports")
    .select("markdown, created_at, projects(name)")
    .eq("id", id)
    .maybeSingle();
  if (!report) return NextResponse.json({ error: "non trovato" }, { status: 404 });

  const proj = report.projects as { name?: string } | { name?: string }[] | null;
  const name = (Array.isArray(proj) ? proj[0]?.name : proj?.name) ?? "report";
  const slug = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "report";
  const day = new Date(report.created_at).toISOString().slice(0, 10);
  return new NextResponse(report.markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="ainizia-${slug}-${day}.md"`,
      "Cache-Control": "private, no-store",
    },
  });
}

function isUuid(id: string) {
  return /^[0-9a-f-]{36}$/i.test(id);
}
