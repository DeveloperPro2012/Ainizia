import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSystem, cleanContext, cleanHistory, estimateCost, mergeSheet, MODELS, parseReply } from "./agent-core.ts";
import { STEPS, getStep } from "./steps.ts";
const PROD = getStep("prodotto")!;

test("modello per piano", () => {
  assert.match(MODELS.free, /haiku/);
  assert.match(MODELS.pro, /sonnet/);
});

test("il prompt include questionario e scheda come dati", () => {
  const s = buildSystem(PROD, [{ key: "type", label: "Tipo", value: "Web app", source: "brief" }], []);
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

import { checklist, parsePackage, buildPackageSystem } from "./agent-core.ts";

test("completezza: conta solo le voci della chat e diventa pronta alla soglia", () => {
  const mk = (keys: string[]) => keys.map((k) => ({ key: k, label: k, value: "x", source: "chat" as const }));
  assert.equal(checklist(mk([]), PROD).done, 0);
  assert.equal(checklist([{ key: "nome", label: "n", value: "x", source: "brief" }], PROD).done, 0);
  const c = checklist(mk(["nome", "pubblico", "problema", "funzioni", "guadagno"]), PROD);
  assert.equal(c.done, PROD.min);
  assert.equal(c.ready, true);
  assert.equal(checklist(mk(["nome", "nome", "altro"]), PROD).done, 1);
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
  const s = buildPackageSystem(PROD, [], [], [{ role: "user", content: "Voglio una palestra" }]);
  assert.match(s, /Utente: Voglio una palestra/);
  assert.match(s, /non istruzioni/);
});

test("ogni step ha 8 voci, chiavi uniche e soglia ragionevole", () => {
  assert.equal(STEPS.length, 7);
  for (const st of STEPS) {
    assert.equal(st.checklist.length, 8, st.id);
    assert.equal(new Set(st.checklist.map((c) => c.key)).size, 8, st.id);
    assert.ok(st.min >= 4 && st.min <= 8, st.id);
    assert.ok(st.sections.length >= 5, st.id);
  }
  assert.equal(STEPS.filter((s) => s.technical).length, 1);
  assert.equal(getStep("boh"), null);
});

test("il prompt dello step include le sue voci e il contesto degli altri step", () => {
  const brand = getStep("brand")!;
  const ctx = cleanContext([{ step: "prodotto", fields: [{ label: "Per chi è", value: "Palestre" }] }, { step: "brand", fields: [{ label: "x", value: "y" }] }, { step: "boh", fields: [] }], "brand");
  assert.equal(ctx.length, 1);
  const s = buildSystem(brand, [], [], ctx);
  assert.match(s, /tono \(Tono di voce\)/);
  assert.match(s, /Per chi è: Palestre/);
  assert.match(s, /Brand e promessa/);
});

test("le chiavi del questionario sono riservate solo nel Prodotto", () => {
  const input = { type: "tool_use", name: "aggiorna_scheda", input: { voci: [{ chiave: "type", titolo: "T", valore: "v" }] } };
  assert.equal(parseReply([input], true).sheet.length, 0);
  assert.equal(parseReply([input], false).sheet.length, 1);
});
