<script lang="ts">
	// 画像を彩度を落としてぼかし、親要素の背景に敷く。
	// あわせて、画像を白黒の2値にしたときの明るい所をドットの候補として onDots に渡す（描くのは BlogLines）。
	// 親には position: relative と overflow: hidden が要る
	import { onMount } from 'svelte';
	import type { CurvePoint } from '$lib/verticalCurve';

	/** 画像のURL（画素を読むため同一オリジンの縮小画像） */
	export let src: string;
	/** ドットの候補（親の左上基準の px）。大きさが変わるたびに呼ぶ */
	export let onDots: (dots: CurvePoint[]) => void;

	/** ドットの間隔（CSS px） */
	const CELL_PX = 8;

	let image: HTMLImageElement;

	/** 大津の方法: 暗い側と明るい側の差が最もはっきりする境目（この値以下が暗い側） */
	function otsuThreshold(values: Uint8Array) {
		const histogram = new Array<number>(256).fill(0);
		let sum = 0;
		for (const value of values) {
			histogram[value]++;
			sum += value;
		}
		let threshold = 127;
		let best = 0;
		let darkCount = 0;
		let darkSum = 0;
		for (let value = 0; value < 255; value++) {
			darkCount += histogram[value];
			darkSum += histogram[value] * value;
			if (!darkCount || darkCount === values.length) continue;
			const gap = darkSum / darkCount - (sum - darkSum) / (values.length - darkCount);
			const score = darkCount * (values.length - darkCount) * gap * gap;
			if (score > best) [best, threshold] = [score, value];
		}
		return threshold;
	}

	function findDots() {
		const { clientWidth: width, clientHeight: height, offsetLeft, offsetTop } = image;
		if (!width || !height || !image.naturalWidth) return;

		// 格子の半分の大きさを1画素にして、object-fit: cover と同じ切り抜きで明るさを読む
		const sample = document.createElement('canvas');
		sample.width = Math.ceil((width * 2) / CELL_PX);
		sample.height = Math.ceil((height * 2) / CELL_PX);
		const sctx = sample.getContext('2d', { willReadFrequently: true })!;
		const fit = Math.max(
			sample.width / image.naturalWidth,
			sample.height / image.naturalHeight
		);
		const w = image.naturalWidth * fit;
		const h = image.naturalHeight * fit;
		sctx.imageSmoothingQuality = 'high';
		sctx.drawImage(image, (sample.width - w) / 2, (sample.height - h) / 2, w, h);
		const { data } = sctx.getImageData(0, 0, sample.width, sample.height);
		const luma = new Uint8Array(data.length / 4).map((_, n) =>
			Math.round(0.2126 * data[n * 4] + 0.7152 * data[n * 4 + 1] + 0.0722 * data[n * 4 + 2])
		);
		const threshold = otsuThreshold(luma);

		const dots: CurvePoint[] = [];
		// 45°傾けた格子: 半段ごとに、横へ半分ずらす
		const step = CELL_PX * Math.SQRT2;
		for (let row = 0; (row * step) / 2 < height; row++) {
			const y = (row * step) / 2;
			for (let x = row % 2 ? step / 2 : 0; x < width; x += step) {
				const n =
					Math.floor((y * 2) / CELL_PX) * sample.width + Math.floor((x * 2) / CELL_PX);
				if (luma[n] <= threshold) continue;
				dots.push({ x: x + offsetLeft, y: y + offsetTop });
			}
		}
		onDots(dots);
	}

	onMount(() => {
		// 読み込めなければ、親の背景色のまま見せる
		const observer = new ResizeObserver(findDots);
		observer.observe(image);
		return () => observer.disconnect();
	});
</script>

<img bind:this={image} {src} alt="" on:load={findDots} />

<style>
	img {
		position: absolute;
		/* ぼかすと端が薄くなるので、その分だけ外へ広げて親で切る */
		inset: -16px;
		z-index: 0;
		width: calc(100% + 32px);
		height: calc(100% + 32px);
		pointer-events: none;
		object-fit: cover;
		/* 暗くするのは、上に重ねる文字とドットを読めるようにするため */
		filter: saturate(0.25) blur(8px) brightness(0.3);
	}
</style>
