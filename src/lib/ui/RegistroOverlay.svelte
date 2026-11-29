<script>
	// Ventana a pantalla completa al registrar: aparece al tocar la categoría, cubre la espera del servidor
	// y celebra cuando se confirma. Se cierra sola o al tocarla. Solo anima transform y opacidad.
	import { onMount } from 'svelte';
	import { signedLabel, countAt, celebrate, HOLD_MS } from '#lib/registroFx.js';

	/** fx: { type, amount, cat: { name, color, icon }, wallet, done, rapid } */
	let { fx, onclose } = $props();

	const income = $derived(fx.type === 'income');
	let shown = $state(0);
	let closing = $state(false);
	let rm = false;
	let hold;

	onMount(() => {
		rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (rm || fx.rapid) return void (shown = fx.amount);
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
		celebrate(fx.type);
		hold = setTimeout(close, fx.rapid ? HOLD_MS.rapid : HOLD_MS.normal);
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
<div class="ro" class:is-i={income} class:is-e={!income} class:done={fx.done} class:closing class:rapid={fx.rapid} onclick={close}>
	<div class="ro-card" role="status" aria-live="polite">
		<div class="ro-stage" aria-hidden="true">
			<span class="ro-burst"></span>
			<svg class="ro-ring" viewBox="0 0 120 120">
				<circle class="ro-track" cx="60" cy="60" r="56" />
				<circle class="ro-spin" cx="60" cy="60" r="56" pathLength="100" />
				<circle class="ro-full" cx="60" cy="60" r="56" pathLength="1" transform="rotate(-90 60 60)" />
			</svg>
			<div class="ro-coins">
				{#each [0, 1, 2, 3] as i}
					<i class="ph-duotone {i === 2 ? 'ph-money' : 'ph-coin'} ro-coin c{i}"></i>
				{/each}
			</div>
			<div class="ro-wallet"><i class="ph-duotone ph-wallet"></i></div>
			<span class="ro-check"><i class="ph-bold ph-check"></i></span>
		</div>

		<p class="ro-amount">{signedLabel(fx.type, shown)}</p>
		<p class="ro-label">
			{#key fx.done}
				<span>{fx.done ? (income ? 'Ingreso registrado' : 'Gasto registrado') : (income ? 'Sumando a tus ingresos…' : 'Registrando gasto…')}</span>
			{/key}
		</p>
		<p class="ro-meta">
			<span class="ro-cat" style:--c={fx.cat.color}><i class={fx.cat.icon} aria-hidden="true"></i></span>
			{fx.cat.name}{#if fx.wallet}<span class="ro-dot" aria-hidden="true">·</span>{fx.wallet}{/if}
		</p>
	</div>
</div>

<style>
	.ro {
		--ease: cubic-bezier(0.23, 1, 0.32, 1);
		--tone: var(--danger);
		position: fixed; inset: 0; z-index: 2000;
		display: grid; place-items: center; padding: 24px;
		background: color-mix(in srgb, var(--bg-main, #0f172a) 55%, transparent);
		backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
		animation: ro-in 0.18s ease-out both;
	}
	.ro.is-i { --tone: var(--success); }
	.ro.closing { animation: ro-out 0.2s ease-in both; }

	.ro-card {
		width: min(100%, 300px); padding: 28px 24px 22px; border-radius: 28px; text-align: center;
		background: var(--bg-card); border: 1px solid var(--border);
		box-shadow: 0 24px 60px -24px rgba(15, 23, 42, 0.45);
		animation: ro-card 0.32s var(--ease) both;
	}
	.closing .ro-card { animation: ro-card-out 0.2s ease-in both; }

	/* Escena: cartera con aro de progreso */
	.ro-stage { position: relative; width: 128px; height: 128px; margin: 0 auto 14px; }
	.ro-stage::before {
		content: ''; position: absolute; inset: 10px; border-radius: 50%;
		background: color-mix(in srgb, var(--tone) 13%, var(--bg-card));
	}
	.ro-burst { position: absolute; inset: 10px; border-radius: 50%; background: var(--tone); opacity: 0; }
	.ro-ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
	.ro-ring circle { fill: none; stroke-width: 4; }
	.ro-track { stroke: color-mix(in srgb, var(--tone) 16%, transparent); }
	.ro-spin { stroke: var(--tone); stroke-linecap: round; stroke-dasharray: 22 78; transform-origin: 60px 60px; animation: ro-rot 0.9s linear infinite; }
	.ro-full { stroke: var(--tone); stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
	.done .ro-spin { opacity: 0; animation: none; }
	.done .ro-full { opacity: 1; animation: ro-draw 0.42s var(--ease) both; }

	.ro-wallet { position: absolute; inset: 0; display: grid; place-items: center; font-size: 54px; color: var(--tone); }
	.ro-wallet i { display: block; }
	.is-i .ro-wallet i { animation: ro-catch 0.5s var(--ease) 0.36s both; }
	.is-e .ro-wallet i { animation: ro-shake 0.42s var(--ease) 0.04s both; }

	.ro-coins { position: absolute; inset: 0; pointer-events: none; }
	.ro-coin { position: absolute; left: 50%; top: 50%; margin: -11px 0 0 -11px; font-size: 22px; color: var(--tone); opacity: 0; }
	.is-e .ro-coin { animation: ro-out-coin 0.7s var(--ease) var(--d) both; }
	.is-i .ro-coin { animation: ro-in-coin 0.5s cubic-bezier(0.55, 0, 0.75, 0.4) var(--d) both; }
	.c0 { --x: -46px; --y: -58px; --r: -24deg; --d: 0.06s; }
	.c1 { --x: 40px; --y: -64px; --r: 18deg; --d: 0.12s; }
	.c2 { --x: -8px; --y: -76px; --r: -8deg; --d: 0.18s; font-size: 26px; }
	.c3 { --x: 58px; --y: -30px; --r: 30deg; --d: 0.24s; }

	.ro-check {
		position: absolute; right: 6px; bottom: 6px; width: 32px; height: 32px; border-radius: 50%;
		display: grid; place-items: center; font-size: 17px; color: #fff; background: var(--tone);
		box-shadow: 0 0 0 4px var(--bg-card); opacity: 0; transform: scale(0.6);
	}
	.done .ro-check { animation: ro-pop 0.36s var(--ease) 0.18s both; }
	.done .ro-burst { animation: ro-burst 0.7s var(--ease) both; }

	.ro-amount { margin: 0; font-size: 2rem; line-height: 1.15; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--tone); letter-spacing: -0.01em; }
	.ro-label { display: grid; margin: 4px 0 0; font-size: 1rem; font-weight: 600; color: var(--text-main); min-height: 1.5em; }
	.ro-label span { grid-area: 1 / 1; animation: ro-swap 0.26s var(--ease) both; }
	.ro-meta { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 12px 0 0; font-size: 0.9rem; color: var(--text-secondary); }
	.ro-cat { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 8px; font-size: 14px; color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
	.ro-dot { color: var(--text-muted); }

	/* Registros seguidos: sin monedas ni sacudida, solo confirmación */
	.rapid .ro-coin, .rapid .ro-wallet i { animation: none; }

	@keyframes ro-in { from { opacity: 0; } }
	@keyframes ro-out { to { opacity: 0; } }
	@keyframes ro-card { from { opacity: 0; transform: translateY(10px) scale(0.94); } }
	@keyframes ro-card-out { to { opacity: 0; transform: scale(0.97); } }
	@keyframes ro-rot { to { transform: rotate(360deg); } }
	@keyframes ro-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
	@keyframes ro-pop { 0% { opacity: 0; transform: scale(0.6); } 60% { opacity: 1; transform: scale(1.12); } 100% { opacity: 1; transform: scale(1); } }
	@keyframes ro-burst { from { opacity: 0.32; transform: scale(1); } to { opacity: 0; transform: scale(1.5); } }
	@keyframes ro-swap { from { opacity: 0; transform: translateY(4px); filter: blur(2px); } }
	@keyframes ro-out-coin {
		0% { opacity: 0; transform: translate(0, 6px) scale(0.7); }
		25% { opacity: 1; }
		100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(0.9); }
	}
	@keyframes ro-in-coin {
		0% { opacity: 0; transform: translate(calc(var(--x) * 0.6), calc(var(--y) - 10px)) rotate(var(--r)) scale(0.9); }
		30% { opacity: 1; }
		90% { opacity: 1; }
		100% { opacity: 0; transform: translate(0, 4px) scale(0.7); }
	}
	@keyframes ro-catch { 0%, 100% { transform: none; } 35% { transform: translateY(4px) scale(1.06, 0.94); } 70% { transform: translateY(-2px); } }
	@keyframes ro-shake { 0%, 100% { transform: none; } 30% { transform: translateY(-4px) rotate(-6deg); } 65% { transform: rotate(4deg); } }

	@media (prefers-reduced-motion: reduce) {
		.ro-card, .ro-coin, .ro-wallet i, .ro-burst, .ro-label span, .done .ro-full, .closing .ro-card { animation: none; }
		.ro-coin { display: none; }
		.done .ro-check { animation: none; opacity: 1; transform: none; }
		.ro-spin { animation-duration: 2s; }
		.done .ro-full { stroke-dashoffset: 0; }
	}
</style>
