// Controllo e messa in sicurezza del sito scritto dall'AI. Parte pura.
// Il codice generato è codice di terzi: la difesa vera è la Content-Security-Policy (anteprima e pagina
// pubblica), che permette solo font e librerie in lista e vieta connessioni, moduli e frame.
// I controlli qui sotto servono a scartare risposte rotte e a togliere gli elementi più pericolosi.

export const MAX_HTML = 250_000;
export const MIN_HTML = 500;

const SCRIPT_HOSTS = ["cdn.jsdelivr.net"];
const STYLE_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net"];

// Policy comune (adatta anche al <meta>): niente di ciò che non serve.
export const SITE_CSP_BASE = [
  "default-src 'none'",
  "script-src 'unsafe-inline' https://cdn.jsdelivr.net",
  "style-src 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
  "font-src https://fonts.gstatic.com https://cdn.jsdelivr.net data:",
  "img-src data: blob: https://images.unsplash.com",
  "media-src data: blob:",
  "connect-src https://cdn.jsdelivr.net data: blob:",
  "worker-src blob:",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");

// Per la pagina pubblicata: in più il sandbox (origine opaca: niente cookie né storage del nostro dominio).
export const SITE_CSP_HEADER = `${SITE_CSP_BASE}; sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; frame-ancestors 'none'`;

// Attributi dell'iframe di anteprima.
export const PREVIEW_SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox";

export type Checked = { ok: true; html: string; warnings: string[] } | { ok: false; error: string };

const hostOf = (url: string): string | null => {
  try {
    const u = new URL(url.trim(), "https://invalid.example");
    return u.protocol === "https:" ? u.hostname : u.hostname === "invalid.example" ? "" : null;
  } catch {
    return null;
  }
};

// Dal testo del modello al documento: toglie recinti ``` e testo prima/dopo.
export function extractHtml(text: string): string {
  let t = String(text ?? "").replace(/\u0000/g, "").trim();
  const fence = t.match(/```(?:html)?\s*\n([\s\S]*?)```/i);
  if (fence && /<html|<!doctype/i.test(fence[1])) t = fence[1].trim();
  const start = t.search(/<!doctype\s+html|<html[\s>]/i);
  if (start > 0) t = t.slice(start);
  const end = t.toLowerCase().lastIndexOf("</html>");
  if (end >= 0) t = t.slice(0, end + "</html>".length);
  return t.trim();
}

export function checkSiteHtml(raw: string): Checked {
  const html0 = extractHtml(raw);
  if (!/^<!doctype\s+html|^<html[\s>]/i.test(html0)) return { ok: false, error: "Il sito non è un documento valido." };
  if (!html0.toLowerCase().endsWith("</html>")) return { ok: false, error: "Il sito è rimasto a metà." };
  if (html0.length < MIN_HTML) return { ok: false, error: "Il sito è troppo corto." };
  if (html0.length > MAX_HTML) return { ok: false, error: "Il sito è troppo grande." };

  const warnings: string[] = [];
  let html = html0;

  // Elementi che non devono esistere in una pagina così: base, frame, oggetti, meta refresh.
  const strip = (re: RegExp, why: string) => {
    if (re.test(html)) {
      html = html.replace(re, "");
      warnings.push(why);
    }
  };
  strip(/<base\b[^>]*>/gi, "Tolto <base>.");
  strip(/<(iframe|object|embed|applet|frame|frameset)\b[\s\S]*?(<\/\1>|\/>|>)/gi, "Tolti frame e oggetti incorporati.");
  strip(/<meta\b[^>]*http-equiv\s*=\s*["']?(refresh|content-security-policy|set-cookie)["']?[^>]*>/gi, "Tolti meta di reindirizzamento o di sicurezza.");

  // Script e fogli di stile esterni: solo da host in lista.
  html = html.replace(/<script\b([^>]*)>\s*<\/script>/gi, (m, attrs: string) => {
    const src = /\ssrc\s*=\s*["']([^"']+)["']/i.exec(` ${attrs}`)?.[1];
    if (!src) return m;
    const h = hostOf(src);
    if (h && SCRIPT_HOSTS.includes(h)) return m;
    warnings.push(`Tolto uno script esterno non ammesso (${h ?? "indirizzo non valido"}).`);
    return "";
  });
  html = html.replace(/<link\b([^>]*)>/gi, (m, attrs: string) => {
    const href = /\shref\s*=\s*["']([^"']+)["']/i.exec(` ${attrs}`)?.[1];
    if (!href || /rel\s*=\s*["']?(icon|shortcut icon|apple-touch-icon)/i.test(attrs)) return href && /^(https?:)?\/\//i.test(href) ? "" : m;
    const h = hostOf(href);
    if (h === "" ) return m; // relativo: innocuo (non si risolve)
    if (h && STYLE_HOSTS.includes(h)) return m;
    warnings.push(`Tolto un collegamento esterno non ammesso (${h ?? "indirizzo non valido"}).`);
    return "";
  });
  // Moduli con destinazione esterna.
  html = html.replace(/\saction\s*=\s*["']?https?:[^\s>"']*["']?/gi, () => {
    warnings.push("Tolta la destinazione di un modulo.");
    return "";
  });

  return { ok: true, html, warnings };
}

// Aggiunge la policy come <meta> (per l'anteprima nell'iframe, dove non c'è l'intestazione HTTP).
export function withCsp(html: string): string {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${SITE_CSP_BASE}">`;
  const head = /<head[^>]*>/i.exec(html);
  if (head) return html.slice(0, head.index + head[0].length) + meta + html.slice(head.index + head[0].length);
  const root = /<html[^>]*>/i.exec(html);
  if (root) return html.slice(0, root.index + root[0].length) + `<head>${meta}</head>` + html.slice(root.index + root[0].length);
  return `${meta}${html}`;
}

// Titolo della pagina, per l'elenco e la scheda.
export function titleOf(html: string): string {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return (m?.[1] ?? "").replace(/\s+/g, " ").replace(/<[^>]*>/g, "").trim().slice(0, 120);
}

// Fascia in fondo alla pagina pubblicata: dice da dove viene e dà un modo per segnalarla.
export function withBadge(html: string, siteOrigin: string, slug: string): string {
  const o = siteOrigin.replace(/\/$/, "");
  const bar = `<a href="${o}/segnala?sito=${encodeURIComponent(slug)}" style="position:fixed;right:10px;bottom:10px;z-index:2147483647;font:12px/1.2 system-ui,sans-serif;background:#151414;color:#f0e3de;padding:7px 10px;border-radius:6px;text-decoration:none;opacity:.85" target="_blank" rel="noopener">Fatto con Ainizia · Segnala</a>`;
  const i = html.toLowerCase().lastIndexOf("</body>");
  return i >= 0 ? html.slice(0, i) + bar + html.slice(i) : html + bar;
}
