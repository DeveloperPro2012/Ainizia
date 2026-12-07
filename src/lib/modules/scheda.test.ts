import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { IDEA_360 } from "./idea-360.ts";
import { COMPLETE, MANY_UNKNOWN, NO_SOURCE, PARTIAL } from "./scheda.fixtures.ts";
import { buildScheda, DISCLAIMER } from "./scheda.ts";
import { METTIMI_ALLA_PROVA } from "./prompts.ts";

const GOLDEN_DIR = new URL("./golden/", import.meta.url);

// Confronto con un file di riferimento. Se il file manca, o se si lancia il test con
// UPDATE_GOLDEN=1, viene (ri)creato e va riletto e approvato a mano prima del commit:
// da quel momento ogni cambio del testo fa fallire il test.
function golden(name: string, actual: string) {
  const file = new URL(name, GOLDEN_DIR);
  if (process.env.UPDATE_GOLDEN === "1" || !existsSync(file)) {
    mkdirSync(GOLDEN_DIR, { recursive: true });
    writeFileSync(file, actual);
    return;
  }
  assert.equal(actual, readFileSync(file, "utf8"), `${name} e cambiato`);
}

const pro = (a: typeof COMPLETE, lang: "it" | "en" = "it") => buildScheda(IDEA_360, a, lang, "pro");

test("caso completo: tutto descritto, nessuna lacuna", () => {
  const s = pro(COMPLETE);
  assert.equal(s.preview, false);
  assert.deepEqual(s.completeness, { percent: 100, answered: 41, total: 41 });
  assert.deepEqual(s.gaps, []);
  const ids = s.hypotheses.map((h) => h.id);
  for (const id of ["b6", "c1", "c2", "c4", "e1", "e2", "e3", "f2", "f4", "f5"]) assert.ok(ids.includes(id), id);
  assert.equal(s.hypotheses.find((h) => h.id === "b6")?.badge, "user");
  assert.equal(s.hypotheses.find((h) => h.id === "e3")?.badge, "hypothesis");
  assert.equal(s.hypotheses.find((h) => h.id === "e3")?.source, "https://esempio.test/statistiche");
  assert.equal(s.warnings.length, 2);
  assert.match(s.warnings.join(" "), /professionista/);
  assert.deepEqual(s.risks, ["Pochi ristoranti disposti a pagare."]);
  golden("complete.it.md", s.markdown);
});

test("caso parziale: le domande condizionate nascoste non contano e le lacune sono elencate", () => {
  const s = pro(PARTIAL);
  // A5 = «Solo un'idea» nasconde B6; F3 senza risposta nasconde F4.
  assert.equal(s.completeness.total, 39);
  assert.equal(s.completeness.answered, 8);
  assert.equal(s.completeness.percent, 21);
  assert.equal(s.gaps.length, 31);
  assert.ok(!s.gaps.some((g) => g.id === "b6" || g.id === "f4"));
  assert.deepEqual(s.hypotheses.map((h) => h.id), ["c1"]);
  // Dati personali: la risposta è «No», nessun avviso su quel punto; regole mai esaminate: avviso.
  assert.equal(s.warnings.length, 1);
  assert.match(s.warnings[0], /Regole, licenze/);
  golden("partial.it.md", s.markdown);
});

test("molti «Non lo so»: diventano lacune, non blocchi, e non producono ipotesi", () => {
  const s = pro(MANY_UNKNOWN);
  assert.equal(s.completeness.total, 40);
  assert.equal(s.completeness.answered, 1);
  assert.equal(s.completeness.percent, 3);
  assert.equal(s.gaps.length, 39);
  assert.ok(s.gaps.some((g) => g.id === "a2" && g.reason === "unknown"));
  assert.ok(s.gaps.some((g) => g.id === "b6" && g.reason === "empty"));
  assert.deepEqual(s.hypotheses, []);
  assert.equal(s.warnings.length, 2);
  assert.match(s.warnings[0], /Non è chiaro se verranno trattati dati personali/);
  assert.match(s.nextStep, /colmare le lacune/);
});

