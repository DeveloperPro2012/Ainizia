import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBlocks, parseMarkdown, parsePlain, toPdfText } from "./blocks.ts";

test("testo: tiene gli accenti italiani, sostituisce le frecce, toglie gli emoji", () => {
  assert.equal(toPdfText("Perché è così → ok 😀"), "Perché è così -> ok ");
  assert.equal(toPdfText("Costo: 10 € – “ok”"), "Costo: 10 € – “ok”");
});

test("markdown: titoli, elenchi, numerati, paragrafi uniti, segni tolti", () => {
  const b = parseMarkdown("# Titolo\n\n## In breve\nUna riga **forte**\ncontinua.\n\n- uno\n- due\n\n1. primo\n2. secondo\n\n---\n[link](https://x.it)");
  assert.deepEqual(b.map((x) => x.t), ["h1", "h2", "p", "li", "li", "li", "li", "hr", "p"]);
  assert.equal((b[2] as { text: string }).text, "Una riga forte continua.");
  assert.equal((b[5] as { marker: string }).marker, "1.");
  assert.equal((b[8] as { text: string }).text, "link (https://x.it)");
});

test("testo tecnico: titoli noti e passi diventano intestazioni, il resto resta a righe", () => {
  const b = parsePlain("Report Ainizia: Web app\n\nPrompt a passi\nPasso 1 di 3: Base\ncodice  qui");
  assert.equal(b[0].t, "h2");
  assert.equal(b[2].t, "h2");
  assert.equal((b[2] as { pageBreak?: boolean }).pageBreak, true);
  assert.equal(b[3].t, "h3");
  assert.equal(b[4].t, "mono");
  assert.equal((b[1] as { text: string }).text, "");
});

test("pacchetto: documento, poi stack e prompt su una pagina nuova", () => {
  const b = buildBlocks("# A\ntesto", "riga");
  const i = b.findIndex((x) => x.t === "h1" && (x as { text: string }).text === "Stack e prompt");
  assert.ok(i > 0);
  assert.equal((b[i] as { pageBreak?: boolean }).pageBreak, true);
});
