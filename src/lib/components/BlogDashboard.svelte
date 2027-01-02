<script lang="ts">
	import type { CurvePoint } from '$lib/verticalCurve';
	import BlogLines from './BlogLines.svelte';
	import BlogPanel from './BlogPanel.svelte';
	export let articles;

	let width = 0;
	let height = 0;
	let dotsByCard = new Map<HTMLElement, CurvePoint[]>();

	function setDots(card: HTMLElement, dots: CurvePoint[]) {
		dotsByCard = new Map(dotsByCard).set(card, dots);
	}
</script>

<div class="main" data-visual-id="blog-dashboard" bind:clientWidth={width} bind:clientHeight={height}>
	<BlogLines {width} {height} cards={[...dotsByCard].map(([card, dots]) => ({ card, dots }))} />
	{#each articles as _, i}
		<BlogPanel
			title={articles[i].title}
			id={articles[i].id}
			date={articles[i].date}
			thumnail_path={articles[i].thumnail_path}
			tags={articles[i].tags}
			likes={1}
			onDots={setDots}
		/>
	{/each}
</div>

<style>
	.main {
		margin: 0px auto;
		/* 左右の余白はなくし、カードの左端をヘッダーのタブにそろえる */
		padding: 20px 0;
		width: 60%;
		min-height: 100vh;
		/* 線とカードの重なり順をこの中で決める（カードの地・ドット → 線 → 文字と画像） */
		position: relative;
		isolation: isolate;
	}
	@media (max-width: 600px) {
		.main {
			width: auto;
			padding: 20px;
		}
	}
</style>
