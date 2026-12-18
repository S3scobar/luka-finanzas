// Cuotas de una compra con tarjeta: libres entre 1 y 64, con atajos para las más usadas.
export const MAX_INSTALLMENTS = 64;
export const QUICK_INSTALLMENTS = [1, 2, 3, 6, 12, 24, 36];

/** Entero entre 1 y 64, o null si el valor no es un número de cuotas válido. */
export function validInstallments(value) {
	const n = Number(value);
	return Number.isInteger(n) && n >= 1 && n <= MAX_INSTALLMENTS ? n : null;
}

/** Texto escrito por la persona → número usable (solo dígitos, máximo 64); vacío queda en null mientras escribe. */
export function parseInstallmentsInput(text) {
	const digits = String(text).replace(/\D/g, '');
	return digits === '' ? null : Math.min(MAX_INSTALLMENTS, Math.max(1, Number(digits)));
}
