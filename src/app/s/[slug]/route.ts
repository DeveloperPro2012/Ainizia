import { NextResponse } from "next/server";
import { SITE_CSP_HEADER, withBadge } from "@/lib/site/html";
import { loadPublishedHtml } from "@/lib/site/store";
import { cleanSlug } from "@/lib/site/style";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";

// La pagina pubblicata di un utente. È codice scritto dall'AI: va servita isolata.
// - CSP con "sandbox" senza allow-same-origin: la pagina ha un'origine opaca, non può leggere cookie,
//   storage né chiamare le nostre API con l'account di chi la visita.
// - connect-src, form-action e frame-ancestors chiusi (vedi SITE_CSP_HEADER).
// Interruttore: senza SITES_PUBLISH_ENABLED=true nessuna pagina è raggiungibile.
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  if (process.env.SITES_PUBLISH_ENABLED !== "true" || process.env.CHAT_DB_ENABLED !== "true") return new NextResponse("Non trovata", { status: 404 });
  const { slug: raw } = await ctx.params;
  const slug = cleanSlug(raw);
  if (!slug) return new NextResponse("Non trovata", { status: 404 });
  const page = await loadPublishedHtml(slug);
  if (!page) return new NextResponse("Non trovata", { status: 404 });
  return new NextResponse(withBadge(page.html, siteUrl(), slug), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": SITE_CSP_HEADER,
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "public, max-age=30, s-maxage=60",
    },
  });
}
