import assert from "node:assert/strict";
import { test } from "node:test";
import { CONSENT_VERSION, consentRequiredFor, hasConsent } from "./consent.ts";

test("il consenso vale solo con la versione attuale e la maggiore età", () => {
  assert.equal(hasConsent({ consent: { version: CONSENT_VERSION, adult: true } }), true);
  assert.equal(hasConsent({ consent: { version: "vecchia", adult: true } }), false);
  assert.equal(hasConsent({ consent: { version: CONSENT_VERSION, adult: false } }), false);
  assert.equal(hasConsent({ consent: { version: CONSENT_VERSION } }), false);
});

test("senza dati o con dati strani non c'è consenso", () => {
  assert.equal(hasConsent(null), false);
  assert.equal(hasConsent(undefined), false);
  assert.equal(hasConsent("x"), false);
  assert.equal(hasConsent({ consent: "si" }), false);
});

test("il consenso si chiede nell'area personale", () => {
  for (const p of ["/percorso", "/percorso/idea", "/progetti/abc", "/abbonamento", "/impostazioni", "/questionario"]) {
    assert.equal(consentRequiredFor(p, "GET"), true, p);
  }
});

test("pagine pubbliche, accesso, informative, ritorni e pagamenti restano liberi", () => {
  for (const p of ["/", "/prezzi", "/login", "/signup", "/consenso", "/privacy", "/termini", "/auth/callback", "/api/stripe/webhook", "/api/stripe/checkout", "/percorsi-altro"]) {
    assert.equal(consentRequiredFor(p, "GET"), false, p);
  }
});

test("le richieste che non sono GET non si bloccano", () => {
  assert.equal(consentRequiredFor("/percorso", "POST"), false);
});
