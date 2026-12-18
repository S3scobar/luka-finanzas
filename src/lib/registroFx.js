// Recompensa al registrar un gasto o ingreso: utilidades de la ventana a pantalla completa (ui/RegistroOverlay.svelte).
// Sonido y vibración son opcionales y están apagados por defecto.

const KEYS = { sound: 'luka_fx_sound', vibrate: 'luka_fx_vibrate' };
export const RAPID_MS = 4000; // registros seguidos dentro de este lapso usan la versión breve
export const MIN_SHOW_MS = 650; // la animación se alcanza a ver aunque el servidor responda al instante
export const HOLD_MS = { normal: 1100, rapid: 550 }; // cuánto queda visible tras confirmar

// ---------- Helpers puros (probados en tests/registroFx.test.mjs) ----------
export const signedLabel = (type, amount) => `${type === 'income' ? '+' : '−'} $ ${Math.round(amount).toLocaleString('es-CO')}`;
export const isRapid = (now, last) => last != null && now - last < RAPID_MS;
/** Valor del contador en un punto del progreso (0–1), con salida suave: arranca rápido y frena al final. */
export const countAt = (amount, p) => Math.round(amount * (1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3)));

export function getPref(name, store = globalThis.localStorage) {
	try { return store?.getItem(KEYS[name]) === 'on'; } catch { return false; }
}
export function setPref(name, on, store = globalThis.localStorage) {
	try { store?.setItem(KEYS[name], on ? 'on' : 'off'); } catch { /* sin almacenamiento: queda apagado */ }
}

// ---------- Sonido y vibración (al confirmar) ----------
let ac;
function tone(f, t, dur, type, vol, f2) {
	const o = ac.createOscillator(), g = ac.createGain();
	o.type = type; o.frequency.setValueAtTime(f, t);
	if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.7);
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.03);
}

export function celebrate(type) {
	const income = type === 'income';
	if (getPref('vibrate') && navigator.vibrate) { try { navigator.vibrate(income || type === 'transfer' ? [10, 40, 14] : [12]); } catch { /* ignorar */ } }
	if (!getPref('sound')) return;
	try {
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return;
		ac ??= new AC();
		if (ac.state === 'suspended') ac.resume();
		const t = ac.currentTime + 0.01;
		if (type === 'transfer') { tone(523, t, 0.16, 'triangle', 0.09); tone(784, t + 0.1, 0.24, 'triangle', 0.08); }
		else if (income) { tone(784, t, 0.22, 'triangle', 0.1); tone(1175, t + 0.08, 0.28, 'triangle', 0.09); }
		else { tone(220, t, 0.16, 'sine', 0.16, 120); tone(1500, t, 0.03, 'square', 0.015); }
	} catch { /* el audio nunca debe romper el registro */ }
}
