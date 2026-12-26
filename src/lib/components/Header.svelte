<script context="module">
	/** ヘッダーはページごとに作り直されるので、前のページの線の形をここに残し、そこから次のタブへ動かす */
	/** @typedef {{ l: number, r: number, t: number }} Shape */
	/** @type {Shape | null} */
	let last = null;
</script>

<script>
	import { onMount } from 'svelte';
	import { tweened } from 'svelte/motion';
	import { page } from '$app/stores';
	import { cubicBezier } from '$lib/cubicBezier';

	const TABS = ['/blog', '/works', '/photo'];
	/** 枠と中身（アイコン・テキスト）のすき間、角の丸み（px） */
	const PAD_X = 12;
	const PAD_TOP = 10;
	const RADIUS = 8;

	/** @type {Record<string, HTMLAnchorElement>} */
	const links = {};
	/** @type {HTMLDivElement} */
	let header;
	let width = 0;
	let height = 0;
	let mounted = false;

	// 記事ページ（/blog/xxx）でも blog タブを選択中にする。ホームは選択中のタブなし
	$: active = TABS.find((h) => $page.url.pathname === h || $page.url.pathname.startsWith(h + '/'));

	/** 線の形。l / r は枠の左右、t は枠の上端（ヘッダーの左上が原点）。t が下端と同じなら枠なし */
	const shape = tweened(/** @type {Shape | null} */ (last), { duration: 400, easing: cubicBezier([0.7, 0, 0.2, 1]) });
	shape.subscribe((v) => v && (last = v));

	/** @returns {Shape} */
	function target() {
		const h = header.getBoundingClientRect();
		const bottom = h.height - 0.5;
		// 選択中のタブが無ければ、前の位置のまま枠を下端まで沈める
		if (!active) return { l: last?.l ?? 0, r: last?.r ?? 0, t: bottom };
		const a = links[active].getBoundingClientRect();
		return { l: a.left - h.left - PAD_X, r: a.right - h.left + PAD_X, t: a.top - h.top - PAD_TOP };
	}

	onMount(() => {
		mounted = true;
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const to = target();
		const bottom = header.getBoundingClientRect().height - 0.5;
		// 前のページで枠が無かった（ホーム）ときは、左端からではなく新しいタブの真下からせり上げる
		if (last && last.t >= bottom - 1) shape.set({ ...to, t: bottom }, { duration: 0 });
		shape.set(to, { duration: last && !reduce ? 400 : 0 });
	});
	// 同じヘッダーのまま選択中のタブが変わったときも動かす
	$: if (mounted) active, shape.set(target());

	/** ヘッダーの下端の線と、選択中のタブを囲む線を1本でつなぐ。下端からタブの側面へは内向きの角丸で立ち上げる */
	/** @param {Shape | null} v @param {number} w @param {number} h */
	function linePath(v, w, h) {
		const b = h - 0.5;
		if (!v) return `M0 ${b} H${w}`;
		const { l, r, t } = v;
		const k = Math.max(0, Math.min(RADIUS, (b - t) / 2, (r - l) / 4));
		return (
			`M0 ${b} H${l - k} A${k} ${k} 0 0 0 ${l} ${b - k} V${t + k} A${k} ${k} 0 0 1 ${l + k} ${t}` +
			` H${r - k} A${k} ${k} 0 0 1 ${r} ${t + k} V${b - k} A${k} ${k} 0 0 0 ${r + k} ${b} H${w}`
		);
	}
	$: d = linePath($shape, width, height);
</script>

<svelte:window on:resize={() => mounted && shape.set(target(), { duration: 0 })} />

