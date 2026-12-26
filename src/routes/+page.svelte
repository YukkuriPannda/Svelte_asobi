<script lang="ts">
	import { onMount, setContext } from 'svelte';
	import { writable } from 'svelte/store';
	import App from '$lib/components/App.svelte';
	import Header from '$lib/components/Header.svelte';
	import CoverHalftone from '$lib/components/CoverHalftone.svelte';
	import { photoPost } from '$lib/PostData';
	import { photoCoverUrl } from '$lib/photo-thumbnails';
	export const pererender = true;

	// draft はサイト全体で未使用のため、写真ギャラリーと同じく全写真を候補にする。
	// カバー用画像は npm run photos:cover で static/photo-cover/ に生成する。
	const covers = photoPost.flatMap((photo) => (photo.img_path ? [photoCoverUrl(photo.id)] : []));
	let cover: string | undefined;
	let coverLoaded = false;
	let coverImg: HTMLImageElement;
	let home: HTMLDivElement;
	const introSkipped = writable(false);
	setContext('home-intro-skipped', introSkipped);
	const logoTarget = '.RhoknovLogo .logo';

	// 画面の下端に来た要素をドットに崩して消すマスク。45° の格子のドットが、上で隙間なく、下へ行くほど小さくなる帯
	const FADE_CELL = 8;
	const FADE_HEIGHT = 180;
	const circles: string[] = [];
	for (let j = 0; j * (FADE_CELL / 2) <= FADE_HEIGHT; j++) {
		const y = j * (FADE_CELL / 2);
		// 半径 cell*0.55 で隙間がなくなる。面積が下へ一様に減るよう平方根を取る
		const r = (FADE_CELL * 0.55 * Math.sqrt(1 - y / FADE_HEIGHT)).toFixed(2);
		const xs = j % 2 ? [FADE_CELL / 2] : [0, FADE_CELL];
		for (const x of xs) circles.push(`<circle cx='${x}' cy='${y}' r='${r}'/>`);
	}
	const fadeDots = `url("data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns='http://www.w3.org/2000/svg' width='${FADE_CELL}' height='${FADE_HEIGHT}'>${circles.join('')}</svg>`
	)}")`;

	onMount(() => {
		// プリレンダーのため、選択はクライアント側で行う（サーバー側だとビルド時の1枚に固定される）。
		cover = covers[Math.floor(Math.random() * covers.length)];

		const skipIntro = (event: MouseEvent) => {
			if ($introSkipped || event.button !== 0 || event.detail === 0) return;

			const logo = home.querySelector(`${logoTarget} svg`);
			const playing = [
				...(logo?.getAnimations({ subtree: true }) ?? []),
				...(coverImg?.getAnimations() ?? [])
			].filter((animation) => animation.pending || animation.playState === 'running');
			if (playing.length === 0) return;

			// スキップに使った一打だけをリンクやボタンに渡さない。
			event.preventDefault();
			event.stopPropagation();
			for (const animation of playing) animation.finish();
			introSkipped.set(true);
		};

		home.addEventListener('click', skipIntro, true);
		return () => home.removeEventListener('click', skipIntro, true);
	});
</script>

<div class="home" bind:this={home} style:--fade-dots={fadeDots} style:--fade-height="{FADE_HEIGHT}px" style:--fade-cell="{FADE_CELL}px">
	{#if cover}
		<img class="cover" class:loaded={coverLoaded} class:skip-fade={$introSkipped} src={cover} alt="" bind:this={coverImg} on:load={() => (coverLoaded = true)} />
		{#if coverLoaded}
			<!-- ロゴとテキストの周りだけ、カバー写真をぼんやりドットにする -->
			<CoverHalftone img={coverImg} targets={`${logoTarget}, .info`} boxes=".Activity .panel" />
		{/if}
	{/if}
	<Header />
	<App />
	<div class="fade-blur" aria-hidden="true"></div>
</div>

<style>
	* {
		margin: 0px;
		padding: 0px;
	}
	:global(body) {
		padding: 0px;
		margin: 0;
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: -1;
		background-size: cover;
	}
	.home {
		position: relative;
		isolation: isolate;
		background: var(--color-ink);
		/* ヘッダーとAppを縦に並べ、Appの height: 100% を残りの高さに収めてスクロールを出さない。 */
		display: flex;
		flex-direction: column;
		width: 100vw;
		height: 100vh;
		height: 100dvh;
		/* 低い画面で中身が収まらない場合も、ホームはスクロールさせず下端で切る。 */
		overflow: hidden;
		color: var(--color-paper);
	}
	/* 下端の 160px に重ね、下へ行くほど強くぼかす（ドットに崩した中身と、その下の写真ごと）。ドットの帯より 20px 低い */
	.fade-blur {
		position: absolute;
		inset: auto 0 0;
		z-index: 1;
		height: calc(var(--fade-height) - 20px);
		pointer-events: none;
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
		-webkit-mask-image: linear-gradient(transparent, #000);
		mask-image: linear-gradient(transparent, #000);
	}
	/* スクロールする中身（App の .Body）と、その周りのドット（CoverHalftone の canvas）を、画面の下端でドットに崩す。
	   下に敷いたカバー写真（.cover）は崩さない */
	.home > :global(canvas),
	.home :global(.Body) {
		-webkit-mask-image: linear-gradient(#000, #000), var(--fade-dots);
		mask-image: linear-gradient(#000, #000), var(--fade-dots);
		-webkit-mask-size: 100% calc(100% - var(--fade-height)), var(--fade-cell) var(--fade-height);
		mask-size: 100% calc(100% - var(--fade-height)), var(--fade-cell) var(--fade-height);
		-webkit-mask-position: top, bottom left;
		mask-position: top, bottom left;
		-webkit-mask-repeat: no-repeat, repeat-x;
		mask-repeat: no-repeat, repeat-x;
	}
	.cover {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center center;
		/* 明るい写真でも白い文字を読めるよう背景だけ暗くする。 */
		filter: brightness(0.55);
		opacity: 0;
		transition: opacity 0.8s ease;
	}
	.cover.loaded {
		opacity: 1;
	}
	/* スキップより後にカバー画像が読み込まれてもフェードを再生しない。 */
	.cover.skip-fade {
		transition: none;
	}
</style>
