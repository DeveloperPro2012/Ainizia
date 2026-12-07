import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeAnswers, moduleDraftKey, parseDraft, serializeDraft } from "./storage.ts";
import { IDEA_360 } from "./idea-360.ts";

test("la bozza salvata si rilegge uguale", () => {
  const raw = serializeDraft({ answers: { a1: { status: "answered", text: "Esempio Srl" } }, at: "a2" });
  assert.deepEqual(parseDraft(IDEA_360, raw), { answers: { a1: { status: "answered", text: "Esempio Srl" } }, at: "a2" });
});

test("una bozza rovinata o assente riparte da zero", () => {
  assert.deepEqual(parseDraft(IDEA_360, null), { answers: {} });
  assert.deepEqual(parseDraft(IDEA_360, "{non json"), { answers: {} });
  assert.deepEqual(parseDraft(IDEA_360, "[1,2]"), { answers: {}, at: undefined });
});

test("la bozza di un Free non riporta risposte delle sezioni riservate", () => {
  const raw = serializeDraft({ answers: { a1: { status: "answered", text: "ok" }, b1: { status: "answered", text: "riservata" } } });
  assert.deepEqual(Object.keys(parseDraft(IDEA_360, raw, ["a"]).answers), ["a1"]);
});

test("unendo account e bozza non si perde nessuna risposta", () => {
  const remote = { a1: { status: "answered" as const, text: "account" }, a2: { status: "answered" as const, text: "solo account" } };
  const local = { a1: { status: "answered" as const, text: "bozza" }, a3: { status: "unknown" as const } };
  const merged = mergeAnswers(remote, local);
  assert.deepEqual(Object.keys(merged).sort(), ["a1", "a2", "a3"]);
  assert.equal(merged.a1.text, "bozza");
  assert.equal(merged.a2.text, "solo account");
  assert.deepEqual(mergeAnswers({}, {}), {});
});

test("la chiave della bozza dipende dal modulo", () => {
  assert.equal(moduleDraftKey("idea"), "ainizia-module-idea");
});
