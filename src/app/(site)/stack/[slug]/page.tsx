import { notFound } from "next/navigation";
import { STACKS } from "@/components/site/data";
import { StackDetailView } from "@/components/site/views";

export function generateStaticParams() {
  return STACKS.map((s) => ({ slug: s.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!STACKS.some((s) => s.slug === slug)) notFound();
  return <StackDetailView slug={slug} />;
}
