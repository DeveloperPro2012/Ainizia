import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAmount, paymentFailed, paymentReceived, subscriptionCanceled } from "./email-templates.ts";

test("pagamento ricevuto cita l'importo e porta all'abbonamento", () => {
  const m = paymentReceived("https://x.it", "29,00 €");
  assert.match(m.text, /29,00/);
  assert.match(m.html, /https:\/\/x\.it\/abbonamento/);
});

test("senza importo il testo resta corretto", () => {
  assert.doesNotMatch(paymentReceived("https://x.it", null).text, /di null/);
});

test("pagamento fallito e disdetta hanno oggetto e link", () => {
  assert.match(paymentFailed("https://x.it").subject, /non riuscito/);
  assert.match(subscriptionCanceled("https://x.it").html, /\/prezzi/);
});

test("l'html non lascia passare tag nel testo", () => {
  const m = paymentReceived('https://x.it/"><script>', null);
  assert.doesNotMatch(m.html, /<script>/);
});

test("importi: valuta e casi non validi", () => {
  assert.match(formatAmount(2900, "eur") ?? "", /29/);
  assert.equal(formatAmount(null, "eur"), null);
  assert.equal(formatAmount(100, "zzzz"), null);
});
