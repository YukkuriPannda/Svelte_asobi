<script lang="ts">
	import BlogDashboard from '$lib/components/BlogDashboard.svelte';
	import Header from '$lib/components/Header.svelte';
	import { blogPost } from '$lib/PostData';
	export let data;
	console.log(data);
</script>

<div>
	<Header />
	<!-- 日付はISO形式の文字列なので文字列比較で新しい順に並ぶ。日付なしは末尾 -->
	<BlogDashboard articles={[...blogPost].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))} />
</div>

<style lang="scss">
	:global(body) {
		margin: 0;
	}

	div {
		width: 100vw;
		background: var(--color-ink);
		color: var(--color-paper);
		min-height: 100vh;
	}
</style>
