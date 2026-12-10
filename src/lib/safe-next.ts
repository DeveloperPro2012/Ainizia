// Accetta solo percorsi interni, per evitare redirect verso altri siti.
// Rifiuta "//sito", "/\sito" (il browser tratta \ come /), caratteri di controllo e schemi.
export function safeNext(next: string | null | undefined, fallback = "/progetti"): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return fallback;
  try {
    const u = new URL(next, "https://x.invalid");
    if (u.origin !== "https://x.invalid") return fallback;
  } catch {
    return fallback;
  }
  return next;
}
