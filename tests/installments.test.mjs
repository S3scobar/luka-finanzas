import test from "node:test";
import assert from "node:assert/strict";
import { validInstallments, parseInstallmentsInput, MAX_INSTALLMENTS } from "../src/lib/installments.js";

test("cuotas válidas: enteros de 1 a 64", () => {
  assert.equal(MAX_INSTALLMENTS, 64);
  for (const ok of [1, 4, "4", 64]) assert.equal(validInstallments(ok), Number(ok));
  for (const bad of [0, 65, -3, 2.5, "", "abc", null, NaN]) assert.equal(validInstallments(bad), null);
});

test("lo que se escribe en el campo: solo dígitos, tope 64, vacío mientras borra", () => {
  assert.equal(parseInstallmentsInput(""), null);
  assert.equal(parseInstallmentsInput("4"), 4);
  assert.equal(parseInstallmentsInput("48"), 48);
  assert.equal(parseInstallmentsInput("99"), 64);
  assert.equal(parseInstallmentsInput("0"), 1);
  assert.equal(parseInstallmentsInput("1a2"), 12);
});
