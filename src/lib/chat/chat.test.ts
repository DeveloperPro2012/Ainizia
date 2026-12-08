import assert from "node:assert/strict";
import { test } from "node:test";
import { canSend, CHAT_LIMITS, remaining } from "./limits.ts";
import { briefFields } from "./brief.ts";
import { openingState, progress, reply, script } from "./mock-agent.ts";

const BRIEF = { type: "webapp", login: "email", idea: "Un gestionale per palestre" };

test("limiti: free 20, pro più alto, il conteggio non va sotto zero", () => {
  assert.equal(CHAT_LIMITS.free, 20);
  assert.ok(CHAT_LIMITS.pro > CHAT_LIMITS.free);
  assert.equal(remaining("free", 5), 15);
  assert.equal(remaining("free", 99), 0);
});

test("invio: vuoto, troppo lungo e limite raggiunto sono bloccati", () => {
  assert.deepEqual(canSend("free", 0, "   "), { ok: false, reason: "empty" });
  assert.deepEqual(canSend("free", 0, "x".repeat(2001)), { ok: false, reason: "long" });
  assert.deepEqual(canSend("free", 20, "ciao"), { ok: false, reason: "limit" });
  assert.deepEqual(canSend("pro", 20, "ciao"), { ok: true });
});

test("il questionario diventa le prime voci della scheda", () => {
  const f = briefFields(BRIEF);
  assert.ok(f.length >= 2);
  assert.ok(f.every((x) => x.source === "brief"));
  assert.equal(f.find((x) => x.key === "idea")?.value, "Un gestionale per palestre");
});

test("l'agente apre con due messaggi e la scheda già piena", () => {
  const s = openingState(BRIEF, "2026-12");
  assert.equal(s.messages.length, 2);
  assert.equal(s.messages[0].role, "agent");
  assert.ok(s.sheet.length >= 2);
  assert.equal(s.used, 0);
});

test("ogni risposta riempie la scheda, avanza e conta come messaggio", () => {
  let s = openingState(BRIEF, "2026-12");
  s = reply(s, BRIEF, "Palestra Forte");
  assert.equal(s.sheet.find((x) => x.key === "name")?.value, "Palestra Forte");
  assert.equal(s.step, 1);
  assert.equal(s.used, 1);
  assert.equal(s.messages.at(-1)?.role, "agent");
});

test("rispondere di nuovo alla stessa voce la sostituisce, non la duplica", () => {
  let s = openingState(BRIEF, "2026-12");
  s = reply(s, BRIEF, "A");
  s = { ...s, step: 0 };
  s = reply(s, BRIEF, "B");
  assert.equal(s.sheet.filter((x) => x.key === "name").length, 1);
  assert.equal(s.sheet.find((x) => x.key === "name")?.value, "B");
});

test("la scaletta finisce e poi l'agente resta disponibile", () => {
  let s = openingState(BRIEF, "2026-12");
  const n = script(BRIEF).length;
  for (let i = 0; i < n + 1; i++) s = reply(s, BRIEF, `risposta ${i}`);
  assert.deepEqual(progress(s, BRIEF), { done: n, total: n });
  assert.equal(s.messages.at(-1)?.role, "agent");
});

test("la scaletta cambia in base al tipo di prodotto", () => {
  const a = script({ type: "ecommerce" }).map((t) => t.key);
  const b = script({ type: "sito" }).map((t) => t.key);
  assert.ok(a.includes("catalog") && !b.includes("catalog"));
  assert.ok(b.includes("goal"));
});
