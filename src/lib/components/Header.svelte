<script>
</script>

<div class="Header" data-visual-id="header">
	<div class="Buttons">
		<div class="HomeButton Button">
			<a href="/">
				<svg class="Logo" viewBox="0 0 1143 1172" overflow="visible" role="img" aria-label="Rhoknov">
					<!-- static/RhoknovLogoAnimated.svg と同じ構造。クはロ・ノと重なる所をマスクで切り抜き、マスクも文字と一緒に動く。ホームのロゴとIDが重ならないよう header- を付ける -->
					<defs>
						<path id="header-ro" d="M642.136,378.352L482.584,102H163.48l-81.503,141.166h0L3.927,378.352l159.553,276.352h319.104l81.503-141.166h0l78.05-135.186ZM52.713,378.352l65.725-113.84c23.033-37.771,62.58-95.052,78.675-104.56,16.521-9.76,83.605-15.053,126.07-15.703h135.007l135.16,234.103-65.726,113.841c-23.033,37.772-62.58,95.053-78.674,104.558-16.521,9.763-83.605,15.054-126.072,15.705h-135.006L52.713,378.352Z" />
						<path id="header-no" d="M638.326,886.211l-153.454-265.79-36.591,21.125,141.259,244.665-65.714,113.82c-23.033,37.772-62.593,95.071-78.687,104.578-16.521,9.76-83.605,15.054-126.073,15.705h-147.203v42.249h306.907l81.504-141.166h0s78.051-135.186,78.051-135.186Z" />
						<mask id="header-cut-ro" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="3143" height="3172">
							<rect x="-1000" y="-1000" width="3143" height="3172" fill="#fff" />
							<g transform="translate(-3.55 2.05)"><use class="Ro" href="#header-ro" fill="#000" stroke="#000" stroke-width="60.4" /></g>
						</mask>
						<mask id="header-cut-no" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="3143" height="3172">
							<rect x="-1000" y="-1000" width="3143" height="3172" fill="#fff" />
							<use class="No" href="#header-no" fill="#000" stroke="#000" stroke-width="60.4" />
						</mask>
					</defs>
					<use class="Ro" href="#header-ro" />
					<g mask="url(#header-cut-ro)"><g class="Ku1"><path d="M1076.038,382.652l-159.554-276.352h-319.102l-41.036,71.075,26.114,45.23c19.73-28.414,39.108-52.771,48.557-58.353,16.521-9.76,83.603-15.053,126.07-15.703h135.008l135.158,234.103-65.714,113.821c-23.03,37.772-62.589,95.071-78.686,104.578-16.521,9.76-83.605,15.054-126.073,15.705h-147.203v42.249h306.907l81.504-141.166h0s78.051-135.186,78.051-135.186Z" /> <polygon points="556.346 177.375 580.74 219.62 521.499 322.229 497.106 279.98" /> <polygon points="480.516 393.214 521.499 322.229 497.106 279.98 443.925 372.09 480.516 393.214" /></g></g>
					<use class="No" href="#header-no" />
					<g mask="url(#header-cut-no)"><g class="Ku2"><path d="M1073.846,885.342l-159.554-276.352h-319.102l-41.036,71.075,26.114,45.23c19.73-28.414,39.108-52.771,48.557-58.353,16.521-9.76,83.603-15.053,126.07-15.703h135.008l135.158,234.103-65.714,113.821c-23.03,37.772-62.589,95.071-78.686,104.578-16.521,9.76-83.605,15.054-126.073,15.705h-147.203v42.249h306.907l81.504-141.166h0s78.051-135.186,78.051-135.186Z" /> <polygon points="554.154 680.065 578.548 722.31 519.307 824.919 494.914 782.669" /> <polygon points="478.324 895.904 519.307 824.919 494.914 782.669 441.733 874.78 478.324 895.904" /></g></g>
				</svg>
			</a>
		</div>
		<div class="BasicButtons">
			<div class="BlogButton Button">
				<a href="/blog">
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path class="Pen" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
					blog
				</a>
			</div>
			<div class="WorksButton Button">
				<a href="/works">
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path class="BracketR" d="m16 18 6-6-6-6" /><path class="BracketL" d="m8 6-6 6 6 6" /></svg>
					works
				</a>
			</div>

			<div class="PhotoButton Button">
				<a href="/photo">
					<svg class="Icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" /><circle class="Lens" cx="12" cy="13" r="3" /></svg>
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

	/* ホバー・フォーカスで1回だけ動く。イージングはホームのロゴアニメーションと同じ */
	.Icon path,
	.Icon circle {
		transform-box: fill-box;
		animation: 0.4s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.Logo {
		display: block;
		width: 100%;
		height: 100%;
		fill: currentColor;
	}
	/* ロゴはホバー中、4文字が六角形の斜めの軸に沿って外へ少し離れる。離すと戻る */
	.Logo :is(.Ro, .No, .Ku1, .Ku2) {
		transition: transform 0.267s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.HomeButton a:is(:hover, :focus-visible) .Ro {
		transform: translate(-75px, -130px);
	}
	.HomeButton a:is(:hover, :focus-visible) .Ku1 {
		transform: translate(75px, -130px);
		transition-delay: 0.027s;
	}
	.HomeButton a:is(:hover, :focus-visible) .No {
		transform: translate(-75px, 130px);
		transition-delay: 0.053s;
	}
	.HomeButton a:is(:hover, :focus-visible) .Ku2 {
		transform: translate(75px, 130px);
		transition-delay: 0.08s;
	}
	.Pen {
		transform-origin: 0% 100%;
	}
	a:is(:hover, :focus-visible) .Pen {
		animation-name: pen-write;
	}
	a:is(:hover, :focus-visible) .BracketL {
		animation-name: bracket-left;
	}
	a:is(:hover, :focus-visible) .BracketR {
		animation-name: bracket-right;
	}
	.Lens {
		transform-origin: center;
	}
	a:is(:hover, :focus-visible) .Lens {
		animation-name: shutter;
	}
	@keyframes pen-write {
		25% { transform: rotate(-14deg); }
		50% { transform: rotate(6deg); }
		75% { transform: rotate(-6deg); }
	}
	@keyframes bracket-left {
		50% { transform: translateX(-3px); }
	}
	@keyframes bracket-right {
		50% { transform: translateX(3px); }
	}
	@keyframes shutter {
		40% { transform: scale(0.3); }
	}
	/* ホバー時の指定のほうが詳細度が高いので、!important で必ず止める */
	@media (prefers-reduced-motion: reduce) {
		.Icon path,
		.Icon circle {
			animation: none !important;
		}
		.Logo :is(.Ro, .No, .Ku1, .Ku2) {
			transition: none;
			transform: none !important;
		}
	}
</style>
