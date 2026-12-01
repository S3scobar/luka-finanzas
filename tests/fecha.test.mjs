// La fecha de "hoy" debe ser la local, no la UTC (de noche en Colombia UTC ya es el día siguiente).
import test from "node:test";
import assert from "node:assert/strict";
import { todayLocal } from "../src/lib/utils.js";

test("usa la fecha local con ceros a la izquierda", () => {
  assert.equal(todayLocal(new Date(2026, 0, 5, 9, 0)), "2026-01-05");
});

test("noche del último día del mes: sigue siendo ese día, no el mes siguiente", () => {
  assert.equal(todayLocal(new Date(2026, 10, 30, 22, 28)), "2026-11-30");
  assert.equal(todayLocal(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
});
