<script>
	// Importar movimientos: la IA del usuario lee la captura y LUKA solo lee el texto que devuelve.
	import { transactionService } from '#lib/services/transactionService.js';
	import { formatMoney } from '#lib/services/currencyService.js';
	import { importPrompt, parseImport, suggestCategories, markDuplicates } from '#lib/importer.js';
	import { todayLocal, formatShortDate } from '#lib/utils.js';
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
			copyNote = 'Copiadas. Pégalas en tu IA junto con la captura.';
		} catch {
			copyNote = 'No se pudo copiar. Selecciona el texto y cópialo a mano.';
		}
		copyTimer = setTimeout(() => (copyNote = ''), 4000);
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
			<div class="form-group">
				<label for="imp-wallet">1. ¿A qué cuenta?</label>
				<select id="imp-wallet" bind:value={walletId}>
					{#each wallets as w (w.id)}<option value={w.id}>{w.name} ({formatMoney(w.balance, w.currency)})</option>{/each}
				</select>
			</div>

			<div class="form-group">
				<span class="imp-label" id="imp-s2">2. Pídele a tu IA que lea la captura</span>
				<small class="profile-help">Abre tu IA favorita, adjunta la captura de tus movimientos y pega estas instrucciones. La captura no pasa por LUKA ni se guarda.</small>
				<button type="button" class="btn btn-secondary btn-sm imp-copy" onclick={copyPrompt} aria-describedby="imp-s2">
					<i class="ph-bold ph-copy" aria-hidden="true"></i> Copiar instrucciones
				</button>
				<span class="imp-note" role="status">{copyNote}</span>
			</div>

			<div class="form-group">
				<label for="imp-text">3. Pega aquí lo que respondió</label>
				<textarea id="imp-text" name="movimientos" bind:value={text} rows="7" placeholder={'2026-12-04 | gasto | 18000 | Almuerzo\n2026-12-04 | ingreso | 250000 | Envío de Laura'} autocomplete="off" spellcheck="false" aria-describedby="imp-err"></textarea>
			</div>

			<div id="imp-err" aria-live="polite">
				{#if message}<div class="alert-error" role="alert">{message}</div>{/if}
			</div>
			<button class="btn btn-primary btn-block sheet-submit" disabled={busy || !wallets.length}>{busy ? 'Leyendo…' : 'Ver vista previa'}</button>
		</form>
	{:else}
		<div class="imp-step">
			<p class="imp-summary">
				<strong>{chosen.length}</strong> por guardar en <strong>{wallet?.name}</strong>
				{#if dupCount} · {dupCount} {dupCount === 1 ? 'ya estaba' : 'ya estaban'}{/if}
				{#if errors.length} · {errors.length} sin leer{/if}
			</p>
			{#if truncated}<div class="alert-error" role="alert">Había {truncated} movimientos; se muestran los primeros {rows.length}. Importa el resto después.</div>{/if}

			<ul class="imp-list">
				{#each rows as r, i (i)}
					<li class="imp-row" class:is-dup={r.dup} class:is-off={!r.include} style:--i={Math.min(i, 8)}>
						<label class="imp-check">
							<input type="checkbox" bind:checked={r.include} aria-label="Incluir {r.title}" />
						</label>
						<div class="imp-main">
							<span class="imp-title">{r.title}</span>
							<span class="imp-meta">{formatShortDate(r.date)}{r.dup ? ' · Ya registrado' : ''}</span>
						</div>
						<span class="imp-amount" class:is-income={r.type === 'income'}>{r.type === 'income' ? '+' : '−'}{formatMoney(r.amount, wallet?.currency)}</span>
						<select class="imp-cat" class:is-missing={r.include && !r.category_id} bind:value={r.category_id} aria-label="Categoría de {r.title}" aria-invalid={r.include && !r.category_id}>
							<option value="">Elegir categoría</option>
							{#each catsOf(r.type) as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
						</select>
					</li>
				{/each}
			</ul>

			{#if errors.length}
				<details class="imp-errors">
					<summary>{errors.length} {errors.length === 1 ? 'línea no se pudo leer' : 'líneas no se pudieron leer'}</summary>
					<ul>{#each errors as e}<li><code>{e.line}</code> <span>{e.reason}</span></li>{/each}</ul>
				</details>
			{/if}

			<small class="profile-help">Al guardar, el saldo de {wallet?.name} se ajusta con estos movimientos. Si ya lo habías corregido a mano, desmarca los que ya cuentan.</small>
			<div aria-live="polite">{#if message}<div class="alert-error" role="alert">{message}</div>{/if}</div>

			<div class="imp-actions">
				<button type="button" class="btn btn-secondary" onclick={() => (step = 'paste')}>Volver</button>
				<button type="button" class="btn btn-primary" disabled={busy || !chosen.length || missing > 0} onclick={save}>
					{busy ? 'Guardando…' : missing ? `Faltan ${missing} categorías` : `Guardar ${chosen.length}`}
				</button>
			</div>
		</div>
	{/if}
</Sheet>

<style>
	@keyframes imp-in { from { opacity: 0; transform: translateY(6px); } }
	.imp-step { animation: imp-in 220ms cubic-bezier(0.23, 1, 0.32, 1); }
	.imp-label { font-size: var(--fs-md); font-weight: 600; color: var(--text-muted); }
	.imp-copy { align-self: flex-start; }
	.imp-note { min-height: 1.2em; font-size: var(--fs-sm); color: var(--success-text); }
	textarea {
		padding: 0.7rem 0.85rem; border: 1px solid var(--border); border-radius: var(--radius-md);
		font: inherit; font-size: var(--fs-md); line-height: 1.45; resize: vertical; min-height: 7rem; outline: none;
		background: var(--bg-card); color: var(--text-main);
	}
	textarea:focus { border-color: var(--primary); }
	.imp-summary { margin: 0 0 0.75rem; font-size: var(--fs-md); color: var(--text-secondary); }
	.imp-list { list-style: none; margin: 0 0 0.75rem; padding: 0; display: grid; gap: 0.5rem; max-height: min(58vh, 32rem); overflow-y: auto; }
	.imp-row {
		display: grid; grid-template-columns: auto 1fr auto; grid-template-areas: 'chk main amt' 'chk cat cat'; gap: 0.25rem 0.65rem; align-items: center;
		padding: 0.55rem 0.75rem; border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--bg-subtle);
		animation: imp-in 260ms cubic-bezier(0.23, 1, 0.32, 1) backwards; animation-delay: calc(var(--i) * 35ms);
		transition: opacity 160ms ease;
	}
	.imp-row.is-off { opacity: 0.55; }
	.imp-check { grid-area: chk; display: grid; place-items: center; min-width: 44px; min-height: 44px; margin: -0.5rem 0 -0.5rem -0.5rem; cursor: pointer; }
	.imp-check input { width: 20px; height: 20px; accent-color: var(--primary); cursor: pointer; }
	.imp-main { grid-area: main; display: grid; min-width: 0; }
	.imp-title { font-weight: 700; color: var(--text-main); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.imp-meta { font-size: var(--fs-sm); color: var(--text-muted); }
	.imp-amount { grid-area: amt; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--danger-text); }
	.imp-amount.is-income { color: var(--success-text); }
	.imp-cat {
		grid-area: cat; padding: 0.55rem 0.7rem; min-height: 44px; border: 1px solid var(--border); border-radius: var(--radius-md);
		font: inherit; font-size: var(--fs-md); background: var(--bg-card); color: var(--text-main);
	}
	.imp-cat.is-missing { border-color: var(--warning); background: var(--warning-soft); color: var(--warning-text); }
	.imp-errors { margin-bottom: 0.75rem; font-size: var(--fs-sm); color: var(--text-secondary); }
	.imp-errors summary { cursor: pointer; font-weight: 600; }
	.imp-errors ul { margin: 0.4rem 0 0; padding-left: 1rem; display: grid; gap: 0.25rem; }
	.imp-errors code { overflow-wrap: anywhere; }
	.imp-actions { display: grid; grid-template-columns: 1fr 2fr; gap: 0.6rem; margin-top: 0.75rem; }
	@media (prefers-reduced-motion: reduce) {
		.imp-step, .imp-row { animation: none; }
	}
</style>
