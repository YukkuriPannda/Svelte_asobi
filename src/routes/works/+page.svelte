<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import { imageLoading } from '$lib/image-loading';

	const images = ['/Works/01Procon.png', '/Works/02LimiT.png', '/Works/03DOPAGAKI-Z.png'];
	function getSlug(src: string) {
		const filename = src.split('/').pop() ?? '';
		return filename.replace(/\.[^.]+$/, '').replace(/^\d+/, '');
	}
</script>

<div class="page">
	<Header />
	<div class="gallery">
		{#each images as src}
			<a href={`/blog/${getSlug(src)}`}>
				<!-- 寸法は全画像共通。読み込み前から高さを確保する -->
				<img {src} alt={getSlug(src)} width="720" height="257" aria-busy="true" use:imageLoading />
			</a>
		{/each}
	</div>
</div>

<style lang="scss">
	:global(body) {
		margin: 0;
	}

	.page {
		width: 100vw;
		min-height: 100vh;
		background: var(--color-ink);
		color: var(--color-paper);
	}

	.gallery {
		display: flex;
		flex-direction: column;
		/* 画像は元の幅（720px）より引き伸ばさず、60%の枠の中央に置く */
		align-items: center;
		gap: 2rem;
		width: 60%;
		margin: 0 auto;
		padding: 2rem 0;

		/* 読み込みに失敗した画像が、元の幅で横にはみ出すのを防ぐ */
		a {
			max-width: 100%;
		}

		img {
			max-width: 100%;
			height: auto;
			/* 読み込みに失敗しても枠の高さを保つ */
			aspect-ratio: 720 / 257;
			display: block;
			transition: filter 0.2s ease;

			&:hover {
				filter: brightness(0.7);
			}
		}
	}
	@media (max-width: 600px) {
		.gallery {
			width: auto;
			padding: 2rem;
		}
	}
</style>
