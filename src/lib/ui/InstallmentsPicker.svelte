<script>
	// Número de cuotas: atajos para las más usadas y un campo para escribir cualquier valor (1 a 64).
	import { QUICK_INSTALLMENTS, MAX_INSTALLMENTS, parseInstallmentsInput } from '#lib/installments.js';

	let { value = $bindable(), id, quick = QUICK_INSTALLMENTS } = $props();

	// El campo guarda el texto mientras se escribe: borrar el número para teclear otro no lo devuelve a 1
	let text = $state(String(value ?? ''));
	let editing = false;
	$effect(() => {
		const v = String(value ?? ''); // se lee siempre para que el efecto siga al valor
		if (!editing) text = v;
	});

	function onInput(e) {
		editing = true;
		const n = parseInstallmentsInput(e.currentTarget.value);
		text = n === null ? '' : String(n);
		if (n !== null) value = n;
	}
	const onBlur = () => ((editing = false), (text = String(value ?? '')));
</script>

<div class="ip" role="group" aria-label="Número de cuotas">
	<div class="ip-chips">
		{#each quick as n (n)}
			<button type="button" class="ip-chip" class:on={value === n} aria-pressed={value === n} onclick={() => ((editing = false), (value = n), (text = String(n)))}>{n}</button>
		{/each}
	</div>
	<label class="ip-other" for={id}>
		<span>Otro (máx. {MAX_INSTALLMENTS})</span>
		<input {id} inputmode="numeric" autocomplete="off" maxlength="2" value={text} oninput={onInput} onblur={onBlur} />
	</label>
</div>

<style>
	.ip { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.9rem; }
	.ip-chips { display: flex; flex-wrap: wrap; gap: 0.3rem; }
	.ip-chip {
		min-width: 36px; min-height: 36px; padding: 0 0.55rem; border-radius: 999px; cursor: pointer;
		border: 1px solid color-mix(in srgb, var(--text-muted) 18%, transparent); background: var(--g-chip, transparent);
		font: inherit; font-size: var(--fs-sm); font-weight: 700; color: var(--text-secondary); font-variant-numeric: tabular-nums;
		transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s var(--g-spring, ease);
	}
	.ip-chip:active { transform: scale(0.95); }
	.ip-chip.on { color: var(--primary); border-color: color-mix(in srgb, var(--primary) 55%, transparent); background: color-mix(in srgb, var(--primary) 12%, transparent); }
	.ip-chip:focus-visible, .ip-other input:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
	.ip-other { display: inline-flex; align-items: center; gap: 0.4rem; font-size: var(--fs-sm); font-weight: 600; color: var(--text-secondary); }
	.ip-other input {
		width: 4.2ch; min-height: 36px; padding: 0 0.5rem; text-align: center; border-radius: 12px; font: inherit; font-weight: 700;
		color: var(--text-main); background: var(--g-chip, transparent); border: 1px solid color-mix(in srgb, var(--text-muted) 25%, transparent);
		font-variant-numeric: tabular-nums;
	}
	@media (prefers-reduced-motion: reduce) { .ip-chip { transition: none; } }
</style>
