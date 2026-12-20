import ReportForm from "@/components/site-builder/ReportForm";
import { cleanSlug } from "@/lib/site/style";

export const metadata = { title: "Segnala una pagina", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ sito?: string | string[] }> }) {
  const { sito } = await searchParams;
  const slug = cleanSlug(Array.isArray(sito) ? sito[0] : sito) ?? "";
  return <ReportForm slug={slug} />;
}
