import assert from "node:assert/strict";
import { test } from "node:test";
import { moduleForPlan, openSectionIds } from "./gating.ts";
import { IDEA_360 } from "./idea-360.ts";

test("per il Free arriva solo la sezione A con le domande", () => {
  const m = moduleForPlan(IDEA_360, "free");
  assert.equal(m.sections.length, 8);
  assert.equal(m.sections[0].questions.length, 5);
  for (const s of m.sections.slice(1)) {
    assert.equal(s.locked, true);
    assert.equal(s.questions.length, 0);
  }
  assert.deepEqual(openSectionIds(IDEA_360, "free"), ["a"]);
});

test("nel modulo mandato al Free non compare nessun testo delle sezioni riservate", () => {
  const sent = JSON.stringify(moduleForPlan(IDEA_360, "free"));
  for (const s of IDEA_360.sections.filter((x) => !x.free)) {
    for (const q of s.questions) {
      assert.ok(!sent.includes(q.label.it), `${q.id} it`);
      assert.ok(!sent.includes(q.label.en), `${q.id} en`);
      assert.ok(!sent.includes(q.help.it), `${q.id} help`);
    }
  }
});

test("il Pro riceve il modulo completo", () => {
  const m = moduleForPlan(IDEA_360, "pro");
  assert.equal(m.sections.reduce((n, s) => n + s.questions.length, 0), 41);
  assert.equal(openSectionIds(IDEA_360, "pro").length, 8);
});
