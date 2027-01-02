<script lang="ts">
	import { imageLoading } from '$lib/image-loading';
	import { blogThumbnailUrl } from '$lib/photo-thumbnails';
	import type { CurvePoint } from '$lib/verticalCurve';
	import DotBlurBackground from './DotBlurBackground.svelte';
	export var title: string;
	export var id: string;
	export var tags: string[];
	export var date: Date;
	export var likes: number;
	export var thumnail_path: string;
	/** 背景の写真の明るい所（ドットの候補。カードの左上基準の px）が決まったとき */
	export let onDots: (card: HTMLElement, dots: CurvePoint[]) => void = () => {};

	let card: HTMLElement;
</script>

<div class="main" data-visual-id={`blog-card-${id}`} bind:this={card}>
	{#if thumnail_path}
		<DotBlurBackground src={blogThumbnailUrl(id)} onDots={(dots) => onDots(card, dots)} />
	{/if}
	<!-- サムネイルのない記事は待つものがないので、読み込み表示を出さない -->
	<img src={thumnail_path} alt="" aria-busy={thumnail_path ? 'true' : undefined} use:imageLoading />
	<div>
		<h1><a href="/blog/{id}">{title}</a></h1>
		<h2>
			{new Date(date).getFullYear()}/{String(new Date(date).getMonth() + 1).padStart(2, '0')}/{String(new Date(date).getDate()).padStart(2, '0')}
		</h2>
	</div>
</div>

<style>
	.main {
		background-color: var(--color-surface);
		/* 背景の写真（DotBlurBackground）をカードの形で切る。isolation を付けると、一覧の線を文字の下に通せない */
		position: relative;
		overflow: hidden;
		padding: 20px;
		border-radius: 10px;
		display: flex;
		font-family: 'Courier New', Courier, monospace;
		align-items: flex-start;
		margin: 15px 0px;
	}
	.main > img,
	.main > div {
		position: relative;
		z-index: 2;
	}
	.main > img {
		width: 100px;
		aspect-ratio: 1;
		object-fit: cover;
		flex-shrink: 0;
		margin-right: 20px;
		margin-top: 0px;
		margin-bottom: auto;
	}
	.main > div > h1 {
		font-size: 20pt;
		margin-bottom: 20px;
		font-weight: bold;
		/* 1行に収まらないタイトルは…で省略する */
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.main > div > h2 {
		/* 日付はパネルの下端にそろえる */
		margin-top: auto;
	}
	/* 長い日付・タイトルで枠からはみ出さないよう、縮められるようにする */
	.main > div {
		min-width: 0;
		overflow-wrap: anywhere;
		align-self: stretch;
		display: flex;
		flex-direction: column;
	}
	@media (max-width: 600px) {
		.main > img {
			width: 64px;
			margin-right: 12px;
		}
		.main > div > h1 {
			font-size: 16px;
			/* スマホは2行まで表示し、それ以上は…で省略する */
			white-space: normal;
			/* 行高が混在フォントで揺れると3行目の上端が覗くので固定する */
			line-height: 1.4;
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			line-clamp: 2;
		}
	}
</style>
