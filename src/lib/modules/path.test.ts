import assert from "node:assert/strict";
import { test } from "node:test";
import { ideaGate, productProgress, STAGES } from "./path.ts";

test("le tappe sono sette, in ordine, e solo Idea e Prodotto sono aperte", () => {
  assert.deepEqual(STAGES.map((s) => s.n), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(STAGES.filter((s) => s.status === "active").map((s) => s.id), ["idea", "product"]);
  for (const s of STAGES) {
    if (s.status === "soon") assert.equal(s.href, undefined, s.id);
    else assert.ok(s.href, s.id);
    assert.ok(s.title.it && s.title.en && s.desc.it && s.desc.en);
  }
});

test("il Prodotto è raggiungibile attraverso l'avviso, non direttamente", () => {
  assert.equal(STAGES.find((s) => s.id === "product")?.href, "/percorso/prodotto");
});

test("l'avanzamento del questionario tecnico si legge dalla bozza", () => {
  assert.equal(productProgress(null), 0);
  assert.equal(productProgress("testo"), 0);
  assert.equal(productProgress([1]), 0);
  assert.equal(productProgress({}), 0);
  const some = productProgress({ type: "sito" });
  assert.ok(some > 0 && some < 100, String(some));
});

test("il blocco morbido avvisa se la tappa 1 non è conclusa, senza impedire nulla", () => {
  assert.equal(ideaGate(0), "none");
  assert.equal(ideaGate(40), "partial");
  assert.equal(ideaGate(99), "partial");
  assert.equal(ideaGate(100), "ok");
});
