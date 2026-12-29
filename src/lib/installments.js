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

/** Tasa mensual equivalente a una tasa efectiva anual en %. */
export function monthlyRateFromEA(ea) {
	return Math.pow(1 + Number(ea || 0) / 100, 1 / 12) - 1;
}

/** Capital que aún falta por pagar: el capital se reparte parejo y solo las cuotas pendientes cuentan. */
export function remainingCapital(total, installments, paid = 0) {
	const n = Number(installments);
	if (!(n > 0)) return 0;
	return (Number(total) * Math.max(0, n - Number(paid || 0))) / n;
}

/**
 * Cómo va una compra a medias, con el mismo método del extracto: capital igual en cada cuota e
 * interés sobre el saldo que queda, por eso las primeras cuotas pagan más interés que las últimas.
 */
export function purchaseProgress({ total, installments, paid = 0, rateEA = 0, zeroInterest = false }) {
	const n = Number(installments);
	const k = Math.min(Math.max(0, Number(paid) || 0), n);
	const amount = Number(total);
	const rate = zeroInterest ? 0 : monthlyRateFromEA(rateEA);
	const capitalPerQuota = n > 0 ? amount / n : 0;

	let interestPaid = 0;
	let interestLeft = 0;
	for (let j = 0; j < n; j++) {
		const interest = capitalPerQuota * (n - j) * rate; // saldo antes de la cuota j × tasa
		if (j < k) interestPaid += interest;
		else interestLeft += interest;
	}

	const capitalLeft = remainingCapital(amount, n, k);
	return {
		left: n - k,
		capitalPerQuota: Math.round(capitalPerQuota),
		nextQuota: k < n ? Math.round(capitalPerQuota + capitalLeft * rate) : 0,
		capitalLeft: Math.round(capitalLeft),
		interestLeft: Math.round(interestLeft),
		interestPaid: Math.round(interestPaid)
	};
}
