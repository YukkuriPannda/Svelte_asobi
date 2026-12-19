<script lang="ts">
	import BlogPanel from './BlogPanel.svelte';
	export let articles;
</script>

<div class="main" data-visual-id="blog-dashboard">
	{#each articles as _, i}
		<BlogPanel
			title={articles[i].title}
			id={articles[i].id}
			date={articles[i].date}
			thumnail_path={articles[i].thumnail_path}
			tags={articles[i].tags}
			likes={1}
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
	}
	@media (max-width: 600px) {
		.main {
			width: auto;
			padding: 20px;
		}
	}
</style>
