<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { clickToCopy } from './clickToCopy';
	import { onMount } from 'svelte';
	// インラインで埋め込み、ビジュアルテストの animations: 'disabled' で完成形に止まるようにする
	import logo from '../../../static/RhoknovLogoAnimated.svg?raw';
	const copy_email = () => {
		navigator.clipboard.writeText('Rhoknov@gmail.com');
		alert('copied Rhoknov@gmail.com!!');
	};

	// 最初はロゴだけを大きく出し、下方向のスクロール操作でロゴを縮めて情報を出す（画面はスクロールさせない）
	let revealed = false;
	let logoArea: HTMLDivElement;
	let top = 0;
	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			revealed = true;
			return;
		}
		top = logoArea.getBoundingClientRect().top + scrollY;
		const html = document.documentElement;
		html.style.overflow = 'hidden';
		let touchY = 0;
		let timer: ReturnType<typeof setTimeout>;
		const reveal = (e: Event) => {
			e.preventDefault();
			if (revealed) return;
			revealed = true;
			// 同じスワイプ・ホイールの続きで画面が動かないよう、切り替えが終わるまでスクロールを止めておく
			timer = setTimeout(off, 900);
		};
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			if (e.deltaY > 0) reveal(e);
		};
		const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
		const onTouchMove = (e: TouchEvent) => {
			e.preventDefault();
			if (touchY - e.touches[0].clientY > 10) reveal(e);
		};
		const onKey = (e: KeyboardEvent) => {
			if (['ArrowDown', 'PageDown', 'End', ' '].includes(e.key)) reveal(e);
		};
		const opts = { passive: false };
		addEventListener('wheel', onWheel, opts);
		addEventListener('touchstart', onTouchStart, opts);
		addEventListener('touchmove', onTouchMove, opts);
		addEventListener('keydown', onKey);
		function off() {
			clearTimeout(timer);
			html.style.overflow = '';
			removeEventListener('wheel', onWheel);
			removeEventListener('touchstart', onTouchStart);
			removeEventListener('touchmove', onTouchMove);
			removeEventListener('keydown', onKey);
		}
		return off;
	});
</script>

<div class="Body" class:revealed style:--top="{top}px">
	<div class="RhoknovLogo" bind:this={logoArea}>
		<div class="logo">{@html logo}</div>
		<p class="info">I was the leader of the 2024 Oyama College of Technology Programming Contest project.</p>
		<div class="icons info">
			<div class="instagram">
				<a href="https://www.instagram.com/funahaya1991/">
					<img src="/Instagram_Glyph_Gradient.svg" />
				</a>
			</div>
			<div class="twitter">
				<a href="https://twitter.com/Rhoknov">
					<img src="/logo.svg" />
				</a>
			</div>
			<div class="github">
				<a href="https://github.com/YukkuriPannda">
					<img src="/github.svg" />
				</a>
			</div>
			<div class="email">
				<button on:click={copy_email}>
					<img src="/email.svg" />
				</button>
			</div>
			
		</div>
	</div>
	<div class="Awards info">
		<div class="YCC">
			<img src="/Trophy.svg"/>
			<p>Unity YCC Bronze Award</p>
		</div>
		<div class="KLOUD">
			<img src="/Trophy.svg"/>
			<p>KLOUD Hackathon#3 Excellence Award</p>
		</div>
	</div>
	
	
</div>

<style lang="scss">
	div.Body {
		height: 100%;
		width: auto;
		position: relative;
		z-index: 0;
	}
	.RhoknovLogo {
		vertical-align: middle;
		align-items: center;
		margin: auto;
		width: 100%;
		height:fit-content;
	}
	.RhoknovLogo .logo{
		position: relative;
		display:block;
		align-items: center;
		margin: 50px auto;
		width:150px;
		height:150px;
		transition: width 0.6s cubic-bezier(0.7, 0, 0.2, 1), height 0.6s cubic-bezier(0.7, 0, 0.2, 1), margin-top 0.6s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.RhoknovLogo .logo :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}
	/* 表示前：ロゴをヘッダーより下の残り領域の中央に大きく置き、情報は隠す */
	.Body:not(.revealed) .logo {
		--size: min(60vmin, 400px);
		width: var(--size);
		height: var(--size);
		margin-top: calc((100dvh - var(--top) - var(--size)) / 2);
	}
	.info {
		transition: opacity 0.5s 0.3s, visibility 0s 0.3s;
	}
	.Body:not(.revealed) .info {
		opacity: 0;
		visibility: hidden;
	}
	@media (prefers-reduced-motion: reduce) {
		.RhoknovLogo .logo,
		.info {
			transition: none;
		}
	}
	.RhoknovLogo p{
		position: relative;
		text-align: center;
		box-sizing: border-box;
		width: 100%;
		padding: 0 20px;
		margin: auto;
		font-family: Arial, Helvetica, sans-serif;

	}
	
	.icons {
		display: flex;
		margin:30px auto;
		height: 50px;
		padding: 10px;
		width: fit-content;
	}
	.icons div {
		height: 30px;
		width: 30px;
		margin: 0px 30px;
	}
	.icons div img {
		height: 30px;
	}
	.YCC,.KLOUD{
		display: flex;
		height: 20px;
		justify-content: center;
		margin: 30px;
	}
	.YCC *,.KLOUD *{
		margin: 0 20px;
	}
	.YCC img,.KLOUD img{
		filter: invert(55%) sepia(86%) saturate(310%) hue-rotate(358deg) brightness(93%) contrast(88%);
	}
	.KLOUD img{
		filter: invert(84%) sepia(0%) saturate(3046%) hue-rotate(49deg) brightness(97%) contrast(85%);
	}
</style>
