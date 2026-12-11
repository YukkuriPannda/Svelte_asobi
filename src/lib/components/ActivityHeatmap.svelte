<script lang="ts">
	// Issue #15: 直近2年の公開コミット（マージを除く）を JST の曜日×時間で数えたもの。
	// scripts/github-activity.mjs がビルド時に集計する（npm run build:activity）。
	import { onMount } from 'svelte';
	import activity from '$lib/generated/activity.json';

	const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
	const DAY_NAMES = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
	const counts: number[][] = activity.counts;
	const lastDates: (string | null)[][] = activity.lastDates;

	const max = Math.max(...counts.flat());
	const daily = counts.map((row) => row.reduce((a, b) => a + b, 0));
	const total = daily.reduce((a, b) => a + b, 0);
	const busiest = total ? DAY_NAMES[daily.indexOf(Math.max(...daily))] : '—';
	const level = (n: number) => (n ? Math.ceil((n / max) * 4) : 0);

	// 今日（JST・月曜=0）の行だけキーカラーにする。プリレンダー時は決めず、表示時に求める。
	let today = -1;
	onMount(() => (today = (new Date(Date.now() + 9 * 3600e3).getUTCDay() + 6) % 7));

	// ホバー（タッチではタップ）したドットの情報。x, y はパネル内のドット中心
	let tip: { d: number; h: number; x: number; y: number } | null = null;
	const show = (d: number, h: number, e: PointerEvent) => {
		const el = e.currentTarget as HTMLElement;
		tip = { d, h, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop };
	};
	// タッチは指を離すと pointerleave が来るので、ドット以外をタップするまで出したままにする
	const hide = (e: PointerEvent) => {
		if (e.pointerType === 'mouse') tip = null;
	};
	const hideOutside = (e: PointerEvent) => {
		if (!(e.target as Element).closest?.('.grid .dot')) tip = null;
	};
</script>

<svelte:window on:pointerdown={hideOutside} />

<section class="panel">
	<div class="top"><span>01</span><span>ACTIVITY</span></div>
	<div class="title">
		<h2>Last 2 years</h2>
		<span>COMMITS, HOUR BY HOUR</span>
	</div>
	<div class="grid">
		{#each [0, 6, 12, 18] as h}
			<span class="tick" style:grid-column="{h + 2} / span 6">{String(h).padStart(2, '0')}</span>
		{/each}
		{#each counts as row, d}
			<span class="day" class:today={d === today}>{DAYS[d]}</span>
			{#each row as n, h}
				<i
					class="dot l{level(n)}"
					class:today={d === today}
					on:pointerenter={(e) => show(d, h, e)}
					on:pointerleave={hide}
				></i>
			{/each}
		{/each}
	</div>
	{#if tip}
		{@const n = counts[tip.d][tip.h]}
		<div
			class="tip"
			style:left="{tip.x}px"
			style:top="{tip.y}px"
			style:--shift={tip.h < 4 ? '0%' : tip.h > 19 ? '-100%' : '-50%'}
		>
			{DAY_NAMES[tip.d]} {String(tip.h).padStart(2, '0')}:00 · {n} COMMIT{n === 1 ? '' : 'S'}
			{#if lastDates[tip.d][tip.h]}<br />LAST {lastDates[tip.d][tip.h]}{/if}
		</div>
	{/if}
	<div class="legend">
		LESS {#each [1, 2, 3, 4] as l}<i class="dot l{l}"></i>{/each} MORE
	</div>
	<dl class="summary">
		<div><dt>TOTAL</dt><dd>{total}</dd></div>
		<div><dt>BUSIEST</dt><dd>{busiest}</dd></div>
	</dl>
</section>

<style>
	.panel {
		box-sizing: border-box;
		width: calc(100% - 40px);
		max-width: 480px;
		margin: 0 auto;
		padding: 16px;
		background: color-mix(in srgb, var(--color-surface) 60%, transparent);
		backdrop-filter: blur(12px);
		border-radius: 12px;
		position: relative;
		color: var(--color-paper);
		font-family: 'Courier New', Courier, monospace;
		font-size: 11px;
	}
	.top,
	.title {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		color: var(--color-muted);
	}
	.title {
		margin: 8px 0 12px;
	}
	h2,
	dd {
		margin: 0; /* destyle.css（CDN）が読めない環境でも崩さない */
	}
	h2 {
		font-size: 18px;
		font-weight: bold;
		color: var(--color-paper);
	}
	.grid {
		display: grid;
		grid-template-columns: 1.5em repeat(24, 1fr);
		gap: 3px;
		align-items: center;
		justify-items: center;
	}
	.tick {
		justify-self: start;
		color: var(--color-muted);
	}
	.day {
		grid-column: 1;
		color: var(--color-muted);
	}
	.dot {
		display: block;
		width: 50%;
		max-width: 5px;
		aspect-ratio: 1;
		border-radius: 50%;
		--c: var(--color-paper);
	}
	/* ドットは小さいので、見えない当たり判定を周りに広げる */
	.grid .dot {
		position: relative;
	}
	.grid .dot::before {
		content: '';
		position: absolute;
		inset: -5px;
	}
	.dot.today {
		--c: var(--color-key);
	}
	.day.today {
		color: var(--color-key);
	}
	.l0 {
		width: 12.5%;
		background: var(--color-muted);
		opacity: 0.4;
	}
	.l1 {
		background: color-mix(in srgb, var(--c) 30%, var(--color-surface));
	}
	.l2 {
		background: color-mix(in srgb, var(--c) 55%, var(--color-surface));
	}
	.l3 {
		background: color-mix(in srgb, var(--c) 80%, var(--color-surface));
	}
	.l4 {
		background: var(--c);
	}
	.tip {
		position: absolute;
		transform: translate(var(--shift), calc(-100% - 6px));
		padding: 4px 8px;
		border-radius: 4px;
		background: var(--color-surface);
		color: var(--color-paper);
		white-space: nowrap;
		pointer-events: none;
	}
	.legend {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: 4px;
		margin-top: 10px;
		color: var(--color-muted);
	}
	.legend .dot {
		width: 4px;
	}
	.summary {
		display: flex;
		gap: 32px;
		margin-top: 10px;
		padding-top: 10px;
		border-top: 1px solid color-mix(in srgb, var(--color-muted) 40%, transparent);
	}
	dt {
		color: var(--color-muted);
	}
	dd {
		font-size: 16px;
		font-weight: bold;
	}
</style>
