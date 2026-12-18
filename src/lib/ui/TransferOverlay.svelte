<script>
	// Ventana a pantalla completa al transferir entre cuentas: el dinero viaja de una cuenta a la otra mientras
	// responde el servidor y se confirma al llegar. Mismo ritmo que RegistroOverlay. Solo anima transform y opacidad.
	import { onMount } from 'svelte';
	import { formatMoney } from '#lib/services/currencyService.js';
	import { resolveIconClass } from '#lib/icons.js';
	import { countAt, celebrate, HOLD_MS } from '#lib/registroFx.js';

	/** fx: { amount, currency, from: { name, color, icon }, to: { name, color, icon }, done } */
	let { fx, onclose } = $props();

	let shown = $state(0);
	let closing = $state(false);
	let rm = false;
	let hold;

	onMount(() => {
		rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (rm) return void (shown = fx.amount);
		const t0 = performance.now();
		let raf = requestAnimationFrame(function step(now) {
			const p = (now - t0) / 620;
			shown = countAt(fx.amount, p);
			if (p < 1) raf = requestAnimationFrame(step);
		});
		return () => { cancelAnimationFrame(raf); clearTimeout(hold); };
	});

	// Al confirmar: sonido/vibración y cierre automático
	$effect(() => {
		if (!fx.done) return;
		shown = fx.amount;
		celebrate('transfer');
		hold = setTimeout(close, HOLD_MS.normal);
		return () => clearTimeout(hold);
	});

	function close() {
		if (closing || !fx.done) return;
		closing = true;
		setTimeout(onclose, rm ? 0 : 200);
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && close()} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="tr" class:done={fx.done} class:closing onclick={close}>
	<div class="tr-card" role="status" aria-live="polite">
		<div class="tr-stage" aria-hidden="true">
			<div class="tr-end tr-from" style:--c={fx.from.color}><i class={resolveIconClass(fx.from.icon)}></i></div>
			<div class="tr-lane">
				<span class="tr-line"></span>
				<span class="tr-fill"></span>
				{#each [0, 1, 2] as i}<i class="ph-duotone ph-coin tr-coin c{i}"></i>{/each}
			</div>
			<div class="tr-end tr-to" style:--c={fx.to.color}>
				<i class={resolveIconClass(fx.to.icon)}></i>
				<span class="tr-ring"></span>
				<span class="tr-check"><i class="ph-bold ph-check"></i></span>
			</div>
		</div>

		<p class="tr-amount">{formatMoney(shown, fx.currency)}</p>
		<p class="tr-label">
			{#key fx.done}<span>{fx.done ? 'Transferencia lista' : 'Moviendo tu dinero…'}</span>{/key}
		</p>
		<p class="tr-meta">
			<span class="tr-name">{fx.from.name}</span>
			<i class="ph-bold ph-arrow-right" aria-hidden="true"></i>
			<span class="tr-name">{fx.to.name}</span>
		</p>
	</div>
</div>

<style>
	.tr {
		--ease: cubic-bezier(0.23, 1, 0.32, 1);
		--tone: var(--primary);
		position: fixed; inset: 0; z-index: 2000;
		display: grid; place-items: center; padding: 24px;
		background: color-mix(in srgb, var(--bg-main, #0f172a) 55%, transparent);
		backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
		animation: tr-in 0.18s ease-out both;
	}
	.tr.closing { animation: tr-out 0.2s ease-in both; }

	.tr-card {
		width: min(100%, 320px); padding: 28px 22px 22px; border-radius: 28px; text-align: center;
		background: var(--bg-card); border: 1px solid var(--border);
		box-shadow: 0 24px 60px -24px rgba(15, 23, 42, 0.45);
		animation: tr-card 0.32s var(--ease) both;
	}
	.closing .tr-card { animation: tr-card-out 0.2s ease-in both; }

	/* Escena: cuenta de origen → carril → cuenta de destino */
	.tr-stage { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 18px; }
	.tr-end {
		position: relative; flex: none; width: 60px; height: 60px; border-radius: 20px;
		display: grid; place-items: center; font-size: 28px;
		color: var(--c); background: color-mix(in srgb, var(--c) 16%, var(--bg-card));
	}
	.tr-end > i { display: block; }
	.tr-from { animation: tr-give 0.5s var(--ease) 0.1s both; }
	.tr-ring { position: absolute; inset: 0; border-radius: inherit; border: 2px solid var(--c); opacity: 0; }
	.tr-check {
		position: absolute; right: -8px; bottom: -8px; width: 26px; height: 26px; border-radius: 50%;
		display: grid; place-items: center; font-size: 14px; color: #fff; background: var(--success);
		box-shadow: 0 0 0 3px var(--bg-card); opacity: 0; transform: scale(0.6);
	}

	.tr-lane { position: relative; flex: none; width: 92px; height: 24px; }
	.tr-line, .tr-fill { position: absolute; left: 0; right: 0; top: 50%; height: 3px; margin-top: -1.5px; border-radius: 2px; }
	.tr-line { background: color-mix(in srgb, var(--tone) 18%, transparent); }
	.tr-fill { background: var(--success); transform: scaleX(0); transform-origin: left; }

	.tr-coin {
		position: absolute; left: 0; top: 50%; margin-top: -11px; font-size: 22px; color: var(--tone); opacity: 0;
		animation: tr-travel 1.05s cubic-bezier(0.45, 0, 0.55, 1) var(--d) infinite both;
	}
	.c0 { --d: 0s; }
	.c1 { --d: 0.35s; }
	.c2 { --d: 0.7s; }

	/* Al confirmar: las monedas dejan de viajar, la línea se llena y la cuenta destino recibe */
	.done .tr-coin { animation: none; opacity: 0; }
	.done .tr-fill { animation: tr-fill 0.36s var(--ease) both; }
	.done .tr-to > i { animation: tr-catch 0.5s var(--ease) 0.3s both; }
	.done .tr-ring { animation: tr-ripple 0.7s var(--ease) 0.3s both; }
	.done .tr-check { animation: tr-pop 0.36s var(--ease) 0.4s both; }

	.tr-amount { margin: 0; font-size: 1.9rem; line-height: 1.15; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--text-main); letter-spacing: -0.01em; }
	.tr-label { display: grid; margin: 4px 0 0; font-size: 1rem; font-weight: 600; color: var(--text-main); min-height: 1.5em; }
	.tr-label span { grid-area: 1 / 1; animation: tr-swap 0.26s var(--ease) both; }
	.tr-meta { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 12px 0 0; font-size: 0.9rem; color: var(--text-secondary); min-width: 0; }
	.tr-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 40%; }

	@keyframes tr-in { from { opacity: 0; } }
	@keyframes tr-out { to { opacity: 0; } }
	@keyframes tr-card { from { opacity: 0; transform: translateY(10px) scale(0.94); } }
	@keyframes tr-card-out { to { opacity: 0; transform: scale(0.97); } }
	@keyframes tr-give { 0%, 100% { transform: none; } 40% { transform: scale(0.94); } }
	@keyframes tr-travel {
		0% { opacity: 0; transform: translateX(0) scale(0.8); }
		20% { opacity: 1; }
		80% { opacity: 1; }
		100% { opacity: 0; transform: translateX(70px) scale(0.8); }
	}
	@keyframes tr-fill { to { transform: scaleX(1); } }
	@keyframes tr-catch { 0%, 100% { transform: none; } 35% { transform: scale(1.18); } 70% { transform: scale(0.96); } }
	@keyframes tr-ripple { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(1.5); } }
	@keyframes tr-pop { 0% { opacity: 0; transform: scale(0.6); } 60% { opacity: 1; transform: scale(1.12); } 100% { opacity: 1; transform: scale(1); } }
	@keyframes tr-swap { from { opacity: 0; transform: translateY(4px); filter: blur(2px); } }

	@media (prefers-reduced-motion: reduce) {
		.tr-card, .tr-from, .tr-label span, .closing .tr-card, .done .tr-to > i, .done .tr-ring, .done .tr-fill { animation: none; }
		.tr-coin { animation: none; display: none; }
		.done .tr-fill { transform: scaleX(1); }
		.done .tr-check { animation: none; opacity: 1; transform: none; }
	}
</style>
