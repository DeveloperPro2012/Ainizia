import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_STORED_MESSAGES, cleanDocument, cleanStepId, cleanStoredMessages, cleanStoredSheet } from "./store-core.ts";

test("messaggi: ruoli validi, testi puliti, tetto al numero", () => {
  const m = cleanStoredMessages([
    { id: "a", role: "agent", text: "Ciao", at: 1, suggestions: ["Sì", "", "No", "x", "y", "z"] },
    { id: "b", role: "boh", text: "no" },
    { id: "c", role: "user", text: "   " },
    { id: "d", role: "user", text: "ok\u0000" },
  ]);
  assert.equal(m.length, 2);
  assert.equal(m[0].suggestions?.length, 4);
  assert.equal(m[1].text, "ok");
  assert.equal(cleanStoredMessages(Array.from({ length: 300 }, (_, i) => ({ id: `${i}`, role: "user", text: "x" }))).length, MAX_STORED_MESSAGES);
  assert.deepEqual(cleanStoredMessages("no"), []);
});

test("scheda: niente doppioni, campi vuoti scartati, origine sicura", () => {
  const s = cleanStoredSheet([
    { key: "a", label: "A", value: "1", source: "chat" },
    { key: "a", label: "A2", value: "2", source: "chat" },
    { key: "b", label: "", value: "x", source: "chat" },
    { key: "c", label: "C", value: "3", source: "qualcosa" },
  ]);
  assert.deepEqual(s.map((f) => f.key), ["a", "c"]);
  assert.equal(s[1].source, "chat");
});

test("step e documenti: id noto, documento troppo corto rifiutato", () => {
  assert.equal(cleanStepId("brand"), "brand");
  assert.equal(cleanStepId("x"), null);
  assert.equal(cleanDocument({ name: "N", document: "corto", technical: "" }), null);
  assert.ok(cleanDocument({ name: "N", document: "x".repeat(120), technical: "" }));
});
