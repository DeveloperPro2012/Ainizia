import assert from "node:assert/strict";
import { test } from "node:test";
import { validateSignup } from "./signup-validate.ts";

const OK = { email: "  Mario@Esempio.it ", password: "una-password-lunga-1", firstName: "Mario", lastName: "Rossi", country: "Italia", company: "", source: "", marketing: false };

test("dati validi: email in minuscolo e campi ripuliti", () => {
  const r = validateSignup(OK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.data.email, "mario@esempio.it");
    assert.equal(r.data.firstName, "Mario");
    assert.equal(r.data.marketing, false);
  }
});

test("la casella commerciale vale solo se è vera", () => {
  const yes = validateSignup({ ...OK, marketing: true });
  const text = validateSignup({ ...OK, marketing: "true" });
  assert.equal(yes.ok && yes.data.marketing, true);
  assert.equal(text.ok && text.data.marketing, false);
});

test("email non valida", () => {
  for (const email of ["", "mario", "mario@", "mario@esempio", "a b@esempio.it"]) {
    assert.equal(validateSignup({ ...OK, email }).ok, false, email);
  }
});

test("password: lunghezza minima e massima", () => {
  assert.equal(validateSignup({ ...OK, password: "corta" }).ok, false);
  assert.equal(validateSignup({ ...OK, password: "x".repeat(73) }).ok, false);
  assert.equal(validateSignup({ ...OK, password: "x".repeat(10) }).ok, true);
});

test("la password non contiene l'email", () => {
  assert.equal(validateSignup({ ...OK, email: "mario@esempio.it", password: "mario-segreta-12" }).ok, false);
  assert.equal(validateSignup({ ...OK, email: "mario@esempio.it", password: "mario@esempio.it" }).ok, false);
});

test("nome, cognome e paese obbligatori", () => {
  assert.equal(validateSignup({ ...OK, firstName: "  " }).ok, false);
  assert.equal(validateSignup({ ...OK, lastName: "" }).ok, false);
  assert.equal(validateSignup({ ...OK, country: "I" }).ok, false);
});

test("azienda e provenienza sono facoltativi ma limitati", () => {
  assert.equal(validateSignup({ ...OK, company: "Esempio Srl", source: "Un amico" }).ok, true);
  assert.equal(validateSignup({ ...OK, company: "x".repeat(101) }).ok, false);
  assert.equal(validateSignup({ ...OK, source: "x".repeat(61) }).ok, false);
});

test("caratteri pericolosi tolti e ingressi strani rifiutati", () => {
  const r = validateSignup({ ...OK, firstName: "<b>Mario</b>" });
  assert.equal(r.ok && r.data.firstName, "bMario/b");
  assert.equal(validateSignup(null).ok, false);
  assert.equal(validateSignup("x").ok, false);
});
