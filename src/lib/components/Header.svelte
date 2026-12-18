<script>
</script>

<div class="Header" data-visual-id="header">
	<div class="Buttons">
		<div class="HomeButton Button">
			<a href="/">
				<img src="/RhoknovLogo.svg" />
			</a>
		</div>
		<div class="BasicButtons">
			<div class="BlogButton Button">
				<a href="/blog">
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
					blog
				</a>
			</div>
			<div class="WorksButton Button">
				<a href="/works">
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" /></svg>
					works
				</a>
			</div>

			<div class="PhotoButton Button">
				<a href="/photo">
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" /><circle cx="12" cy="13" r="3" /></svg>
					photo
				</a>
			</div>
		</div>
	</div>
</div>

<style>
	.Buttons {
		display: flex;
		align-items: center;
		vertical-align: middle;
		height: fit-content;
		color: var(--color-paper);
	}
	.Header {
		background-color: var(--color-ink);
		z-index: 100;
	}
	.Header .BasicButtons {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.Button {
		height: 30px;
		margin: 20px 15px;
		text-align: center;
		padding: 1px;
	}
	.Button a {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 100%;
	}
	.BasicButtons a:hover,
	.BasicButtons a:focus-visible {
		color: var(--color-key);
	}
	.Button a:focus-visible {
		outline: 2px solid var(--color-key);
		outline-offset: 2px;
	}
	.BasicButtons a {
		gap: 6px;
	}
	/* 線の色を currentColor にしてホバー時の文字色に追従させる */
	.Icon {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.HomeButton {
		margin: 30px 20px;
		width: 30px;
		height: 30px;
	}
</style>
