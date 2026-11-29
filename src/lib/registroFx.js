// Recompensa al registrar un gasto o ingreso: una ficha con el monto viaja del campo a la lista y la fila aterriza.
// Solo anima transform y opacidad. Sonido y vibración son opcionales (apagados por defecto).

const EASE = 'cubic-bezier(.23,1,.32,1)';
const KEYS = { sound: 'luka_fx_sound', vibrate: 'luka_fx_vibrate' };
export const RAPID_MS = 4000; // registros seguidos dentro de este lapso usan la versión breve

// ---------- Helpers puros (probados en tests/registroFx.test.mjs) ----------
export const signedLabel = (type, amount) => `${type === 'income' ? '+' : '−'} $ ${Math.round(amount).toLocaleString('es-CO')}`;
export const isRapid = (now, last) => last != null && now - last < RAPID_MS;
export const timing = (type) => (type === 'income'
	? { travel: 680, land: 660, sound: 0.55 }
	: { travel: 600, land: 440, sound: 0.44 });

export function getPref(name, store = globalThis.localStorage) {
	try { return store?.getItem(KEYS[name]) === 'on'; } catch { return false; }
}
export function setPref(name, on, store = globalThis.localStorage) {
	try { store?.setItem(KEYS[name], on ? 'on' : 'off'); } catch { /* sin almacenamiento: queda apagado */ }
}

// ---------- Sonido y vibración ----------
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
function sound(income, delay) {
	if (!getPref('sound')) return;
	try {
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return;
		ac ??= new AC();
		if (ac.state === 'suspended') ac.resume();
		const t = ac.currentTime + 0.01 + delay;
		if (income) { tone(784, t, 0.22, 'triangle', 0.1); tone(1175, t + 0.08, 0.28, 'triangle', 0.09); }
		else { tone(220, t, 0.16, 'sine', 0.16, 120); tone(1500, t, 0.03, 'square', 0.015); }
	} catch { /* el audio nunca debe romper el registro */ }
}
function buzz(income, delayMs) {
	if (!getPref('vibrate') || !navigator.vibrate) return;
	setTimeout(() => { try { navigator.vibrate(income ? [10, 40, 14] : [12]); } catch { /* ignorar */ } }, delayMs);
}

// ---------- DOM ----------
const el = (cls, html = '', parent = document.body) => {
	const n = document.createElement('div');
	n.className = cls; n.innerHTML = html; parent.appendChild(n); return n;
};
const CHECK = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path class="fx-chk" d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>';

// Primera fila de la lista cuando aparece una distinta a la que había (MutationObserver: no depende de frames)
function newFirstRow(before, timeout = 2500) {
	return new Promise((resolve) => {
		const first = () => document.querySelector('.transactions-list')?.firstElementChild ?? null;
		const check = () => { const li = first(); return li && li !== before ? li : null; };
		if (!document.querySelector('.transactions-list')) return resolve(null); // escritorio: la lista es una tabla
		const done = (v) => { mo.disconnect(); clearTimeout(t); resolve(v); };
		const mo = new MutationObserver(() => { const li = check(); if (li) done(li); });
		const t = setTimeout(() => done(check()), timeout);
		mo.observe(document.body, { childList: true, subtree: true });
	});
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Foto previa al guardado: rects y fila superior. Llamar ANTES de vaciar el formulario y de recargar la lista. */
export function snapshot() {
	const amount = document.querySelector('.qb-amount')?.getBoundingClientRect();
	return { amount, before: document.querySelector('.transactions-list')?.firstElementChild ?? null };
}

let last = null;

/** Reproduce la recompensa. Se llama solo tras guardar con éxito. */
export function playRegistro({ type, amount, btn, snap }) {
	const income = type === 'income';
	const t = timing(type);
	const now = Date.now();
	const light = isRapid(now, last);
	last = now;
	const rm = reduceMotion();

	sound(income, light ? 0.05 : t.sound);
	buzz(income, light ? 0 : t.land);

	if (!rm && btn?.isConnected) {
		const tile = btn.querySelector('.qb-tile') || btn;
		tile.classList.remove('fx-press'); void tile.offsetWidth; tile.classList.add('fx-press');
		const b = el('fx-badge ' + (income ? 'is-i' : 'is-e'), CHECK, btn);
		setTimeout(() => b.remove(), 1300);
	}

	newFirstRow(snap?.before ?? null).then((li) => {
		const item = li?.querySelector('.transaction-item');
		if (!item) return;
		item.classList.add('fx-row', income ? 'is-i' : 'is-e');
		item.classList.add(rm ? 'fx-rm' : light ? 'fx-light' : 'fxb');
		setTimeout(() => item.classList.remove('fx-row', 'fxb', 'fx-light', 'fx-rm', 'is-i', 'is-e'), 1600);
		if (rm || light || !snap?.amount) return;
		const a = snap.amount, r = li.getBoundingClientRect();
		const chip = el('fx-chip ' + (income ? 'is-i' : 'is-e'), signedLabel(type, amount));
		const w = chip.offsetWidth, h = chip.offsetHeight;
		const x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2;
		const x1 = r.left + 70, y1 = r.top + r.height / 2 - h / 2;
		const a1 = chip.animate([
			{ opacity: 0, transform: `translate(${x0}px,${y0}px) scale(.94)` },
			{ opacity: 1, transform: `translate(${x0}px,${y0}px) scale(1)`, offset: .14 },
			{ opacity: 1, transform: `translate(${x1}px,${y1}px) scale(1)`, offset: .82 },
			{ opacity: 0, transform: `translate(${x1}px,${y1 + 6}px) scale(.96)` }], { duration: t.travel, easing: EASE, fill: 'both' });
		a1.onfinish = () => chip.remove();
		if (income) for (let i = 0; i < 5; i++) {
			const c = el('fx-coin');
			const sx = x1 + 40 + i * 14, sy = y1 + 8;
			c.animate([{ opacity: 0, transform: `translate(${sx}px,${sy}px) scale(.6)` },
				{ opacity: 1, transform: `translate(${sx + (i - 2) * 6}px,${sy - 16}px) scale(1)`, offset: .3 },
				{ opacity: 0, transform: `translate(${sx + (i - 2) * 14}px,${sy - 46}px) scale(.4)` }],
			{ duration: 640, delay: 520 + i * 40, easing: EASE, fill: 'both' }).onfinish = () => c.remove();
		}
	});

	if (!rm && !light) {
		for (const n of document.querySelectorAll('.balance-hero-amount, .balance-hero-stats')) {
			n.classList.remove('fx-bal-i', 'fx-bal-e'); void n.offsetWidth; n.classList.add(income ? 'fx-bal-i' : 'fx-bal-e');
			setTimeout(() => n.classList.remove('fx-bal-i', 'fx-bal-e'), 900);
		}
	}
}
