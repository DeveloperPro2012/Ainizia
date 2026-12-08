import assert from "node:assert/strict";
import { test } from "node:test";
import { ideaToQuestionnaire } from "./handoff.ts";

test("la descrizione dell'idea passa al questionario", () => {
  const out = ideaToQuestionnaire({ a1: "  Un servizio di esempio  " }, {});
  assert.equal(out.idea, "Un servizio di esempio");
});

test("non sovrascrive una descrizione già scritta e tiene le altre risposte", () => {
  const out = ideaToQuestionnaire({ a1: "Nuova" }, { idea: "Già scritta", type: "sito" });
  assert.equal(out.idea, "Già scritta");
  assert.equal(out.type, "sito");
});

test("una descrizione vuota o non di testo non cambia nulla", () => {
  assert.deepEqual(ideaToQuestionnaire({ a1: "   " }, { type: "sito" }), { type: "sito" });
  assert.deepEqual(ideaToQuestionnaire({ a1: 42 }, null), {});
  assert.deepEqual(ideaToQuestionnaire(null, undefined), {});
});

test("il testo lungo si taglia al limite del questionario", () => {
  const out = ideaToQuestionnaire({ a1: "x".repeat(5000) }, {});
  assert.equal((out.idea as string).length, 4000);
});

test("non modifica l'oggetto ricevuto", () => {
  const existing = { type: "sito" };
  ideaToQuestionnaire({ a1: "Esempio" }, existing);
  assert.deepEqual(existing, { type: "sito" });
});
