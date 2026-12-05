// Importar movimientos: lector del texto de la IA, categorías sugeridas y duplicados.
import test from "node:test";
import assert from "node:assert/strict";
import { parseImport, parseAmount, suggestCategories, markDuplicates, importPrompt, MAX_ROWS } from "../src/lib/importer.js";

const TODAY = "2026-12-05";

test("montos: miles, decimales y símbolos", () => {
  assert.equal(parseAmount("18000"), 18000);
  assert.equal(parseAmount("$ 18.000"), 18000);
  assert.equal(parseAmount("12,500"), 12500);
  assert.equal(parseAmount("1.234.567"), 1234567);
  assert.equal(parseAmount("12.500,50"), 12500.5);
  assert.equal(parseAmount("12500.50"), 12500.5);
  assert.ok(Number.isNaN(parseAmount("abc")));
});

test("lee líneas válidas, con viñetas, bloque de código y encabezado", () => {
  const text = "```\nFecha | Tipo | Monto | Descripción\n- 2026-12-04 | Gasto | 18.000 | Almuerzo\n2. 2026-12-03 | ingreso | $250000 | Envío de Laura\n```";
  const { rows, errors } = parseImport(text, TODAY);
  assert.deepEqual(rows, [
    { date: "2026-12-04", type: "expense", amount: 18000, title: "Almuerzo" },
    { date: "2026-12-03", type: "income", amount: 250000, title: "Envío de Laura" }
  ]);
  assert.deepEqual(errors, []);
});

test("acepta fechas DD/MM/AAAA y descripciones con |", () => {
  const { rows } = parseImport("04/12/2026 | salida | 5000 | Café | con Laura", TODAY);
  assert.deepEqual(rows, [{ date: "2026-12-04", type: "expense", amount: 5000, title: "Café con Laura" }]);
});

test("rechaza fechas futuras o imposibles, tipos raros y montos cero", () => {
  const { rows, errors } = parseImport("2026-12-06 | gasto | 1000 | Mañana\n2026-02-31 | gasto | 1000 | Raro\n2026-12-01 | otro | 1000 | X\n2026-12-01 | gasto | 0 | Cero\ntexto suelto", TODAY);
  assert.equal(rows.length, 0);
  assert.deepEqual(errors.map((e) => e.reason), ["Fecha no válida o futura", "Fecha no válida o futura", "Escribe gasto o ingreso", "Monto no válido", "No tiene los 4 datos separados por |"]);
});

test("limita las filas importadas y avisa cuántas había", () => {
  const text = Array.from({ length: MAX_ROWS + 5 }, (_, i) => `2026-12-01 | gasto | ${i + 1} | Cosa ${i}`).join("\n");
  const r = parseImport(text, TODAY);
  assert.equal(r.rows.length, MAX_ROWS);
  assert.equal(r.truncated, MAX_ROWS + 5);
});

test("sugiere la categoría de la misma descripción, sin tildes ni mayúsculas, solo del mismo tipo", () => {
  const history = [
    { title: "Rappí", type: "expense", category_id: "dom" }, { title: "rappi", type: "expense", category_id: "dom" },
    { title: "Rappi", type: "expense", category_id: "otra" },
    { title: "Salario", type: "income", category_id: "sal" },
    { title: "Traslado", type: "expense", category_id: "x", is_transfer: true }
  ];
  const rows = [{ title: "RAPPI", type: "expense" }, { title: "Rappi Prime", type: "expense" }, { title: "Rappi", type: "income" }, { title: "Traslado", type: "expense" }, { title: "Salario", type: "income" }];
  assert.deepEqual(suggestCategories(rows, history), ["dom", "dom", null, null, "sal"]);
});

test("duplicados: se cuentan las repeticiones ya registradas", () => {
  const existing = [{ transaction_date: "2026-12-04", type: "expense", amount: "5000.00", title: "Café" }];
  const rows = [
    { date: "2026-12-04", type: "expense", amount: 5000, title: "café" },
    { date: "2026-12-04", type: "expense", amount: 5000, title: "Café" },
    { date: "2026-12-04", type: "expense", amount: 6000, title: "Café" }
  ];
  assert.deepEqual(markDuplicates(rows, existing), [true, false, false]);
});

test("el prompt trae el año y el formato", () => {
  const p = importPrompt(2026);
  assert.match(p, /AAAA-MM-DD \| gasto o ingreso \| monto \| descripción corta/);
  assert.match(p, /usa 2026/);
});
