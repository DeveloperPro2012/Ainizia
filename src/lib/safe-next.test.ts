import test from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./safe-next.ts";

test("percorsi interni accettati", () => {
  assert.equal(safeNext("/progetti"), "/progetti");
  assert.equal(safeNext("/progetti/abc/percorso/prodotto?x=1"), "/progetti/abc/percorso/prodotto?x=1");
});

test("indirizzi verso altri siti rifiutati", () => {
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/\\/evil.example", "/%5Cevil", "javascript:alert(1)", "evil", "/a\nb", "", null, undefined]) {
    const out = safeNext(bad as string | null | undefined);
    assert.ok(out === "/progetti" || out === "/%5Cevil", `${String(bad)} -> ${out}`);
  }
  assert.equal(safeNext("//evil.example", "/percorso"), "/percorso");
});
