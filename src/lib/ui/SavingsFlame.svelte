<script>
	// Llama de ahorro: crece con lo aportado en el mes. El aro mide lo mismo que la llama en cada nivel
	// (la caja cambia de tamaño con el nivel), así nunca queda un círculo grande con una llama diminuta.
	let { level = 0, pct = 0, name = '' } = $props();

	const OUTER = 'M50 4 C54 22 82 38 82 74 C82 98 68 114 50 114 C32 114 18 98 18 74 C18 56 28 46 34 34 C36 44 42 46 44 38 C46 28 48 16 50 4 Z';
	const MID = 'M50 44 C53 58 68 66 68 88 C68 102 60 112 50 112 C40 112 32 102 32 88 C32 76 40 70 44 60 C46 66 49 60 50 44 Z';
	const CORE = 'M50 74 C52 82 59 87 59 97 C59 105 55 111 50 111 C45 111 41 105 41 97 C41 89 47 84 50 74 Z';
	// [cx, cy, radio, desvío en x, retardo en s]
	const EMBERS = [[40, 26, 2.2, -6, 0.05], [62, 34, 1.8, 7, 0.2], [30, 46, 1.6, -9, 0.35], [70, 50, 2, 10, 0.5], [52, 14, 1.5, 3, 0.65], [24, 64, 1.4, -5, 0.8]];
	const EMBER_COUNT = [0, 1, 2, 3, 4, 6];
	const K = 0.6; // la llama ocupa ~55 % del alto del aro en todos los niveles
	const R = 54;
	const C = 2 * Math.PI * R;

	const arc = $derived(C * (1 - Math.min(1, pct / 100)));

	// Pulso de subida de nivel: solo cuando el nivel aumenta tras haber pintado la llama
	let prev = null;
	let up = $state(false);
	$effect(() => {
		up = prev !== null && level > prev;
		prev = level;
	});
</script>

<div class="sf lv{level}" role="img" aria-label="Llama de ahorro: {name}, {pct}% de la meta del mes">
	{#key level}
		<svg class="sf-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
			{#if level >= 2}<circle class="halo" cx="60" cy="64" r="40" />{/if}
			<circle class="track" cx="60" cy="60" r={R} />
			<circle class="arc" cx="60" cy="60" r={R} stroke-dasharray={C} stroke-dashoffset={arc} transform="rotate(-90 60 60)" />
			{#if up}<circle class="pulse" cx="60" cy="60" r={R} />{/if}
			<g transform="translate({60 - 50 * K} {94 - 114 * K}) scale({K})">
				{#if level >= 3}
					<path class="outer tongue" d={OUTER} transform="translate(14 114) rotate(-16) scale(.44) translate(-50 -114)" />
					<path class="outer tongue" d={OUTER} transform="translate(86 114) rotate(16) scale(.38) translate(-50 -114)" />
				{/if}
				<g class="body">
					<path class="outer" d={OUTER} />
					<path class="mid" d={MID} />
					<path class="core" d={CORE} />
				</g>
				{#each EMBERS.slice(0, EMBER_COUNT[level]) as [cx, cy, r, dx, delay]}
					<circle class="ember" {cx} {cy} {r} style="--dx:{dx}px;--delay:{delay}s" />
				{/each}
			</g>
		</svg>
	{/key}
</div>

<style>
	.sf {
		--sf-ease: cubic-bezier(0.23, 1, 0.32, 1);
		--outer: #f97316; --mid: #fbbf24; --core: #fff3c4; --halo: 0.16;
		flex: none; width: var(--box); aspect-ratio: 1;
	}
	.lv0 { --box: 56px; --outer: #8a4b2a; --mid: #b45f2a; --core: #e8a25a; }
	.lv1 { --box: 64px; --outer: #f97316; --mid: #fb923c; --core: #fde68a; }
	.lv2 { --box: 72px; }
	.lv3 { --box: 82px; --outer: #ea580c; --mid: #f97316; --core: #fde047; --halo: 0.22; }
	.lv4 { --box: 94px; --outer: #dc2626; --mid: #f97316; --core: #fde047; --halo: 0.28; }
	.lv5 { --box: 106px; --outer: #2563eb; --mid: #38bdf8; --core: #e0f2fe; --halo: 0.3; }

	.sf-svg { display: block; width: 100%; height: 100%; overflow: visible; }
	.track, .arc, .pulse { fill: none; stroke-width: 4; }
	.track { stroke: var(--border); }
	.arc { stroke: var(--outer); stroke-linecap: round; transition: stroke-dashoffset 0.6s var(--sf-ease); }
	.pulse { stroke: var(--outer); }
	.halo { fill: var(--outer); opacity: var(--halo); }
	.outer { fill: var(--outer); }
	.mid { fill: var(--mid); }
	.core { fill: var(--core); }
	.ember { fill: var(--core); opacity: 0; }
	.body { transform-box: fill-box; transform-origin: 50% 100%; }
	.pulse { transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; }

	/* Sin movimiento por defecto: solo se anima si la persona no pidió reducirlo. El parpadeo dura menos de 5 s y reposa (WCAG 2.2.2). */
	@media (prefers-reduced-motion: no-preference) {
		.sf-svg { animation: sf-pop 0.28s var(--sf-ease) both; }
		.body { animation: sf-flick 1.6s ease-in-out 3; }
		.ember { animation: sf-rise 1.5s ease-out var(--delay) 2 both; }
		.pulse { animation: sf-pulse 0.52s var(--sf-ease) both; }
	}
	@keyframes sf-pop { from { opacity: 0; transform: scale(0.88); } }
	@keyframes sf-flick { 50% { transform: scale(0.97, 1.045); } }
	@keyframes sf-rise {
		0% { opacity: 0; transform: translate(0, 0); }
		25% { opacity: 0.9; }
		100% { opacity: 0; transform: translate(var(--dx), -24px); }
	}
	@keyframes sf-pulse { from { opacity: 0.55; transform: scale(1); } to { opacity: 0; transform: scale(1.18); } }
</style>
