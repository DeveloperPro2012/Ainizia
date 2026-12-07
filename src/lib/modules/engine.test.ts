import assert from "node:assert/strict";
import { test } from "node:test";
import { badgeFor, getProgress, sectionsForPlan, statusOf, visibleList } from "./engine.ts";
import { sanitizeAnswers } from "./validate.ts";
import type { Answers, ModuleDef } from "./types.ts";

const t = (s: string) => ({ it: s, en: s });

const MOD: ModuleDef = {
  id: "prova",
  title: t("Prova"),
  sections: [
    {
      id: "a",
      title: t("A"),
      free: true,
      questions: [
        { id: "a1", kind: "text", label: t("testo"), help: t("aiuto") },
        {
          id: "a2",
          kind: "single",
          label: t("scelta"),
          help: t("aiuto"),
          options: [
            { value: "idea", label: t("idea"), help: t("aiuto") },
            { value: "live", label: t("attiva"), help: t("aiuto") },
          ],
        },
        { id: "a3", kind: "number", label: t("numero"), help: t("aiuto"), userEvidence: true, visibleIf: { question: "a2", isNot: ["idea"] } },
      ],
    },
    {
      id: "b",
      title: t("B"),
      questions: [
        { id: "b1", kind: "number-source", label: t("mercato"), help: t("aiuto") },
        { id: "b2", kind: "text", label: t("costi"), help: t("aiuto"), visibleIf: { question: "a1", answered: true } },
        {
          id: "b3",
          kind: "multi",
          label: t("multipla"),
          help: t("aiuto"),
          options: [
            { value: "x", label: t("x"), help: t("aiuto") },
            { value: "y", label: t("y"), help: t("aiuto") },
          ],
        },
      ],
    },
  ],
};

const ids = (a: Answers) => visibleList(MOD, a).map((x) => x.question.id);

test("le condizioni mostrano e nascondono le domande", () => {
  assert.deepEqual(ids({}), ["a1", "a2", "a3", "b1", "b3"]);
  assert.deepEqual(ids({ a2: { status: "answered", value: "idea" } }), ["a1", "a2", "b1", "b3"]);
  assert.deepEqual(ids({ a2: { status: "answered", value: "live" } }), ["a1", "a2", "a3", "b1", "b3"]);
  assert.ok(ids({ a1: { status: "answered", text: "ok" } }).includes("b2"));
});

test("«Non lo so» e una risposta vuota non fanno comparire la domanda condizionata", () => {
  assert.ok(!ids({ a1: { status: "unknown" } }).includes("b2"));
  assert.ok(!ids({ a1: { status: "answered", text: "   " } }).includes("b2"));
});

test("lo stato di una risposta dipende dal contenuto", () => {
  const q = MOD.sections[0].questions[1];
  assert.equal(statusOf(q, undefined), "empty");
  assert.equal(statusOf(q, { status: "answered", value: "inesistente" }), "empty");
  assert.equal(statusOf(q, { status: "answered", value: "live" }), "answered");
  assert.equal(statusOf(q, { status: "unknown" }), "unknown");
  assert.equal(statusOf(q, { status: "skipped" }), "skipped");
});

test("l'avanzamento conta risposte e «Non lo so», non le domande saltate", () => {
  const p = getProgress(MOD, {
    a1: { status: "answered", text: "idea" },
    a2: { status: "unknown" },
    a3: { status: "skipped" },
    b1: { status: "answered", number: 10 },
  });
  const a = p.sections[0];
  assert.equal(a.total, 3);
  assert.equal(a.answered, 1);
  assert.equal(a.unknown, 1);
  assert.equal(a.skipped, 1);
  assert.equal(a.done, 2);
  assert.equal(a.percent, 67);
  assert.equal(p.total, 6);
  assert.equal(p.done, 3);
  assert.equal(p.percent, 50);
});

test("le risposte alle domande nascoste non contano", () => {
  const p = getProgress(MOD, { a2: { status: "answered", value: "idea" }, a3: { status: "answered", number: 5 } });
  assert.equal(p.sections[0].total, 2);
  assert.equal(p.sections[0].answered, 1);
});

test("l'avanzamento si puo limitare alle sezioni del piano", () => {
  const p = getProgress(MOD, {}, ["a"]);
  assert.equal(p.sections.length, 1);
  assert.equal(p.total, 3);
  assert.equal(getProgress(MOD, {}).percent, 0);
});

test("il piano Free apre solo le sezioni gratuite", () => {
  assert.deepEqual(sectionsForPlan(MOD, "free").open.map((s) => s.id), ["a"]);
  assert.deepEqual(sectionsForPlan(MOD, "free").locked.map((s) => s.id), ["b"]);
  assert.equal(sectionsForPlan(MOD, "pro").locked.length, 0);
});

test("il badge «fonte verificata» non viene mai assegnato dal modulo 1", () => {
  const withSource = { status: "answered" as const, number: 100, source: "https://esempio.test/dati" };
  assert.equal(badgeFor(MOD.sections[1].questions[0], withSource), "hypothesis");
  assert.equal(badgeFor(MOD.sections[1].questions[0], { status: "answered", number: 100 }), "hypothesis");
  assert.equal(badgeFor(MOD.sections[0].questions[2], { status: "answered", number: 4 }), "user");
  assert.equal(badgeFor(MOD.sections[1].questions[0], { status: "unknown" }), null);
  assert.equal(badgeFor(MOD.sections[0].questions[0], { status: "answered", text: "x" }), null);
});

test("sanitizeAnswers scarta domande inventate, tipi sbagliati e link non http", () => {
  const out = sanitizeAnswers(MOD, {
    a1: { status: "answered", text: "  ciao  " },
    a2: { status: "answered", value: "non-esiste" },
    b1: { status: "answered", number: 50, source: "javascript:alert(1)" },
    b3: { status: "answered", values: ["x", "x", "z", 4] },
    zzz: { status: "answered", text: "intruso" },
  });
  assert.deepEqual(out, {
    a1: { status: "answered", text: "ciao" },
    b1: { status: "answered", number: 50 },
    b3: { status: "answered", values: ["x"] },
  });
});

test("sanitizeAnswers accetta un link https e taglia i testi lunghi", () => {
  const out = sanitizeAnswers(MOD, {
    a1: { status: "answered", text: "a".repeat(5000) },
    b1: { status: "answered", number: 5, source: "https://esempio.test/dati" },
  });
  assert.equal(out.a1.text?.length, 2000);
  assert.equal(out.b1.source, "https://esempio.test/dati");
});

test("sanitizeAnswers rispetta le sezioni consentite e rifiuta numeri non validi", () => {
  const raw = {
    a1: { status: "answered", text: "uno" },
    b1: { status: "answered", number: 5 },
    b3: { status: "unknown" },
  };
  assert.deepEqual(Object.keys(sanitizeAnswers(MOD, raw, ["a"])), ["a1"]);
  assert.deepEqual(sanitizeAnswers(MOD, { b1: { status: "answered", number: -1 } }), {});
  assert.deepEqual(sanitizeAnswers(MOD, { b1: { status: "answered", number: Infinity } }), {});
  assert.deepEqual(sanitizeAnswers(MOD, "testo"), {});
  assert.deepEqual(sanitizeAnswers(MOD, [1, 2]), {});
});
