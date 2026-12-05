// Importar movimientos desde el texto que devuelve la IA del usuario (sin servidor, sin imágenes).
// Formato: AAAA-MM-DD | gasto o ingreso | monto | descripción

export const MAX_ROWS = 100;
const MAX_TITLE = 80;

export const importPrompt = (year) =>
	`Te adjunto una captura de los movimientos de mi cuenta. Devuélveme SOLO el texto, sin explicaciones, con una línea por movimiento, de la fecha más antigua a la más reciente, en este formato exacto:

AAAA-MM-DD | gasto o ingreso | monto | descripción corta

Reglas:
- El monto va en pesos, solo números, sin $, puntos ni comas (18000, no $18.000).
- Escribe "gasto" si el dinero salió y "ingreso" si entró.
- Si la captura no muestra el año, usa ${year}.
- No incluyas saldos, títulos ni movimientos repetidos.

Ejemplo:
${year}-03-04 | gasto | 18000 | Almuerzo corrientazo
${year}-03-04 | ingreso | 250000 | Envío de Laura`;

const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

// "12.500" y "12,500" son miles; "12.500,50" y "12500.50" llevan decimales: el último separador es decimal si no le siguen exactamente 3 dígitos
export function parseAmount(raw) {
	const s = String(raw).replace(/[^\d.,]/g, '');
	if (!s) return NaN;
	const last = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
	const decimal = last >= 0 && s.length - last - 1 !== 3;
	const n = Number(decimal ? `${s.slice(0, last).replace(/[.,]/g, '')}.${s.slice(last + 1)}` : s.replace(/[.,]/g, ''));
	return Number.isFinite(n) ? n : NaN;
}

function parseDate(raw, today) {
	let y, m, d;
	let t = raw.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
	if (t) [, y, m, d] = t;
	else if ((t = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) [, d, m, y] = t;
	else return null;
	const iso = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
	const real = new Date(Number(y), Number(m) - 1, Number(d));
	if (real.getMonth() !== Number(m) - 1 || real.getDate() !== Number(d)) return null; // 31 de febrero, etc.
	return iso > today ? null : iso;
}

const TYPES = { gasto: 'expense', egreso: 'expense', salida: 'expense', expense: 'expense', ingreso: 'income', entrada: 'income', income: 'income' };

// today: 'AAAA-MM-DD' local. Devuelve las filas válidas y las líneas que no se pudieron leer.
export function parseImport(text, today) {
	const rows = [];
	const errors = [];
	const lines = String(text).split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter((l) => l && !l.startsWith('```'));
	for (const line of lines) {
		if (/^fecha\b/i.test(line)) continue; // encabezado
		const parts = line.split(/\s*[|;\t]\s*/);
		if (parts.length < 4) {
			errors.push({ line, reason: 'No tiene los 4 datos separados por |' });
			continue;
		}
		const [dateRaw, typeRaw, amountRaw, ...rest] = parts;
		const date = parseDate(dateRaw, today);
		const type = TYPES[norm(typeRaw)];
		const amount = parseAmount(amountRaw);
		const title = rest.join(' ').trim().slice(0, MAX_TITLE);
		const reason = !date ? 'Fecha no válida o futura' : !type ? 'Escribe gasto o ingreso' : !(amount > 0) ? 'Monto no válido' : !title ? 'Falta la descripción' : null;
		if (reason) errors.push({ line, reason });
		else rows.push({ date, type, amount, title });
	}
	if (rows.length > MAX_ROWS) return { rows: rows.slice(0, MAX_ROWS), errors, truncated: rows.length };
	return { rows, errors, truncated: 0 };
}

// Categoría de la última vez que registraste la misma descripción (o una parecida) con el mismo tipo
export function suggestCategories(rows, history) {
	const byTitle = new Map();
	for (const h of history) {
		if (!h.category_id || h.is_transfer) continue;
		const key = `${h.type}|${norm(h.title)}`;
		const counts = byTitle.get(key) ?? new Map();
		counts.set(h.category_id, (counts.get(h.category_id) ?? 0) + 1);
		byTitle.set(key, counts);
	}
	const best = (counts) => [...counts].sort((a, b) => b[1] - a[1])[0][0];
	return rows.map((r) => {
		const title = norm(r.title);
		const exact = byTitle.get(`${r.type}|${title}`);
		if (exact) return best(exact);
		for (const [key, counts] of byTitle) {
			const [type, other] = [key.slice(0, key.indexOf('|')), key.slice(key.indexOf('|') + 1)];
			if (type === r.type && other.length >= 4 && (title.includes(other) || other.includes(title))) return best(counts);
		}
		return null;
	});
}

// Marca como repetidas las filas que ya existen en la cuenta (misma fecha, tipo, monto y descripción).
// Se cuentan: dos cafés iguales el mismo día solo se descartan si ya había dos registrados.
export function markDuplicates(rows, existing) {
	const key = (r) => `${r.date}|${r.type}|${Number(r.amount)}|${norm(r.title)}`;
	const left = new Map();
	for (const e of existing) {
		const k = key({ date: e.transaction_date, type: e.type, amount: e.amount, title: e.title });
		left.set(k, (left.get(k) ?? 0) + 1);
	}
	return rows.map((r) => {
		const k = key(r);
		const n = left.get(k) ?? 0;
		if (n > 0) left.set(k, n - 1);
		return n > 0;
	});
}
