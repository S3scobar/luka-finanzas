<script>
	// Importar movimientos: la IA del usuario lee la captura y LUKA solo lee el texto que devuelve.
	import { transactionService } from '#lib/services/transactionService.js';
	import { formatMoney } from '#lib/services/currencyService.js';
	import { importPrompt, parseImport, suggestCategories, markDuplicates } from '#lib/importer.js';
	import { todayLocal, formatShortDate } from '#lib/utils.js';
	import { resolveIconClass } from '#lib/icons.js';
	import Sheet from '#lib/ui/Sheet.svelte';

	/** @type {{ wallets: any[], categories: any[], onsaved: () => void }} */
	let { wallets, categories, onsaved } = $props();

	let sheet;
	let step = $state('paste'); // paste | review
	let walletId = $state('');
	let text = $state('');
	let rows = $state([]); // { date, type, amount, title, category_id, dup, include }
	let errors = $state([]);
	let truncated = $state(0);
	let busy = $state(false);
	let message = $state('');
	let copyNote = $state('');
	let copied = $state(false);
	let copyTimer;

	const wallet = $derived(wallets.find((w) => w.id === walletId));
	const chosen = $derived(rows.filter((r) => r.include));
	const dupCount = $derived(rows.filter((r) => r.dup).length);
	const missing = $derived(chosen.filter((r) => !r.category_id).length);
	const catsOf = (type) => categories.filter((c) => c.type === type);

	export function open() {
		step = 'paste';
		text = '';
		rows = [];
		errors = [];
		message = '';
		copyNote = '';
		walletId ||= wallets[0]?.id ?? '';
		sheet.open();
	}

	async function copyPrompt() {
		clearTimeout(copyTimer);
		try {
			await navigator.clipboard.writeText(importPrompt(new Date().getFullYear()));
			copied = true;
			copyNote = 'Copiadas';
		} catch {
			copied = false;
			copyNote = 'No se pudo copiar';
		}
		copyTimer = setTimeout(() => ((copyNote = ''), (copied = false)), 2500);
	}

	async function preview(e) {
		e.preventDefault();
		message = '';
		const parsed = parseImport(text, todayLocal());
		if (!parsed.rows.length) {
			message = parsed.errors.length ? 'No pude leer ninguna línea. Revisa que la IA haya usado el formato pedido.' : 'Pega primero la respuesta de tu IA.';
			errors = parsed.errors;
			return;
		}
		busy = true;
		try {
			// Historial del año de cada movimiento: sirve para sugerir categoría y detectar repetidos
			const years = [...new Set([new Date().getFullYear(), ...parsed.rows.map((r) => Number(r.date.slice(0, 4)))])];
			const history = (await Promise.all(years.map((y) => transactionService.getYearlyTransactions(y)))).flat();
			const sameWallet = history.filter((t) => t.wallet_id === walletId && !t.is_transfer);
			const dups = markDuplicates(parsed.rows, sameWallet);
			const cats = suggestCategories(parsed.rows, history);
			const valid = new Set(categories.map((c) => c.id));
			rows = parsed.rows.map((r, i) => ({ ...r, category_id: valid.has(cats[i]) ? cats[i] : '', dup: dups[i], include: !dups[i] }));
			errors = parsed.errors;
			truncated = parsed.truncated;
			step = 'review';
		} catch (err) {
			message = err?.message || 'No se pudo preparar la vista previa.';
		} finally {
			busy = false;
		}
	}

	async function save() {
		busy = true;
		message = '';
		try {
			await transactionService.addMany(chosen.map((r) => ({ ...r, wallet_id: walletId })));
			sheet.close();
			onsaved();
		} catch (err) {
			message = err?.message || 'No se pudo guardar.';
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:this={sheet} title="Importar movimientos">
	{#if step === 'paste'}
		<form class="imp-step" onsubmit={preview}>
			<div class="imp-wallets" role="radiogroup" aria-label="Cuenta a la que van los movimientos">
				<span class="imp-k" aria-hidden="true">Van a</span>
				{#each wallets as w (w.id)}
					{@const on = w.id === walletId}
					<button type="button" role="radio" aria-checked={on} class="imp-chip" class:on style:--c={w.color || 'var(--primary)'} onclick={() => (walletId = w.id)}>
						<i class={resolveIconClass(w.icon)} aria-hidden="true"></i>{w.name}
					</button>
				{/each}
			</div>

			<ol class="imp-steps">
				<li><span class="imp-n" aria-hidden="true">1</span> Abre tu IA favorita y adjunta la captura de tus movimientos.</li>
				<li>
					<span class="imp-n" aria-hidden="true">2</span>
					<span class="imp-grow">Pégale estas instrucciones.</span>
					<span class="imp-copywrap">
						<button type="button" class="imp-copy" class:done={copied} onclick={copyPrompt}>
							<i class="ph-bold {copied ? 'ph-check' : 'ph-copy'}" aria-hidden="true"></i> {copied ? 'Copiadas' : 'Copiar'}
						</button>
						<span class="sr-only" role="status">{copyNote}</span>
					</span>
				</li>
				<li><label for="imp-text"><span class="imp-n" aria-hidden="true">3</span> Pega aquí lo que te respondió.</label></li>
			</ol>

			<textarea id="imp-text" name="movimientos" bind:value={text} rows="6" placeholder={'2026-12-04 | gasto | 18000 | Almuerzo\n2026-12-04 | ingreso | 250000 | Envío de Laura'} autocomplete="off" spellcheck="false" aria-describedby="imp-err imp-privacy"></textarea>
			<small class="imp-fine" id="imp-privacy"><i class="ph-bold ph-lock-simple" aria-hidden="true"></i> La captura no pasa por LUKA ni se guarda.</small>

			<div id="imp-err" aria-live="polite">
				{#if message}<div class="alert-error" role="alert">{message}</div>{/if}
			</div>
			<button class="btn btn-primary btn-block sheet-submit" disabled={busy || !wallets.length}>{busy ? 'Leyendo…' : 'Ver vista previa'}</button>
		</form>
	{:else}
		<div class="imp-step">
			<p class="imp-summary">
				<span><strong>{chosen.length}</strong> para <strong>{wallet?.name}</strong></span>
				{#if dupCount}<span class="imp-tag">{dupCount} {dupCount === 1 ? 'ya estaba' : 'ya estaban'}</span>{/if}
				{#if errors.length}<span class="imp-tag">{errors.length} sin leer</span>{/if}
			</p>
			{#if truncated}<div class="alert-error" role="alert">Había {truncated} movimientos; se muestran los primeros {rows.length}. Importa el resto después.</div>{/if}

			<ul class="imp-list">
				{#each rows as r, i (i)}
					<li class="imp-row" class:is-off={!r.include} style:--i={Math.min(i, 8)}>
						<input type="checkbox" class="imp-check" bind:checked={r.include} aria-label="Incluir {r.title}" />
						<div class="imp-main">
							<span class="imp-title">{r.title}</span>
							<span class="imp-meta">
								{formatShortDate(r.date)}
								{#if r.dup}· Ya registrado{:else}
									<select class="imp-cat" class:is-missing={r.include && !r.category_id} bind:value={r.category_id} aria-label="Categoría de {r.title}" aria-invalid={r.include && !r.category_id}>
										<option value="">Elegir categoría</option>
										{#each catsOf(r.type) as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
									</select>
								{/if}
							</span>
						</div>
						<span class="imp-amount" class:is-income={r.type === 'income'}>{r.type === 'income' ? '+' : '−'}{formatMoney(r.amount, wallet?.currency)}</span>
					</li>
				{/each}
			</ul>

			{#if errors.length}
				<details class="imp-errors">
					<summary>{errors.length} {errors.length === 1 ? 'línea no se pudo leer' : 'líneas no se pudieron leer'}</summary>
					<ul>{#each errors as e}<li><code>{e.line}</code> <span>{e.reason}</span></li>{/each}</ul>
				</details>
			{/if}

			<small class="imp-fine">El saldo de {wallet?.name} se ajusta al guardar. Desmarca lo que ya hayas sumado a mano.</small>
			<div aria-live="polite">{#if message}<div class="alert-error" role="alert">{message}</div>{/if}</div>

			<div class="imp-actions">
				<button type="button" class="btn btn-secondary" onclick={() => (step = 'paste')}>Volver</button>
				<button type="button" class="btn btn-primary" disabled={busy || !chosen.length || missing > 0} onclick={save}>
					{busy ? 'Guardando…' : missing ? `Faltan ${missing} ${missing === 1 ? 'categoría' : 'categorías'}` : `Guardar ${chosen.length}`}
				</button>
			</div>
		</div>
	{/if}
</Sheet>

<style>
	@keyframes imp-in { from { opacity: 0; transform: translateY(6px); } }
	.imp-step { display: grid; gap: 1rem; animation: imp-in 220ms cubic-bezier(0.23, 1, 0.32, 1); }

	/* Cuentas: mismos chips que el registro rápido */
	.imp-wallets { display: flex; align-items: center; gap: 0.4rem; overflow-x: auto; scrollbar-width: none; margin-inline: -0.25rem; padding: 0.15rem 0.25rem; }
	.imp-wallets::-webkit-scrollbar { display: none; }
	.imp-k { flex: none; font-size: var(--fs-xs); font-weight: 600; color: var(--text-muted); }
	.imp-chip {
		flex: none; display: inline-flex; align-items: center; gap: 0.35rem; min-height: 36px; padding: 0 0.8rem;
		border-radius: 999px; border: 1px solid color-mix(in srgb, var(--text-muted) 18%, transparent); background: var(--g-chip, transparent);
		font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--text-secondary); cursor: pointer;
		transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.16s cubic-bezier(0.23, 1, 0.32, 1);
	}
	.imp-chip:active { transform: scale(0.96); }
	.imp-chip.on { color: var(--c); border-color: color-mix(in srgb, var(--c) 55%, transparent); background: color-mix(in srgb, var(--c) 12%, transparent); }

	/* Pasos: discretos, numerados */
	.imp-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.7rem; font-size: var(--fs-md); color: var(--text-secondary); }
	.imp-steps li, .imp-steps label { display: flex; align-items: center; gap: 0.6rem; }
	.imp-steps label { font: inherit; color: inherit; }
	.imp-n {
		flex: none; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%;
		font-size: var(--fs-xs); font-weight: 700; color: var(--primary-text); background: color-mix(in srgb, var(--primary) 10%, transparent);
	}
	.imp-grow { flex: 1; }
	.imp-copywrap { flex: none; }
	.imp-copy {
		display: inline-flex; align-items: center; gap: 0.3rem; min-height: 32px; padding: 0 0.75rem; border-radius: 999px;
		border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); background: transparent;
		font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--primary-text); cursor: pointer;
		transition: color 0.2s ease, border-color 0.2s ease, transform 0.16s cubic-bezier(0.23, 1, 0.32, 1);
	}
	.imp-copy:active { transform: scale(0.96); }
	.imp-copy.done { color: var(--success-text); border-color: var(--success-border); }

	textarea {
		width: 100%; padding: 0.75rem 0.85rem; border: 1px solid var(--border); border-radius: var(--radius-lg);
		font: inherit; font-size: var(--fs-sm); line-height: 1.55; resize: vertical; min-height: 7.5rem; outline: none;
		background: var(--bg-subtle); color: var(--text-main); transition: border-color 0.2s ease, background-color 0.2s ease;
	}
	textarea::placeholder { color: var(--text-faint); }
	textarea:focus { border-color: var(--primary); background: var(--bg-card); }
	.imp-fine { display: flex; align-items: center; gap: 0.35rem; margin-top: -0.5rem; font-size: var(--fs-xs); color: var(--text-muted); }

	/* Vista previa: una sola tarjeta con filas separadas por líneas finas */
	.imp-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; margin: 0; font-size: var(--fs-md); color: var(--text-secondary); }
	.imp-summary strong { color: var(--text-main); }
	.imp-tag { padding: 0.1rem 0.55rem; border-radius: 999px; font-size: var(--fs-xs); font-weight: 600; color: var(--text-muted); background: var(--chip-bg); }
	.imp-list {
		list-style: none; margin: 0; padding: 0 0.85rem; max-height: min(56vh, 30rem); overflow-y: auto;
		border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--bg-subtle);
	}
	.imp-row {
		display: grid; grid-template-columns: auto 1fr auto; gap: 0.75rem; align-items: center; padding: 0.7rem 0;
		animation: imp-in 260ms cubic-bezier(0.23, 1, 0.32, 1) backwards; animation-delay: calc(var(--i) * 35ms);
		transition: opacity 160ms ease;
	}
	.imp-row + .imp-row { border-top: 1px solid var(--border); }
	.imp-row.is-off { opacity: 0.45; }
	.imp-check { width: 20px; height: 20px; margin: 0; accent-color: var(--primary); cursor: pointer; }
	.imp-main { display: grid; gap: 0.1rem; min-width: 0; }
	.imp-title { font-weight: 600; color: var(--text-main); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.imp-meta { display: flex; flex-wrap: nowrap; align-items: center; gap: 0.45rem; white-space: nowrap; font-size: var(--fs-sm); color: var(--text-muted); min-width: 0; }
	.imp-cat {
		min-width: 0; max-width: 100%; padding: 0.15rem 1.4rem 0.15rem 0.5rem; border-radius: 999px;
		border: 1px solid transparent; background-color: var(--chip-bg);
		font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--text-secondary); cursor: pointer;
		appearance: none; background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%);
		background-position: right 0.65rem center, right 0.4rem center; background-size: 4px 4px; background-repeat: no-repeat;
		transition: border-color 0.2s ease, color 0.2s ease;
	}
	.imp-cat:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
	.imp-cat.is-missing { color: var(--warning-text); border-color: var(--warning-border); border-style: dashed; background-color: transparent; }
	.imp-amount { font-weight: 700; font-variant-numeric: tabular-nums; color: var(--text-main); white-space: nowrap; }
	.imp-amount.is-income { color: var(--success-text); }

	.imp-errors { font-size: var(--fs-sm); color: var(--text-secondary); }
	.imp-errors summary { cursor: pointer; font-weight: 600; }
	.imp-errors ul { margin: 0.4rem 0 0; padding-left: 1rem; display: grid; gap: 0.25rem; }
	.imp-errors code { overflow-wrap: anywhere; }
	.imp-step > .imp-fine { margin-top: -0.25rem; }
	.imp-actions { display: grid; grid-template-columns: 1fr 2fr; gap: 0.6rem; }
	@media (prefers-reduced-motion: reduce) {
		.imp-step, .imp-row { animation: none; }
	}
</style>
