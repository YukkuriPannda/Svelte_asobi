<script lang="ts">
	import { onMount } from 'svelte';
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

	// プリレンダーのため、選択はクライアント側で行う（サーバー側だとビルド時の1枚に固定される）。
	onMount(() => {
		cover = covers[Math.floor(Math.random() * covers.length)];
	});
</script>

<div class="home">
	{#if cover}
		<img class="cover" class:loaded={coverLoaded} src={cover} alt="" bind:this={coverImg} on:load={() => (coverLoaded = true)} />
		{#if coverLoaded}
			<!-- ロゴとテキストの周りだけ、カバー写真をぼんやりドットにする -->
			<CoverHalftone img={coverImg} targets=".RhoknovLogo .logo, .info" boxes=".Activity .panel" />
		{/if}
	{/if}
	<Header />
	<App />
</div>

<style>
	* {
		margin: 0px;
		padding: 0px;
	}
	:global(body) {
		padding: 0px;
		margin: 0;
		font-family: 'Courier New', Courier, monospace;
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
</style>
