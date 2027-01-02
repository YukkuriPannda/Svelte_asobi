<script lang="ts">
	// ブログ一覧を縦に貫く2本の線と交点の円、カードの写真の明るい所に出すドットを描く。
	// スクロールのたびに描くので、画面の大きさの canvas 1枚にまとめ、CSS の filter や mask を使わない（スマホで重い）。
	// 一覧（position: relative）の直下に置き、その大きさを width・height に渡す
	import { onMount } from 'svelte';
	import { curveCrossings, verticalCurve, type CurvePoint } from '$lib/verticalCurve';

	export let width: number;
	export let height: number;
	/** カードごとのドットの候補。dots は card の左上基準の px */
	export let cards: { card: HTMLElement; dots: CurvePoint[] }[];

	/** スクロールに対する線の速さ。1 でページと一緒に動き、小さいと奥、大きいと手前にあるように見える */
	const LINE_SPEED = 1.5;
	/** 灰色の線の速さ。オレンジと変えて、スクロールで交差する位置を動かす */
	const SIDE_SPEED = 1.75;
	/** 曲がりの左右の位置（一覧の幅に対する比率）。外側はカードの右端（1）からはみ出す */
	const OUTER = 1.12;
	const INNER = 0.55;
	/** 画面の右端との間に残す幅（px）。横スクロールを出さないため、狭い画面では OUTER よりこちらを優先する */
	const SCREEN_MARGIN = 8;
	/** 隣の灰色の線の、オレンジの線からの左右のずれ（幅に対する比率）。符号が変わる所で交差する */
	const SIDE_OFFSETS = [-0.04, 0.04];
	/** 灰色の線の制御点の長さ。オレンジ（0.5）と変えて、形を少し崩す */
	const SIDE_HANDLE = 0.4;
	/** サイトのオレンジ（--color-key）より明度を10%下げた色 */
	const LINE_COLOR = '#cb6200';
	const SIDE_COLOR = '#6d6a66';
	const LINE_WIDTH = 2;
	/** 交点に置く円の半径（px） */
	const NODE_RADIUS = 5;
	/** 交点からこの距離（px）まで線を隠す */
	const NODE_CLEARANCE = 10.5;
	/** ドットの粒の直径（px） */
	const DOT_PX = 4;
	/** 上に重ねる文字とのコントラストが4.5を下回らない明るさ */
	const DOT_RGB = '115, 115, 115';
	/** 線からこの距離（px）までドットを出す。半分までは粒の大きさを変えない */
	const MAX_RANGE_PX = 15;
	/** 狭い画面で全面に広がらないよう、範囲を一覧の幅のこの比率までに抑える */
	const MAX_RANGE_RATIO = 0.1;
	/** カードの角丸（BlogPanel と同じ、px） */
	const CARD_RADIUS = 10;
	/** 画面の上下に余分に描く高さ（画面の高さに対する比率）。速いスクロールで端が見えないようにする */
	const OVERSCAN = 0.25;

	/** 粒の大きさの段階数 */
	const SIZES = 8;

	let canvas: HTMLCanvasElement;
	/** ぼけた粒の絵。小さい順に SIZES 段階 */
	let sprites: HTMLCanvasElement[] = [];

	// スクロールで線がずれても端が空かないよう、ずれる分だけ長くしておく（遅いときは上へ、速いときは下へ）。
	// 曲がりの間隔がそろうよう、長さは2本で同じにする
	$: length = height * (1 + Math.max(Math.abs(1 - LINE_SPEED), Math.abs(1 - SIDE_SPEED)));
	$: swing = [Math.min(OUTER, canvas && width ? screenRoom() / width : OUTER), INNER];
	$: key = verticalCurve(width, length, swing);
	$: side = verticalCurve(width, length, swing, SIDE_OFFSETS, SIDE_HANDLE);
	$: range = Math.min(MAX_RANGE_PX, width * MAX_RANGE_RATIO);
	// 左側には何も描かないので、線とドットが届く所から右だけを canvas にする
	$: left = Math.floor(Math.min(...[...key, ...side].map((p) => p.x - range)) - DOT_PX);
	// 一覧の右へはみ出す分も canvas に含める
	$: right = Math.ceil(Math.max(width, ...[...key, ...side].map((p) => p.x + NODE_RADIUS)));
	// カードの位置は、一覧の大きさが変わったとき（どれかのカードの高さが変わったとき）だけ読み直す
	$: boxes = cards.map(({ card, dots }) => ({
		x: card.offsetLeft,
		y: card.offsetTop,
		width: card.offsetWidth,
		height: height && card.offsetHeight,
		dots
	}));
	$: if (sprites.length) draw(key, side, boxes, left, right);

	/** 半径 radius の円を 1px ぼかした絵。粒ごとに CSS でぼかす代わりに使う */
	function blurredDot(radius: number, scale: number) {
		const image = document.createElement('canvas');
		image.width = image.height = Math.ceil((radius + 2.5) * 2 * scale);
		const ctx = image.getContext('2d')!;
		const half = image.width / 2;
		const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
		// 中心から端までの濃さ。小さい円ほど、ぼかすと薄くなる
		const peak = 1 - Math.exp(-(radius * radius) / 2);
		[1, 0.85, 0.47, 0.15, 0.02, 0].forEach((alpha, i) =>
			gradient.addColorStop(Math.min(i / 4.5, 1), `rgba(${DOT_RGB}, ${alpha * peak})`)
		);
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, image.width, image.height);
		return image;
	}

	/** 一覧の左端から、線を引いてよい右の限界まで（px） */
	function screenRoom() {
		const { left } = canvas.parentElement!.getBoundingClientRect();
		return document.documentElement.clientWidth - left - SCREEN_MARGIN;
	}

	function shiftOf(speed: number, scrolled: number) {
		return scrolled * (1 - speed) - Math.max(height * (1 - speed), 0);
	}

	/** from〜to の高さの線を、nodes の周り（NODE_CLEARANCE）を空けて引く */
	function stroke(
		ctx: CanvasRenderingContext2D,
		points: CurvePoint[],
		shift: number,
		nodes: CurvePoint[],
		from: number,
		to: number
	) {
		ctx.beginPath();
		let last: { x: number; y: number; room: number } | undefined;
		for (const point of points) {
			const { x } = point;
			const y = point.y + shift;
			if (y < from - 20) continue;
			// 一番近い交点の円の外側までの余裕。負なら隠す
			const room = Math.min(...nodes.map((n) => Math.hypot(n.x - x, n.y - y))) - NODE_CLEARANCE;
			if (!last) ctx.moveTo(x, y);
			else if (room < 0 !== last.room < 0) {
				const t = last.room / (last.room - room);
				const edge = [last.x + (x - last.x) * t, last.y + (y - last.y) * t] as const;
				if (room < 0) ctx.lineTo(...edge);
				else ctx.moveTo(...edge);
			}
			if (room >= 0) ctx.lineTo(x, y);
			last = { x, y, room };
			if (y > to + 20) break;
		}
		ctx.stroke();
	}

	function redraw() {
		if (sprites.length) draw(key, side, boxes, left, right);
	}

	function draw(key: CurvePoint[], side: CurvePoint[], cards: typeof boxes, left: number, right: number) {
		const ctx = canvas.getContext('2d');
		if (!ctx || !width || !height) return;
		const scale = Math.min(devicePixelRatio || 1, 2);
		const margin = Math.round(innerHeight * OVERSCAN);
		const viewWidth = right - left;
		const viewHeight = Math.min(innerHeight + margin * 2, height);
		const listTop = canvas.parentElement!.getBoundingClientRect().top;
		const from = Math.round(Math.min(Math.max(-listTop - margin, 0), height - viewHeight));
		const to = from + viewHeight;
		const pixelWidth = Math.round(viewWidth * scale);
		const pixelHeight = Math.round(viewHeight * scale);
		if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
			canvas.width = pixelWidth;
			canvas.height = pixelHeight;
			canvas.style.width = `${viewWidth}px`;
			canvas.style.height = `${viewHeight}px`;
		}
		canvas.style.transform = `translate3d(${left}px, ${from}px, 0)`;

		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const scrolled = still ? 0 : Math.max(scrollY, 0);
		const keyShift = shiftOf(LINE_SPEED, scrolled);
		const sideShift = shiftOf(SIDE_SPEED, scrolled);
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, pixelWidth, pixelHeight);
		for (const card of cards) {
			if (card.y > to || card.y + card.height < from) continue;
			const near = [
				...key.map(({ x, y }) => ({ x: x - card.x, y: y + keyShift - card.y })),
				...side.map(({ x, y }) => ({ x: x - card.x, y: y + sideShift - card.y }))
			].filter((point) => point.y > -range && point.y < card.height + range);
			ctx.save();
			ctx.beginPath();
			ctx.rect(
				Math.round((card.x - left) * scale),
				Math.round((card.y - from) * scale),
				Math.round(card.width * scale),
				Math.round(card.height * scale)
			);
			ctx.clip();
			for (const { x, y } of card.dots) {
				let squared = range * range;
				for (const point of near) {
					const dx = point.x - x;
					const dy = point.y - y;
					squared = Math.min(squared, dx * dx + dy * dy);
				}
				const ratio = Math.min(2 - (2 * Math.sqrt(squared)) / range, 1);
				if (ratio <= 0 || outsideCorner(x, y, card)) continue;
				const sprite = sprites[Math.ceil(ratio * SIZES) - 1];
				// 画素の境目にそろえると、拡大縮小の計算が要らず速い
				ctx.drawImage(
					sprite,
					Math.round((card.x + x - left) * scale - sprite.width / 2),
					Math.round((card.y + y - from) * scale - sprite.height / 2)
				);
			}
			ctx.restore();
		}

		// 以降は一覧の左上基準の px で描く
		ctx.setTransform(scale, 0, 0, scale, -left * scale, -from * scale);
		const nodes = curveCrossings(key, side, sideShift - keyShift).map(({ x, y }) => ({ x, y: y + keyShift }));
		ctx.lineWidth = LINE_WIDTH;
		ctx.strokeStyle = SIDE_COLOR;
		stroke(ctx, side, sideShift, nodes, from, to);
		ctx.strokeStyle = LINE_COLOR;
		stroke(ctx, key, keyShift, nodes, from, to);
		ctx.fillStyle = LINE_COLOR;
		for (const { x, y } of nodes) {
			ctx.beginPath();
			ctx.arc(x, y, NODE_RADIUS, 0, Math.PI * 2);
			ctx.fill();
		}
	}

	/** カードの角丸の外側か。x・y はカードの左上基準の px */
	function outsideCorner(x: number, y: number, card: { width: number; height: number }) {
		const dx = Math.max(CARD_RADIUS - x, x - card.width + CARD_RADIUS, 0);
		const dy = Math.max(CARD_RADIUS - y, y - card.height + CARD_RADIUS, 0);
		return Math.hypot(dx, dy) > CARD_RADIUS;
	}

	onMount(() => {
		const scale = Math.min(devicePixelRatio || 1, 2);
		sprites = Array.from({ length: SIZES }, (_, i) => blurredDot(((i + 1) / SIZES) * (DOT_PX / 2), scale));
	});
</script>

<svelte:window on:scroll={redraw} on:resize={redraw} />

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		top: 0;
		left: 0;
		/* カードの地と写真の上、文字とサムネイルの下 */
		z-index: 1;
		pointer-events: none;
		will-change: transform;
	}
</style>
