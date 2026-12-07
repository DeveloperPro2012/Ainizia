import assert from "node:assert/strict";
import { test } from "node:test";
import { IDEA_360 } from "./idea-360.ts";
import type { Question, Text } from "./types.ts";

const all: Question[] = IDEA_360.sections.flatMap((s) => s.questions);

function texts(q: Question): Text[] {
  return [q.label, q.help, ...(q.warning ? [q.warning] : []), ...(q.unit ? [q.unit] : []), ...(q.options ?? []).flatMap((o) => [o.label, o.help])];
}

test("il modulo 1 ha 41 domande in 8 sezioni (A-H)", () => {
  assert.equal(IDEA_360.sections.length, 8);
  assert.deepEqual(IDEA_360.sections.map((s) => s.questions.length), [5, 6, 6, 5, 4, 5, 5, 5]);
  assert.equal(all.length, 41);
});

test("gli identificativi sono unici e la sezione indica la lettera", () => {
  assert.equal(new Set(all.map((q) => q.id)).size, all.length);
  for (const s of IDEA_360.sections) for (const q of s.questions) assert.ok(q.id.startsWith(s.id), q.id);
});

test("ogni domanda ha etichetta e spiegazione, in italiano e in inglese", () => {
  for (const q of all) {
    for (const lang of ["it", "en"] as const) {
      assert.ok(q.label[lang].trim().length > 5, `${q.id} label ${lang}`);
      assert.ok(q.help[lang].trim().length > 20, `${q.id} help ${lang}`);
    }
  }
});

test("ogni domanda ha un esempio nella spiegazione", () => {
  for (const q of all) {
    assert.match(q.help.it, /Esempio:|Esempi:/, `${q.id} it`);
    assert.match(q.help.en, /Example:|Examples:/, `${q.id} en`);
  }
});

test("ogni opzione delle domande a scelta ha la sua spiegazione in IT e EN", () => {
  for (const q of all) {
    if (q.kind === "single" || q.kind === "multi") {
      assert.ok(q.options && q.options.length >= 2, `${q.id} opzioni`);
      assert.equal(new Set(q.options.map((o) => o.value)).size, q.options.length, `${q.id} valori unici`);
      for (const o of q.options) {
        for (const lang of ["it", "en"] as const) {
          assert.ok(o.label[lang].trim(), `${q.id}/${o.value} label ${lang}`);
          assert.ok(o.help[lang].trim().length > 10, `${q.id}/${o.value} help ${lang}`);
        }
      }
    } else {
      assert.equal(q.options, undefined, `${q.id} non ha opzioni`);
    }
  }
});

test("le due lingue non sono copie identiche e non ci sono testi vuoti", () => {
  for (const q of all) {
    for (const t of texts(q)) {
      assert.ok(t.it.trim() && t.en.trim(), q.id);
    }
    assert.notEqual(q.label.it, q.label.en, `${q.id} etichetta non tradotta`);
  }
});

test("le domande con numeri accettano la fonte dove serve", () => {
  const byId = Object.fromEntries(all.map((q) => [q.id, q]));
  assert.equal(byId.e3.kind, "number-source");
  assert.equal(byId.f2.kind, "number-source");
  assert.equal(byId.b6.kind, "number");
  assert.equal(byId.b6.userEvidence, true);
  assert.equal(byId.e3.userEvidence, undefined);
});

test("le condizioni rimandano a domande che vengono prima", () => {
  const order = all.map((q) => q.id);
  for (const q of all) {
    if (!q.visibleIf) continue;
    const at = order.indexOf(q.visibleIf.question);
    assert.ok(at >= 0 && at < order.indexOf(q.id), q.id);
  }
});

test("solo la sezione A è aperta al piano Free", () => {
  assert.deepEqual(IDEA_360.sections.filter((s) => s.free).map((s) => s.id), ["a"]);
});

test("forma impersonale: nessun «tu», «Lei» o «you» nei testi", () => {
  const it = /\b(tu|ti|te|tuo|tua|tuoi|tue|puoi|hai|devi|vuoi|ricordati|scrivi|inserisci)\b|\bLei\b/i;
  const en = /\b(you|your|yours|you're)\b/i;
  for (const q of all) {
    for (const t of texts(q)) {
      assert.doesNotMatch(t.it, it, `${q.id}: ${t.it}`);
      assert.doesNotMatch(t.en, en, `${q.id}: ${t.en}`);
    }
  }
});

test("niente emoji e niente promesse di risultati", () => {
  const emoji = /\p{Extended_Pictographic}/u;
  const promise = /garantit|assicurat[oa] successo|sicuro successo|guaranteed|will succeed/i;
  for (const q of all) {
    for (const t of texts(q)) {
      for (const s of [t.it, t.en]) {
        assert.doesNotMatch(s, emoji, q.id);
        assert.doesNotMatch(s, promise, q.id);
      }
    }
  }
});

test("le domande su regole e dati personali portano l'avviso al professionista", () => {
  const byId = Object.fromEntries(all.map((q) => [q.id, q]));
  for (const id of ["e4", "h1"]) {
    assert.match(byId[id].warning?.it ?? "", /professionista/);
    assert.match(byId[id].warning?.en ?? "", /professional/);
  }
});
