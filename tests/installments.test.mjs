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

import { remainingCapital, purchaseProgress, monthlyRateFromEA } from "../src/lib/installments.js";

test("capital pendiente: solo cuentan las cuotas que faltan", () => {
  assert.equal(remainingCapital(2400000, 12, 0), 2400000);
  assert.equal(remainingCapital(2400000, 12, 5), 1400000);
  assert.equal(remainingCapital(2400000, 12, 12), 0);
  assert.equal(remainingCapital(2400000, 12, 20), 0);
  assert.equal(remainingCapital(100, 0, 0), 0);
});

test("compra a medias: el interés de las primeras cuotas pesa más", () => {
  const mr = monthlyRateFromEA(25);
  const sim = purchaseProgress({ total: 2400000, installments: 12, paid: 5, rateEA: 25 });
  assert.equal(sim.left, 7);
  assert.equal(sim.capitalLeft, 1400000);
  assert.equal(sim.capitalPerQuota, 200000);
  assert.equal(sim.nextQuota, Math.round(200000 + 1400000 * mr));
  // Σ saldo × tasa: 200.000 × (12+11+…+8) para lo pagado y 200.000 × (7+…+1) para lo que falta
  assert.equal(sim.interestPaid, Math.round(200000 * (12 + 11 + 10 + 9 + 8) * mr));
  assert.equal(sim.interestLeft, Math.round(200000 * 28 * mr));
  assert.ok(sim.interestPaid > sim.interestLeft);
});

test("compra a medias: sin cuotas pagadas todo el interés falta, y sin interés es cero", () => {
  const nueva = purchaseProgress({ total: 1200000, installments: 6, paid: 0, rateEA: 30 });
  assert.equal(nueva.interestPaid, 0);
  assert.equal(nueva.capitalLeft, 1200000);
  const sinInteres = purchaseProgress({ total: 1200000, installments: 6, paid: 2, rateEA: 30, zeroInterest: true });
  assert.equal(sinInteres.interestPaid + sinInteres.interestLeft, 0);
  assert.equal(sinInteres.nextQuota, 200000);
});
