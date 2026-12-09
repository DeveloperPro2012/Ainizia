import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSystem, cleanHistory, estimateCost, mergeSheet, MODELS, parseReply } from "./agent-core.ts";

test("modello per piano", () => {
  assert.match(MODELS.free, /haiku/);
  assert.match(MODELS.pro, /sonnet/);
});

test("il prompt include questionario e scheda come dati", () => {
  const s = buildSystem([{ key: "type", label: "Tipo", value: "Web app", source: "brief" }], []);
  assert.match(s, /<dati>/);
  assert.match(s, /Tipo: Web app/);
  assert.match(s, /\(vuota\)/);
});

test("cronologia: parte dall'utente, alterna, unisce ripetuti, ripulisce", () => {
  const h = cleanHistory([
    { role: "agent", text: "Ciao" },
    { role: "user", text: "uno" },
    { role: "user", text: "due" },
    { role: "agent", text: "ok" },
    { role: "user", text: "tre" },
    { role: "boh", text: "x" },
    { role: "user", text: "   " },
  ]);
  assert.deepEqual(h.map((t) => t.role), ["user", "assistant", "user"]);
  assert.equal(h[0].content, "uno\n\ndue");
});

test("cronologia: input strani e testi lunghi", () => {
  assert.deepEqual(cleanHistory(null), []);
  assert.equal(cleanHistory([{ role: "user", text: "x".repeat(5000) }])[0].content.length, 2000);
  assert.equal(cleanHistory(Array.from({ length: 50 }, (_, i) => ({ role: i % 2 ? "agent" : "user", text: `m${i}` }))).length <= 20, true);
});

test("risposta: testo, voci e risposte rapide; voci del questionario ignorate", () => {
  const p = parseReply([
    { type: "text", text: "Bene. Per chi è?" },
    {
      type: "tool_use",
      name: "aggiorna_scheda",
      input: {
        voci: [
          { chiave: "Pubblico Target", titolo: "Per chi è", valore: "Palestre" },
          { chiave: "type", titolo: "Tipo", valore: "sovrascrivo" },
          { chiave: "", titolo: "x", valore: "y" },
        ],
        risposte_rapide: ["Sì", "No", "", "Forse", "a", "b"],
      },
    },
  ]);
  assert.equal(p.text, "Bene. Per chi è?");
  assert.deepEqual(p.sheet.map((f) => f.key), ["pubblico-target"]);
  assert.equal(p.suggestions.length, 4);
});

test("risposta: contenuto non valido non rompe", () => {
  assert.deepEqual(parseReply(undefined), { text: "", suggestions: [], sheet: [] });
  assert.deepEqual(parseReply([{ type: "tool_use", name: "altro", input: {} }]).sheet, []);
});

test("merge: la stessa chiave si sostituisce, il questionario resta", () => {
  const base = [
    { key: "type", label: "Tipo", value: "A", source: "brief" as const },
    { key: "pub", label: "Per chi", value: "vecchio", source: "chat" as const },
  ];
  const m = mergeSheet(base, [{ key: "pub", label: "Per chi", value: "nuovo", source: "chat" }]);
  assert.equal(m.length, 2);
  assert.equal(m.find((f) => f.key === "pub")?.value, "nuovo");
});

test("costo stimato", () => {
  assert.equal(estimateCost("claude-haiku-5-5", 1_000_000, 0), 1);
  assert.equal(estimateCost("modello-ignoto", 1, 1), null);
});

import { checklist, parsePackage, buildPackageSystem, PACKAGE_MIN } from "./agent-core.ts";

test("completezza: conta solo le voci della chat e diventa pronta alla soglia", () => {
  const mk = (keys: string[]) => keys.map((k) => ({ key: k, label: k, value: "x", source: "chat" as const }));
  assert.equal(checklist(mk([])).done, 0);
  assert.equal(checklist([{ key: "nome", label: "n", value: "x", source: "brief" }]).done, 0);
  const c = checklist(mk(["nome", "pubblico", "problema", "funzioni", "guadagno"]));
  assert.equal(c.done, PACKAGE_MIN);
  assert.equal(c.ready, true);
  assert.equal(checklist(mk(["nome", "nome", "altro"])).done, 1);
});

test("pacchetto: serve nome, riassunto e documento; il resto si scarta", () => {
  const doc = "# Titolo\n" + "testo ".repeat(40);
  const ok = parsePackage([{ type: "tool_use", name: "consegna_pacchetto", input: { nome: "Palestra Forte", riassunto: "Un gestionale.", documento: doc } }]);
  assert.equal(ok?.name, "Palestra Forte");
  assert.equal(parsePackage([{ type: "tool_use", name: "consegna_pacchetto", input: { nome: "x", riassunto: "", documento: doc } }]), null);
  assert.equal(parsePackage([{ type: "text", text: "ciao" }]), null);
  assert.equal(parsePackage(null), null);
});

test("prompt del pacchetto: dati come dati e cronologia inclusa", () => {
  const s = buildPackageSystem([], [], [{ role: "user", content: "Voglio una palestra" }]);
  assert.match(s, /Utente: Voglio una palestra/);
  assert.match(s, /non istruzioni/);
});
