<script lang="ts">
	// ホームのカバー写真（object-fit: cover）を色付きのドットにして、targets の中のSVGの形と文字の形の周りだけにぼんやり見せる。
	// 写真全体のドット画像を一度描き、形を太らせてぼかしたシルエットで毎フレーム切り抜く。形の位置・変形・不透明度に追従する。
	import { onDestroy, onMount } from 'svelte';
	import { LEVELS } from '$lib/halftone/common';
	import { cachedImage, uploadLevels, type PreparedImage } from '$lib/halftone/image';
	import { DOT_SCALE, MAX_CELL_PX } from '$lib/halftone/scroll';
	import { createHalftoneProgram } from '$lib/halftone/shader';

	/** 読み込み済みのカバー写真（同一オリジン） */
	export let img: HTMLImageElement;
	/** ドットを見せる要素のセレクター（親要素の中から探す） */
	export let targets: string;
	/** 箱（角丸の長方形）の範囲だけ、写真モーダル（スマホ版）で文字が出たときの写真と同じ見た目（大きいドット・暗く・ぼかす）にする要素のセレクター。パネルなど */
	export let boxes = '';
	/** ドット格子の大きさ（CSS px） */
	export let cellPx = 4;
	/** 形を外へ太らせる量（CSS px） */
	export let haloPx = 10;
	/** 太らせた形のぼかし（CSS px） */
	export let blurPx = 12;
	/** ドットの下に敷く写真のぼかし（CSS px） */
	export let backdropBlurPx = 6;
	/** 箱の中のドットのぼかし（CSS px）。PhotoDetailModal-mobile の MAX_BLUR_PX（4）の2倍 */
	export let boxBlurPx = 8;

	// シルエットは1/4解像度で描く（ぼかすので粗くてよく、毎フレームの負荷を抑える）
	const S = 0.25;
	let canvas: HTMLCanvasElement;
	let frame = 0;
	let resizeObserver: ResizeObserver | undefined;
	let lastKey = '';
	let width = 0;
	let height = 0;
	let dots: HTMLCanvasElement;
	let boxDots: HTMLCanvasElement;
	let sil: HTMLCanvasElement;
	let blurred: HTMLCanvasElement;
	const paths = new WeakMap<Element, Path2D | null>();
	let prepared: PreparedImage | undefined;
	let halftone: { canvas: HTMLCanvasElement; gl: WebGL2RenderingContext; program: WebGLProgram } | undefined;
	let destroyed = false;

	// Safari（iPadOS 含む）は Canvas 2D の filter に対応していない。そのときは縮小してから引き伸ばしてぼかす
	const CANVAS_FILTER = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;

	/** src を (x, y, w, h) に、半径 px（描画先の座標の単位）でぼかして描く */
	function drawBlurred(
		ctx: CanvasRenderingContext2D,
		src: HTMLCanvasElement | HTMLImageElement,
		px: number,
		x: number,
		y: number,
		w: number,
		h: number
	) {
		if (CANVAS_FILTER) {
			ctx.filter = `blur(${px}px)`;
			ctx.drawImage(src, x, y, w, h);
			ctx.filter = 'none';
			return;
		}
		// shortcut: 縮小・拡大は本物のガウスぼかしより粗い（格子状のむらが出うる）。Safari が filter に対応したら不要
		// 縮小率は見た目で合わせた（ぼかし半径の2倍で、filter の blur に近い強さになる）
		const f = Math.max(1, px * 2);
		const tw = Math.max(1, Math.round(w / f));
		const th = Math.max(1, Math.round(h / f));
		let cur: HTMLCanvasElement | HTMLImageElement = src;
		let cw = src instanceof HTMLImageElement ? src.naturalWidth : src.width;
		let ch = src instanceof HTMLImageElement ? src.naturalHeight : src.height;
		// 一度に大きく縮めると粗くなるので、半分ずつ縮める
		do {
			cw = Math.max(tw, Math.round(cw / 2));
			ch = Math.max(th, Math.round(ch / 2));
			const next = document.createElement('canvas');
			next.width = cw;
			next.height = ch;
			const c = next.getContext('2d')!;
			c.imageSmoothingQuality = 'high';
			c.drawImage(cur, 0, 0, cw, ch);
			cur = next;
		} while (cw > tw || ch > th);
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(cur, x, y, w, h);
	}

	/** 写真全体のドット画像（dots）を作り直す。ドットは /photo と同じ WebGL のハーフトーン（src/lib/halftone/）で描く */
	function draw() {
		const parent = canvas.parentElement;
		if (!parent || !prepared || !halftone) return;
		const dpr = Math.min(devicePixelRatio || 1, 2);
		width = parent.clientWidth;
		height = parent.clientHeight;
		canvas.width = dots.width = boxDots.width = halftone.canvas.width = Math.round(width * dpr);
		canvas.height = dots.height = boxDots.height = halftone.canvas.height = Math.round(height * dpr);
		sil.width = blurred.width = Math.ceil(width * S);
		sil.height = blurred.height = Math.ceil(height * S);

		// object-fit: cover と同じ切り抜き（表示領域は canvas からはみ出す。左下原点の device px）
		const { imageSize, textureSize } = prepared;
		const fit = Math.max(canvas.width / imageSize.width, canvas.height / imageSize.height);
		const rectWidth = imageSize.width * fit;
		const rectHeight = imageSize.height * fit;
		const { gl, program } = halftone;
		const uniform = (name: string) => gl.getUniformLocation(program, name);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.uniform4f(uniform('u_rect'), (canvas.width - rectWidth) / 2, (canvas.height - rectHeight) / 2, rectWidth, rectHeight);
		gl.uniform1f(uniform('u_texScale'), textureSize.width / rectWidth);
		// スクロールモードの前線を全体に行き渡らせ、格子を cell に固定する
		gl.uniform1f(uniform('u_progress'), 1);
		gl.uniform1f(uniform('u_width'), 1);
		gl.uniform1f(uniform('u_levels'), LEVELS);
		gl.uniform1f(uniform('u_dotScale'), DOT_SCALE);
		gl.uniform1f(uniform('u_transparent'), 1);
		gl.uniform1f(uniform('u_maxLod'), prepared.levels.length - 1);
		gl.uniform1i(uniform('u_tex'), 0);
		// WebGL の描画バッファは同じタスクのうちに写す（preserveDrawingBuffer なし）
		const renderDots = (cell: number) => {
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.uniform1f(uniform('u_minCell'), cell * dpr);
			gl.uniform1f(uniform('u_maxCell'), cell * dpr);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			return halftone!.canvas;
		};

		// 箱用: 写真モーダルの効果が100%のときと同じ格子（MAX_CELL_PX）、黒地にドット、ぼかし
		const bctx = boxDots.getContext('2d');
		if (bctx) {
			bctx.fillStyle = '#000';
			bctx.fillRect(0, 0, boxDots.width, boxDots.height);
			drawBlurred(bctx, renderDots(MAX_CELL_PX), boxBlurPx * dpr, 0, 0, boxDots.width, boxDots.height);
		}

		const ctx = dots.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		// ドットのすき間は、ぼかしたカバー写真を暗くしたもの（ドットを浮かせる。cover と同じ切り抜きで、端が透けないよう少し大きめに描く）
		const cover = Math.max(width / img.naturalWidth, height / img.naturalHeight);
		const pad = backdropBlurPx * 2;
		const bw = img.naturalWidth * cover + pad * 2;
		const bh = img.naturalHeight * cover + pad * 2;
		drawBlurred(ctx, img, backdropBlurPx, (width - bw) / 2, (height - bh) / 2, bw, bh);
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		// brightness(0.5) と同じ（不透明な画素を半分の明るさにする）
		ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
		ctx.fillRect(0, 0, dots.width, dots.height);
		ctx.drawImage(renderDots(cellPx), 0, 0);
		lastKey = '';
	}

	/** path / polygon / use（参照先）の形。マスク用の切り欠きは無視する */
	function shapeOf(el: Element): Path2D | null {
		if (!paths.has(el)) {
			let src: Element | null = el;
			if (el instanceof SVGUseElement) src = el.ownerSVGElement?.querySelector(el.href.baseVal) ?? null;
			let d = src?.getAttribute('d') ?? null;
			if (src instanceof SVGPolygonElement) d = `M${src.getAttribute('points')}Z`;
			paths.set(el, d ? new Path2D(d) : null);
		}
		return paths.get(el) ?? null;
	}

	/** 親要素までの不透明度の積（非表示なら0） */
	function opacityOf(el: Element, stop: Element) {
		let alpha = 1;
		for (let n: Element | null = el; n && n !== stop; n = n.parentElement) {
			const style = getComputedStyle(n);
			if (style.visibility === 'hidden' || style.display === 'none') return 0;
			alpha *= Number(style.opacity);
		}
		return alpha;
	}

	function render() {
		frame = requestAnimationFrame(render);
		const parent = canvas.parentElement;
		if (!parent || !width) return;
		const base = parent.getBoundingClientRect();
		const ops: ((c: CanvasRenderingContext2D) => void)[] = [];
		const keys: number[] = [];
		const range = document.createRange();
		for (const el of parent.querySelectorAll(targets)) {
			// インラインSVG（ロゴ）: 各パーツの今の変形のまま、塗り＋太い線で描く
			for (const node of el.querySelectorAll<SVGGraphicsElement>(
				'svg :is(use, path, polygon):not(defs *, mask *, clipPath *)'
			)) {
				const path = shapeOf(node);
				const m = node.getScreenCTM();
				const alpha = opacityOf(node, parent);
				if (!path || !m || alpha <= 0) continue;
				const t = [m.a, m.b, m.c, m.d, m.e - base.left, m.f - base.top];
				keys.push(alpha, ...t);
				ops.push((c) => {
					c.globalAlpha = alpha;
					c.setTransform(t[0] * S, t[1] * S, t[2] * S, t[3] * S, t[4] * S, t[5] * S);
					c.lineWidth = (haloPx * 2) / Math.hypot(t[0], t[1]);
					c.fill(path);
					c.stroke(path);
				});
			}
			// 画像のアイコン: アルファの形を周囲8方向にずらして重ね、太らせる
			for (const im of el.querySelectorAll('img')) {
				const alpha = opacityOf(im, parent);
				const r = im.getBoundingClientRect();
				if (!im.complete || !r.width || alpha <= 0) continue;
				const x = r.left - base.left;
				const y = r.top - base.top;
				keys.push(alpha, x, y, r.width, r.height);
				ops.push((c) => {
					c.globalAlpha = alpha;
					c.setTransform(S, 0, 0, S, 0, 0);
					for (let k = 0; k <= 8; k++) {
						const dx = k < 8 ? Math.cos((k * Math.PI) / 4) * haloPx : 0;
						const dy = k < 8 ? Math.sin((k * Math.PI) / 4) * haloPx : 0;
						c.drawImage(im, x + dx, y + dy, r.width, r.height);
					}
				});
			}
			// 文字: 単語ごとに同じフォントで、塗り＋太い線で描く
			const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
			for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
				const p = n.parentElement;
				if (!p || p.closest('svg')) continue;
				const alpha = opacityOf(p, parent);
				if (alpha <= 0) continue;
				const font = getComputedStyle(p).font;
				for (const word of n.data.matchAll(/\S+/g)) {
					range.setStart(n, word.index ?? 0);
					range.setEnd(n, (word.index ?? 0) + word[0].length);
					const r = range.getBoundingClientRect();
					if (!r.width) continue;
					const x = r.left - base.left;
					const y = r.top - base.top + r.height / 2;
					keys.push(alpha, x, y);
					ops.push((c) => {
						c.globalAlpha = alpha;
						c.setTransform(S, 0, 0, S, 0, 0);
						c.font = font;
						c.textBaseline = 'middle';
						c.lineWidth = haloPx * 2;
						c.fillText(word[0], x, y);
						c.strokeText(word[0], x, y);
					});
				}
			}
		}
		// 箱: シルエットには入れず、最後に角丸長方形で切り抜いて箱用のドットを重ねる
		const boxRects: { alpha: number; x: number; y: number; w: number; h: number; radius: number }[] = [];
		for (const el of boxes ? parent.querySelectorAll(boxes) : []) {
			const alpha = opacityOf(el, parent);
			const r = el.getBoundingClientRect();
			if (!r.width || alpha <= 0) continue;
			const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
			const box = { alpha, x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, radius };
			boxRects.push(box);
			keys.push(alpha, box.x, box.y, box.w, box.h, radius);
		}
		const key = keys.map((v) => Math.round(v * 10)).join(',');
		if (key === lastKey) return;
		lastKey = key;

		const sctx = sil.getContext('2d');
		const bctx = blurred.getContext('2d');
		const ctx = canvas.getContext('2d');
		if (!sctx || !bctx || !ctx) return;
		sctx.setTransform(1, 0, 0, 1, 0, 0);
		sctx.clearRect(0, 0, sil.width, sil.height);
		sctx.fillStyle = sctx.strokeStyle = '#fff';
		sctx.lineJoin = 'round';
		for (const op of ops) op(sctx);
		// ぼかすと薄くなるので2回重ねて芯を濃くする
		bctx.clearRect(0, 0, blurred.width, blurred.height);
		drawBlurred(bctx, sil, blurPx * S, 0, 0, sil.width, sil.height);
		drawBlurred(bctx, sil, blurPx * S, 0, 0, sil.width, sil.height);
		ctx.globalCompositeOperation = 'source-over';
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(blurred, 0, 0, blurred.width / S / width * canvas.width, blurred.height / S / height * canvas.height);
		ctx.globalCompositeOperation = 'source-in';
		ctx.drawImage(dots, 0, 0);
		ctx.globalCompositeOperation = 'source-over';
		const scale = canvas.width / width;
		for (const b of boxRects) {
			ctx.save();
			ctx.setTransform(scale, 0, 0, scale, 0, 0);
			ctx.beginPath();
			ctx.roundRect(b.x, b.y, b.w, b.h, b.radius);
			ctx.clip();
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.globalAlpha = b.alpha;
			ctx.drawImage(boxDots, 0, 0);
			ctx.restore();
		}
	}

	onMount(async () => {
		[dots, boxDots, sil, blurred] = [0, 1, 2, 3].map(() => document.createElement('canvas'));
		try {
			const glCanvas = document.createElement('canvas');
			halftone = { canvas: glCanvas, ...createHalftoneProgram(glCanvas) };
			prepared = await cachedImage(img.currentSrc || img.src);
			if (destroyed) return;
			uploadLevels(halftone.gl, halftone.gl.createTexture()!, prepared.levels);
		} catch (error) {
			// WebGL2 や画像の取得が使えなければドットは出さない（カバー写真はそのまま見える）
			console.warn('CoverHalftone: effect disabled', error);
			return;
		}
		draw();
		resizeObserver = new ResizeObserver(draw);
		if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
		render();
	});

	onDestroy(() => {
		destroyed = true;
		cancelAnimationFrame(frame);
		resizeObserver?.disconnect();
		halftone?.gl.getExtension('WEBGL_lose_context')?.loseContext();
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		pointer-events: none;
		/* 下のカバー写真と同じ暗さにそろえる */
		filter: brightness(0.55);
		animation: fade-in 0.8s ease both;
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}
</style>