<div class="Header" data-visual-id="header" bind:this={header} bind:clientWidth={width} bind:clientHeight={height}>
	<svg class="Line" width={width} height={height} aria-hidden="true"><path {d} /></svg>
	<div class="Buttons">
		<div class="HomeButton Button">
			<a href="/">
				<svg class="Logo" viewBox="0 0 1143 1172" overflow="visible" role="img" aria-label="Rhoknov">
					<!-- static/RhoknovLogoAnimated.svg と同じ構造。クはロ・ノと重なる所をマスクで切り抜き、マスクも文字と一緒に動く。ホームのロゴとIDが重ならないよう header- を付ける -->
					<defs>
						<path id="header-ro" d="M642.136,378.352L482.584,102H163.48l-81.503,141.166h0L3.927,378.352l159.553,276.352h319.104l81.503-141.166h0l78.05-135.186ZM52.713,378.352l65.725-113.84c23.033-37.771,62.58-95.052,78.675-104.56,16.521-9.76,83.605-15.053,126.07-15.703h135.007l135.16,234.103-65.726,113.841c-23.033,37.772-62.58,95.053-78.674,104.558-16.521,9.763-83.605,15.054-126.072,15.705h-135.006L52.713,378.352Z" />
						<path id="header-no" d="M638.326,886.211l-153.454-265.79-36.591,21.125,141.259,244.665-65.714,113.82c-23.033,37.772-62.593,95.071-78.687,104.578-16.521,9.76-83.605,15.054-126.073,15.705h-147.203v42.249h306.907l81.504-141.166h0s78.051-135.186,78.051-135.186Z" />
						<mask id="header-cut-ro" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="3143" height="3172">
							<rect x="-1000" y="-1000" width="3143" height="3172" fill="#fff" />
							<g transform="translate(-3.55 2.05)"><use class="Ro" href="#header-ro" fill="#000" stroke="#000" stroke-width="60.4" /></g>
						</mask>
						<mask id="header-cut-no" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="3143" height="3172">
							<rect x="-1000" y="-1000" width="3143" height="3172" fill="#fff" />
							<use class="No" href="#header-no" fill="#000" stroke="#000" stroke-width="60.4" />
						</mask>
					</defs>
					<use class="Ro" href="#header-ro" />
					<g mask="url(#header-cut-ro)"><g class="Ku1"><path d="M1076.038,382.652l-159.554-276.352h-319.102l-41.036,71.075,26.114,45.23c19.73-28.414,39.108-52.771,48.557-58.353,16.521-9.76,83.603-15.053,126.07-15.703h135.008l135.158,234.103-65.714,113.821c-23.03,37.772-62.589,95.071-78.686,104.578-16.521,9.76-83.605,15.054-126.073,15.705h-147.203v42.249h306.907l81.504-141.166h0s78.051-135.186,78.051-135.186Z" /> <polygon points="556.346 177.375 580.74 219.62 521.499 322.229 497.106 279.98" /> <polygon points="480.516 393.214 521.499 322.229 497.106 279.98 443.925 372.09 480.516 393.214" /></g></g>
					<use class="No" href="#header-no" />
					<g mask="url(#header-cut-no)"><g class="Ku2"><path d="M1073.846,885.342l-159.554-276.352h-319.102l-41.036,71.075,26.114,45.23c19.73-28.414,39.108-52.771,48.557-58.353,16.521-9.76,83.603-15.053,126.07-15.703h135.008l135.158,234.103-65.714,113.821c-23.03,37.772-62.589,95.071-78.686,104.578-16.521,9.76-83.605,15.054-126.073,15.705h-147.203v42.249h306.907l81.504-141.166h0s78.051-135.186,78.051-135.186Z" /> <polygon points="554.154 680.065 578.548 722.31 519.307 824.919 494.914 782.669" /> <polygon points="478.324 895.904 519.307 824.919 494.914 782.669 441.733 874.78 478.324 895.904" /></g></g>
				</svg>
			</a>
		</div>
		<div class="BasicButtons">
			<div class="BlogButton Button">
				<a href="/blog" bind:this={links['/blog']} class:active={active === '/blog'} aria-current={active === '/blog' ? 'page' : undefined}>
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path class="Pen" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
					<span>blog</span>
				</a>
			</div>
			<div class="WorksButton Button">
				<a href="/works" bind:this={links['/works']} class:active={active === '/works'} aria-current={active === '/works' ? 'page' : undefined}>
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path class="BracketR" d="m16 18 6-6-6-6" /><path class="BracketL" d="m8 6-6 6 6 6" /></svg>
					<span>works</span>
				</a>
			</div>

			<div class="PhotoButton Button">
				<a href="/photo" bind:this={links['/photo']} class:active={active === '/photo'} aria-current={active === '/photo' ? 'page' : undefined}>
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" /><circle class="Lens" cx="12" cy="13" r="3" /></svg>
					<span>photo</span>
				</a>
			</div>
		</div>
	</div>
</div>

