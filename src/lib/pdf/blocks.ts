// Dal testo del pacchetto ai blocchi da impaginare nel PDF. Funzioni pure, senza librerie.
export type Block =
  | { t: "h1" | "h2" | "h3"; text: string; pageBreak?: boolean }
  | { t: "p"; text: string }
  | { t: "li"; text: string; marker: string }
  | { t: "mono"; text: string }
  | { t: "hr" }
  | { t: "gap" };

// I font standard dei PDF coprono il latino (accenti italiani inclusi) e pochi simboli.
// Il resto si sostituisce o si toglie, così non compaiono caratteri rotti.
const MAP: Record<string, string> = { "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "✓": "ok", "✔": "ok", "×": "x", "−": "-", " ": " ", " ": " ", "​": "" };
export function toPdfText(s: string): string {
  let out = "";
  for (const ch of s.replace(/\r/g, "")) {
    if (MAP[ch] !== undefined) out += MAP[ch];
    else {
      const c = ch.codePointAt(0)!;
      const ok = c === 9 || c === 10 || (c >= 32 && c <= 126) || (c >= 160 && c <= 255) || "–—‘’“”…€•".includes(ch);
      if (ok) out += ch;
    }
  }
  return out;
}

const inline = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .trim();

// Documento scritto dall'agente (Markdown semplice).
export function parseMarkdown(md: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ t: "p", text: inline(para.join(" ")) });
    para = [];
  };
  for (const raw of toPdfText(md).split("\n")) {
    const line = raw.trimEnd();
    let m: RegExpExecArray | null;
    if (!line.trim()) flush();
    else if ((m = /^(#{1,3})\s+(.*)$/.exec(line))) {
      flush();
      blocks.push({ t: (`h${m[1].length}` as "h1" | "h2" | "h3"), text: inline(m[2]) });
    } else if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      flush();
      blocks.push({ t: "hr" });
    } else if ((m = /^\s*[-*]\s+(.*)$/.exec(line))) {
      flush();
      blocks.push({ t: "li", marker: "-", text: inline(m[1]) });
    } else if ((m = /^\s*(\d+)[.)]\s+(.*)$/.exec(line))) {
      flush();
      blocks.push({ t: "li", marker: `${m[1]}.`, text: inline(m[2]) });
    } else para.push(line.trim());
  }
  flush();
  return blocks;
}

// Report tecnico (testo semplice con i prompt): resta a righe fisse, in carattere a spaziatura
// fissa, perché i prompt si copiano così come sono. I titoli noti diventano intestazioni.
export function parsePlain(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of toPdfText(text).split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (/^Report Ainizia: /.test(line)) blocks.push({ t: "h2", text: line });
    else if (line === "Prompt a passi") blocks.push({ t: "h2", text: line, pageBreak: true });
    else if (/^Passo \d+ di \d+: /.test(line)) blocks.push({ t: "h3", text: line });
    else blocks.push({ t: "mono", text: line });
  }
  return blocks;
}

export function buildBlocks(document: string, technical: string): Block[] {
  const doc = parseMarkdown(document);
  const tech = parsePlain(technical);
  if (!technical.trim()) return doc;
  return [...doc, { t: "gap" }, { t: "h1", text: "Stack e prompt", pageBreak: true }, ...tech];
}
