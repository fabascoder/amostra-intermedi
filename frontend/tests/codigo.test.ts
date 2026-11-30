// Códigos dos links da equipe (src/session/codigo.ts): ?reativar=… e ?livre=…
import { test } from "node:test";
import assert from "node:assert/strict";
import { HASH_LIVRE, HASH_REATIVAR, codigoConfere, hashCodigo } from "../src/session/codigo.ts";

test("hash: sempre o mesmo para o mesmo texto e diferente para textos diferentes", () => {
  assert.equal(hashCodigo("intermedi"), hashCodigo("intermedi"));
  assert.notEqual(hashCodigo("intermedi"), hashCodigo("intermedj"));
});

test("os dois links têm códigos diferentes", () => {
  assert.notEqual(HASH_LIVRE, HASH_REATIVAR);
});

test("um código errado ou vazio não abre nenhum dos links", () => {
  for (const errado of ["", " ", "livre", "reativar", "intermedi"]) {
    assert.equal(codigoConfere(errado, HASH_LIVRE), false, errado);
    assert.equal(codigoConfere(errado, HASH_REATIVAR), false, errado);
  }
});

test("maiúsculas e espaços em volta (teclado do celular) não atrapalham", () => {
  const hash = hashCodigo("abc123");
  assert.equal(codigoConfere("abc123", hash), true);
  assert.equal(codigoConfere("  ABC123 ", hash), true);
  assert.equal(codigoConfere("abc 123", hash), false);
});
