// Recompensa al registrar: textos, tiempos, anti-habituación y preferencias (sonido/vibración apagados por defecto).
import test from "node:test";
import assert from "node:assert/strict";
import { signedLabel, isRapid, countAt, getPref, setPref, RAPID_MS } from "../src/lib/registroFx.js";

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test("monto con signo y separador de miles colombiano", () => {
  assert.equal(signedLabel("expense", 12500), "− $ 12.500");
  assert.equal(signedLabel("income", 1200000.4), "+ $ 1.200.000");
});

test("el contador arranca rápido, frena al final y no se pasa", () => {
  assert.equal(countAt(24500, 0), 0);
  assert.ok(countAt(24500, 0.5) > 24500 / 2);
  assert.equal(countAt(24500, 1), 24500);
  assert.equal(countAt(24500, 1.4), 24500);
});

test("registros seguidos activan la versión breve", () => {
  assert.equal(isRapid(1000, null), false);
  assert.equal(isRapid(1000 + RAPID_MS - 1, 1000), true);
  assert.equal(isRapid(1000 + RAPID_MS, 1000), false);
});

test("sonido y vibración están apagados por defecto y se guardan", () => {
  const s = memory();
  assert.equal(getPref("sound", s), false);
  setPref("sound", true, s);
  assert.equal(getPref("sound", s), true);
  assert.equal(getPref("vibrate", s), false);
  setPref("sound", false, s);
  assert.equal(getPref("sound", s), false);
});

test("sin almacenamiento disponible no falla y queda apagado", () => {
  assert.equal(getPref("sound", null), false);
  assert.doesNotThrow(() => setPref("sound", true, null));
});