<style>
	.Buttons {
		display: flex;
		align-items: center;
		vertical-align: middle;
		height: fit-content;
		color: var(--color-paper);
	}
	.Header {
		position: relative;
		background-color: var(--color-ink);
		z-index: 100;
	}
	/* 下端の線と選択中のタブの枠。形は script の linePath */
	.Line {
		position: absolute;
		top: 0;
		left: 0;
		overflow: visible;
		pointer-events: none;
		fill: none;
		stroke: var(--color-muted);
		stroke-opacity: 0.45;
		stroke-width: 1;
	}
	.Header .BasicButtons {
		display: flex;
		align-items: center;
		justify-content: center;
		/* 最初のタブの左端を、幅60%で中央に置いた各ページの要素の左端（20%）にそろえる。
		   86px = ロゴの幅と左右の余白（20 + 30 + 20）+ タブの左余白 15 + padding 1。狭い画面ではロゴのすぐ右に並べる */
		margin-left: max(0px, calc(20% - 86px));
		/* タブを下端の線へ寄せる（線までの距離 30.5px → 15.5px）。ヘッダーの高さとロゴの位置は変えない */
		position: relative;
		top: 15px;
	}
	.Button {
		height: 30px;
		margin: 20px 15px;
		text-align: center;
		padding: 1px;
	}
	.Button a {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 100%;
	}
	/* 選択されていないタブは奥にあるように少し暗くする */
	.BasicButtons a {
		opacity: 0.5;
		transition: opacity 0.3s;
	}
	.BasicButtons a.active,
	.BasicButtons a:hover,
	.BasicButtons a:focus-visible {
		opacity: 1;
	}
	.BasicButtons a.active span,
	.BasicButtons a:hover,
	.BasicButtons a:focus-visible {
		color: var(--color-key);
	}
	.Button a:focus-visible {
		outline: 2px solid var(--color-key);
		outline-offset: 2px;
	}
	.BasicButtons a {
		gap: 6px;
		/* タブの幅をそろえ、中身は左端に寄せる。168px + 枠の左右の余白 12px × 2 = 192px（元の works / photo の枠 96px の2倍） */
		width: 168px;
		justify-content: flex-start;
	}
	/* 狭い画面では3つ並ぶと収まらないので、中身の幅に戻す（168px のタブ3つが収まるのは約723px以上） */
	@media (max-width: 800px) {
		.BasicButtons a {
			width: auto;
		}
	}
	/* 線の色を currentColor にしてホバー時の文字色に追従させる */
	.Icon {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.HomeButton {
		margin: 30px 20px;
		width: 30px;
		height: 30px;
	}

	/* ホバー・フォーカスで1回だけ動く。イージングはホームのロゴアニメーションと同じ */
	.Icon path,
	.Icon circle {
		transform-box: fill-box;
		animation: 0.4s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.Logo {
		display: block;
		width: 100%;
		height: 100%;
		fill: currentColor;
	}
	/* ロゴはホバー中、4文字が六角形の斜めの軸に沿って外へ少し離れる。離すと戻る */
	.Logo :is(.Ro, .No, .Ku1, .Ku2) {
		transition: transform 0.267s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.HomeButton a:is(:hover, :focus-visible) .Ro {
		transform: translate(-75px, -130px);
	}
	.HomeButton a:is(:hover, :focus-visible) .Ku1 {
		transform: translate(75px, -130px);
		transition-delay: 0.027s;
	}
	.HomeButton a:is(:hover, :focus-visible) .No {
		transform: translate(-75px, 130px);
		transition-delay: 0.053s;
	}
	.HomeButton a:is(:hover, :focus-visible) .Ku2 {
		transform: translate(75px, 130px);
		transition-delay: 0.08s;
	}
	.Pen {
		transform-origin: 0% 100%;
	}
	a:is(:hover, :focus-visible) .Pen {
		animation-name: pen-write;
	}
	a:is(:hover, :focus-visible) .BracketL {
		animation-name: bracket-left;
	}
	a:is(:hover, :focus-visible) .BracketR {
		animation-name: bracket-right;
	}
	.Lens {
		transform-origin: center;
	}
	a:is(:hover, :focus-visible) .Lens {
		animation-name: shutter;
	}
	@keyframes pen-write {
		25% { transform: rotate(-14deg); }
		50% { transform: rotate(6deg); }
		75% { transform: rotate(-6deg); }
	}
	@keyframes bracket-left {
		50% { transform: translateX(-3px); }
	}
	@keyframes bracket-right {
		50% { transform: translateX(3px); }
	}
	@keyframes shutter {
		40% { transform: scale(0.3); }
	}
	/* ホバー時の指定のほうが詳細度が高いので、!important で必ず止める */
	@media (prefers-reduced-motion: reduce) {
		.Icon path,
		.Icon circle {
			animation: none !important;
		}
		.Logo :is(.Ro, .No, .Ku1, .Ku2) {
			transition: none;
			transform: none !important;
		}
	}
</style>
