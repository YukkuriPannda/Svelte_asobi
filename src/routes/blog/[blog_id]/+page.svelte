<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	// OSがライトモードだと黒文字になり地の黒に埋もれるので、常にダーク配色の版を使う
	import 'github-markdown-css/github-markdown-dark.css';
	import '$lib/blog.scss';
	import { blogPost } from '$lib/PostData';
	import { onMount, tick } from 'svelte';
	export let data;
	var source = '';
	var date = '';
	var title = '';
	var description: string | undefined = '';
	var thumnail_path: string | undefined = '';
	let toc: { text: string; id: string }[] = [];
	let headings: HTMLElement[] = [];
	let tocNav: HTMLElement;
	let tocLinks: HTMLAnchorElement[] = [];
	let active = 0;
	let markerY = 0;

	function slugify(s: string) {
		return s
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-');
	}

	var post = blogPost.find((post) => post.id == data.blogid);
	if (post) {
		source = post.content as string;
		date = new Date(post.date as string).toDateString();
		title = post.title;
		description = post.description == undefined ? post.description : post.description;
		thumnail_path = post.thumbnail_path == undefined ? post.thumbnail_path : post.thumbnail_path;
	} else {
		source = '# 404';
	}
	console.log(data);

	onMount(() => {
		headings = (Array.from(
			document.querySelectorAll('#artic h1, #artic h2, #artic h3, #artic h4, #artic h5, #artic h6')
		) as HTMLElement[])
			// 表示されない見出しは、飛べず位置も測れないので除く
			.filter((h) => h.getClientRects().length);
		const items: { text: string; id: string }[] = headings.map((h) => {
			const text = h.innerText.trim();
			const id = h.id && h.id.length ? h.id : slugify(text);
			if (!h.id) h.id = id;
			return { text, id };
		});
		toc = items;
		tick().then(updateActive);
	});

	// 読んでいる見出しを求め、目次の点と線のふくらみをその項目の1行目に合わせる
	function updateActive() {
		if (!tocLinks.length) return;
		let current = headings.filter((h) => h.getBoundingClientRect().top <= 40).length - 1;
		if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
			// 末尾の短い節は画面の上まで来ないので、目次で選んだ見出しか最後の見出しにする
			const target = headings.findIndex((h) => h.matches(':target'));
			current = target > current ? target : headings.length - 1;
		}
		active = Math.max(current, 0);
		const y = tocLinks[active].offsetTop + 11;
		if (y === markerY) return;
		markerY = y;
		tocNav.scrollTo({ top: y - tocNav.clientHeight / 2 });
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="viewport" content="width=device-width,initial-scale=1" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={thumnail_path} />
	<meta property="og:url" content="https://rhoknov.net/blog/${data.blogid}" />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="rhoknov.net" />
</svelte:head>

<svelte:window
	on:scroll={updateActive}
	on:resize={updateActive}
	on:hashchange={updateActive}
/>

<div class="body">
	<Header />
	<div class="markdown-body">
		<h1>{title}</h1>
		<code>{date}</code>
		<nav class="toc" aria-label="目次" bind:this={tocNav}>
			{#if toc.length}
				<h2>目次</h2>
				<div class="toc-list">
					<svg class="toc-line" aria-hidden="true">
						<g style:transform="translateY({markerY}px)">
							<path d="M8 -3000V-20C8 -11 19 -10 19 0S8 11 8 20V3000" />
							<circle cx="8" r="5" />
						</g>
					</svg>
					<ul>
						{#each toc as item, i}
							<li class="toc-item">
								<a
									href={'#' + item.id}
									aria-current={i === active ? 'location' : undefined}
									bind:this={tocLinks[i]}>{item.text}</a
								>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</nav>
		<article id="artic">{@html source}</article>
		{#if post?.has_amazon_link}
			<p class="affiliate-note">Amazonのアソシエイトとして、当サイトは適格販売により収入を得ています。</p>
		{/if}
	</div>
</div>
