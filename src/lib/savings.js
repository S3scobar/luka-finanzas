// Cálculos de Ahorros. Funciones puras: sin red ni DOM, para poder probarlas.

const monthKey = (d) => d.getFullYear() * 12 + d.getMonth();

// Meses seguidos con al menos un aporte. Si este mes aún no hay aporte, la racha sigue viva desde el mes pasado.
export function savingStreak(dates, now = new Date()) {
  const months = new Set(dates.map((s) => { const [y, m] = String(s).split("-").map(Number); return y * 12 + m - 1; }));
  const thisMonth = monthKey(now);
  let k = months.has(thisMonth) ? thisMonth : thisMonth - 1;
  let n = 0;
  while (months.has(k)) { n++; k--; }
  return { months: n, savedThisMonth: months.has(thisMonth) };
}

// Cuánto hay que guardar cada mes para llegar a la meta en la fecha (contando el mes actual)
export function monthlyNeeded(current, target, targetDate, now = new Date()) {
  const left = target - current;
  if (!targetDate || left <= 0) return null;
  const [y, m] = String(targetDate).split("-").map(Number);
  const months = y * 12 + (m - 1) - monthKey(now) + 1;
  return months > 0 ? { perMonth: Math.ceil(left / months), months } : { perMonth: left, months: 0 };
}

// Rendimiento aproximado de un mes con tasa efectiva anual en porcentaje (13 = 13 % E.A.)
export const monthlyYield = (amount, rateEA) => (rateEA > 0 && amount > 0 ? amount * ((1 + rateEA / 100) ** (1 / 12) - 1) : 0);

// Hito (25, 50, 75 o 100 %) que se cruza al pasar de `before` a `after`; null si no se cruza ninguno
export function crossedMilestone(before, after, target) {
  if (!(target > 0) || after <= before) return null;
  const hit = [100, 75, 50, 25].find((p) => before / target < p / 100 && after / target >= p / 100);
  return hit ?? null;
}

// Ahorro neto del mes de `now`: aportes menos retiros, sin bajar de 0. `rows` son {date: "YYYY-MM-DD", amount} (retiro = negativo).
export function savedThisMonth(rows, now = new Date()) {
  const key = monthKey(now);
  return Math.max(0, rows.reduce((sum, r) => {
    const [y, m] = String(r.date).split("-").map(Number);
    return y * 12 + m - 1 === key ? sum + (Number(r.amount) || 0) : sum;
  }, 0));
}

// Meta de aporte del mes: la cuota de cada fondo con fecha; si no tiene fecha, lo que falta repartido en 12 meses.
// shortcut: el reparto en 12 meses es una referencia, no una promesa; cámbialo si se añade un presupuesto de ahorro.
export function monthlyTarget(funds) {
  return funds.reduce((sum, f) => {
    if (f.done || !(f.target > 0)) return sum;
    return sum + (f.need ? f.need.perMonth : Math.ceil((f.target - f.current) / 12));
  }, 0);
}

// Niveles de la llama según el % de la meta del mes. `from` es el % donde empieza cada nivel.
export const FLAME_LEVELS = [
  { name: "Brasa", from: 0 },
  { name: "Chispa", from: 1 },
  { name: "Llama", from: 25 },
  { name: "Fuego", from: 50 },
  { name: "Hoguera", from: 100 },
  { name: "Llama azul", from: 150 }
];

// Nivel de la llama: 0 (Brasa, sin aportes) a 5 (Llama azul). `missing` es lo que falta para subir de nivel.
export function flameLevel(saved, target) {
  const pct = target > 0 ? (saved / target) * 100 : 0;
  const level = saved > 0 ? FLAME_LEVELS.reduce((l, x, i) => (i && pct >= x.from ? i : l), 1) : 0;
  const next = FLAME_LEVELS[level + 1];
  return {
    level,
    name: FLAME_LEVELS[level].name,
    pct: Math.round(pct),
    nextName: next?.name ?? null,
    missing: next && target > 0 ? Math.max(1, Math.ceil((next.from / 100) * target - saved)) : 0
  };
}

// Frase corta junto a la llama, según cuánto llevas ahorrado este mes (el monto se muestra aparte).
const FLAME_PHRASES = ["Tu llama espera tu primer aporte del mes.", "¡Buen comienzo!", "Vas tomando ritmo.", "Tu llama está encendida.", "¡Cumpliste tu meta del mes!", "¡Superaste tu meta del mes!"];
export const flamePhrase = (level) => FLAME_PHRASES[level] ?? FLAME_PHRASES[0];

// Reparte un retiro entre intereses (cuentan como ingreso) y aporte (solo una transferencia).
// Es proporcional a lo que hay en el fondo: retirar la mitad saca la mitad de los intereses.
export function splitWithdrawal(amount, total, earned) {
  const out = Math.max(0, Number(amount) || 0);
  if (!(total > 0) || !(earned > 0)) return { interest: 0, principal: out };
  const interest = Math.min(earned, out, Math.round((out * earned) / total));
  return { interest, principal: out - interest };
}