test("dati senza fonte: restano ipotesi non verificate, l'unico dato dell'utente sono le conversazioni", () => {
  const s = pro(NO_SOURCE);
  const byId = Object.fromEntries(s.hypotheses.map((h) => [h.id, h]));
  assert.equal(byId.b6.badge, "user");
  for (const id of ["c4", "e3", "f2", "f4"]) assert.equal(byId[id].badge, "hypothesis", id);
  assert.equal(byId.e3.source, undefined);
  assert.ok(!s.hypotheses.some((h) => h.badge === "verified"));
  assert.match(s.markdown, /\[Ipotesi non verificata\] Quanto è grande il mercato/);
  assert.match(s.markdown, /\[Dato dell'utente\] Se ne è già parlato/);
});

test("nessuna scheda assegna mai «Fonte verificata»", () => {
  for (const a of [COMPLETE, PARTIAL, MANY_UNKNOWN, NO_SOURCE]) {
    assert.ok(!pro(a).hypotheses.some((h) => h.badge === "verified"));
    assert.doesNotMatch(pro(a).markdown, /Fonte verificata/);
  }
});

test("Free: solo anteprima della sezione A, senza il resto", () => {
  const s = buildScheda(IDEA_360, COMPLETE, "it", "free");
  assert.equal(s.preview, true);
  assert.equal(s.markdown, "");
  assert.deepEqual(s.completeness, { percent: 100, answered: 5, total: 5 });
  assert.deepEqual(s.hypotheses, []);
  assert.deepEqual(s.risks, []);
  assert.deepEqual(s.warnings, []);
  assert.ok(s.lockedNote);
  const json = JSON.stringify(s);
  for (const secret of ["durante il servizio", "Pochi ristoranti disposti a pagare", "esempio.test/statistiche", "Programmazione"]) {
    assert.ok(!json.includes(secret), secret);
  }
  assert.deepEqual(s.summary.map((x) => x.label), ["Idea", "Tipo di attività", "A che punto è"]);
});

test("in inglese le etichette e l'avviso fisso sono in inglese", () => {
  const s = pro(COMPLETE, "en");
  assert.equal(s.disclaimer, DISCLAIMER.en);
  assert.match(s.markdown, /^# Idea sheet/);
  assert.match(s.markdown, /Completeness index/);
  assert.match(s.warnings.join(" "), /consult a professional/);
  assert.doesNotMatch(s.markdown, /Sintesi|Lacune/);
});

test("l'avviso fisso c'è sempre e non ci sono giudizi, punteggi o promesse", () => {
  const all = [pro(COMPLETE), pro(PARTIAL), pro(MANY_UNKNOWN), pro(NO_SOURCE), buildScheda(IDEA_360, COMPLETE, "it", "free")];
  for (const s of all) {
    assert.equal(s.disclaimer, DISCLAIMER.it);
    const text = JSON.stringify(s);
    assert.doesNotMatch(text, /punteggio|score|garantit|successo assicurato|idea (è )?(buona|valida)\b/i);
  }
  for (const s of all.filter((x) => !x.preview)) assert.ok(s.markdown.includes(DISCLAIMER.it));
});

test("la scheda è una funzione pura: stesso ingresso, stessa uscita, ingresso non modificato", () => {
  const before = JSON.stringify(PARTIAL);
  assert.deepEqual(pro(PARTIAL), pro(PARTIAL));
  assert.equal(JSON.stringify(PARTIAL), before);
});

test("il prompt «Mettimi alla prova» esiste in italiano e in inglese e non promette risultati", () => {
  assert.match(METTIMI_ALLA_PROVA.it, /Non dirmi mai che l'idea è valida/);
  assert.match(METTIMI_ALLA_PROVA.en, /Never tell me the idea is valid/);
  assert.match(METTIMI_ALLA_PROVA.it, /ipotesi non verificata/);
});
