// Ahorros: racha, cuota mensual hacia la meta, rendimiento e hitos.
import test from "node:test";
import assert from "node:assert/strict";
import { savingStreak, monthlyNeeded, monthlyYield, crossedMilestone, savedThisMonth, monthlyTarget, flameLevel, flamePhrase, splitWithdrawal } from "../src/lib/savings.js";

const now = new Date(2026, 10, 23); // 23 nov 2026

test("racha: cuenta meses seguidos y no se rompe si este mes aún no aportas", () => {
  assert.deepEqual(savingStreak(["2026-11-02", "2026-10-15", "2026-09-01", "2026-07-01"], now), { months: 3, savedThisMonth: true });
  assert.deepEqual(savingStreak(["2026-10-15", "2026-09-01"], now), { months: 2, savedThisMonth: false });
  assert.equal(savingStreak(["2026-12-31", "2027-01-01"], new Date(2027, 0, 5)).months, 2); // cruza el año
  assert.equal(savingStreak(["2026-08-01"], now).months, 0);
});

test("cuota mensual: incluye el mes actual y avisa si la fecha ya pasó", () => {
  assert.deepEqual(monthlyNeeded(400000, 1000000, "2027-01-31", now), { perMonth: 200000, months: 3 });
  assert.deepEqual(monthlyNeeded(0, 500000, "2026-10-01", now), { perMonth: 500000, months: 0 });
  assert.equal(monthlyNeeded(1000000, 1000000, "2027-01-31", now), null);
  assert.equal(monthlyNeeded(0, 1000, null, now), null);
});

test("rendimiento mensual de 12% E.A. ≈ 0,949%", () => {
  assert.equal(Math.round(monthlyYield(1000000, 12)), 9489);
  assert.equal(monthlyYield(1000000, 0), 0);
});

test("hitos: solo el mayor que se cruza", () => {
  assert.equal(crossedMilestone(200, 800, 1000), 75);
  assert.equal(crossedMilestone(900, 1000, 1000), 100);
  assert.equal(crossedMilestone(260, 400, 1000), null);
  assert.equal(crossedMilestone(500, 400, 1000), null);
});

test("aportado en el mes: solo suma el mes actual", () => {
  const rows = [{ date: "2026-11-02", amount: 50000 }, { date: "2026-11-20", amount: "25000" }, { date: "2026-10-30", amount: 99999 }];
  assert.equal(savedThisMonth(rows, now), 75000);
  assert.equal(savedThisMonth([], now), 0);
  // un retiro (negativo) resta y nunca deja el mes por debajo de 0
  assert.equal(savedThisMonth([...rows, { date: "2026-11-21", amount: -30000 }], now), 45000);
  assert.equal(savedThisMonth([{ date: "2026-11-02", amount: 1000 }, { date: "2026-11-03", amount: -9000 }], now), 0);
});

test("meta del mes: cuota con fecha, o lo que falta entre 12 meses; ignora fondos completos", () => {
  const funds = [
    { target: 1000000, current: 400000, need: { perMonth: 200000, months: 3 } },
    { target: 1200000, current: 0, need: null },
    { target: 500000, current: 500000, done: true, need: null }
  ];
  assert.equal(monthlyTarget(funds), 300000);
  assert.equal(monthlyTarget([]), 0);
});

test("nivel de la llama: Brasa sin aportes, sube por % de la meta y dice cuánto falta", () => {
  assert.equal(flameLevel(0, 100000).level, 0);
  assert.equal(flameLevel(1000, 100000).name, "Chispa");
  assert.deepEqual(flameLevel(25000, 100000), { level: 2, name: "Llama", pct: 25, nextName: "Fuego", missing: 25000 });
  assert.equal(flameLevel(100000, 100000).name, "Hoguera");
  assert.deepEqual(flameLevel(200000, 100000), { level: 5, name: "Llama azul", pct: 200, nextName: null, missing: 0 });
  assert.equal(flameLevel(5000, 0).level, 1); // sin meta, un aporte ya enciende la chispa
});

test("retiro: los intereses van como ingreso y el resto como transferencia, en proporción", () => {
  assert.deepEqual(splitWithdrawal(1100000, 1100000, 100000), { interest: 100000, principal: 1000000 }); // retiro total
  assert.deepEqual(splitWithdrawal(550000, 1100000, 100000), { interest: 50000, principal: 500000 }); // la mitad
  assert.deepEqual(splitWithdrawal(200000, 1000000, 0), { interest: 0, principal: 200000 }); // sin intereses
  assert.deepEqual(splitWithdrawal(5000, 0, 0), { interest: 0, principal: 5000 });
  const { interest, principal } = splitWithdrawal(333333, 1000001, 77777);
  assert.equal(interest + principal, 333333); // nunca pierde ni inventa dinero
});

test("frase de la llama según el nivel", () => {
  assert.equal(flamePhrase(0), "Tu llama espera tu primer aporte del mes.");
  assert.equal(flamePhrase(4), "¡Cumpliste tu meta del mes!");
  assert.equal(flamePhrase(9), flamePhrase(0));
});
