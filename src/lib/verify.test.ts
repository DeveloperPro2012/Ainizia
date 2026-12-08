import assert from "node:assert/strict";
import { test } from "node:test";
import { checkVerify, passwordRecently, requiresCode, signVerify, verifyGateActive } from "./verify.ts";

const SECRET = "segreto-di-prova-solo-per-i-test-0123456789";
const USER = "11111111-2222-3333-4444-555555555555";

test("un cookie firmato bene è valido per lo stesso utente", async () => {
  const v = await signVerify(USER, SECRET);
  assert.equal(await checkVerify(v, USER, SECRET), true);
});

test("cambia utente, segreto o firma e non è più valido", async () => {
  const v = await signVerify(USER, SECRET);
  assert.equal(await checkVerify(v, "altro-utente", SECRET), false);
  assert.equal(await checkVerify(v, USER, SECRET + "x"), false);
  assert.equal(await checkVerify(v.slice(0, -2) + "zz", USER, SECRET), false);
});

test("scade dopo 30 giorni", async () => {
  const t0 = 1_800_000_000_000;
  const v = await signVerify(USER, SECRET, t0);
  assert.equal(await checkVerify(v, USER, SECRET, t0 + 29 * 86400000), true);
  assert.equal(await checkVerify(v, USER, SECRET, t0 + 31 * 86400000), false);
});

test("valori mancanti o rovinati non passano", async () => {
  assert.equal(await checkVerify(undefined, USER, SECRET), false);
  assert.equal(await checkVerify("", USER, SECRET), false);
  assert.equal(await checkVerify("a.b", USER, SECRET), false);
  assert.equal(await checkVerify("a.b.c.d", USER, SECRET), false);
  const v = await signVerify(USER, SECRET);
  assert.equal(await checkVerify(v, USER, undefined), false);
});

test("il codice si chiede solo a chi entra con email e password", () => {
  assert.equal(requiresCode({ provider: "email" }), true);
  assert.equal(requiresCode({ provider: "google" }), false);
  assert.equal(requiresCode({ provider: "apple" }), false);
  assert.equal(requiresCode(null), false);
});

test("la password conta solo se è recente", () => {
  const now = 1_800_000_000_000;
  const s = Math.floor(now / 1000);
  assert.equal(passwordRecently([{ method: "password", timestamp: s - 60 }], now), true);
  assert.equal(passwordRecently([{ method: "password", timestamp: s - 3600 }], now), false);
  assert.equal(passwordRecently([{ method: "otp", timestamp: s }], now), false);
  assert.equal(passwordRecently([{ method: "password", timestamp: s + 7200 }], now), false);
  assert.equal(passwordRecently(undefined, now), false);
});

test("senza segreto il controllo è spento solo fuori dalla produzione", () => {
  assert.equal(verifyGateActive(undefined, "development"), false);
  assert.equal(verifyGateActive(undefined, "production"), true);
  assert.equal(verifyGateActive("x", "development"), true);
});
