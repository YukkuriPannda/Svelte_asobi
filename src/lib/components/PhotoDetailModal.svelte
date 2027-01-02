<script lang="ts">
	import { photoPost, type PhotoPost } from '$lib/PostData';
	import { onMount, onDestroy, beforeUpdate } from 'svelte';
	import HalftonePhoto from './HalftonePhoto.svelte';
	import { photoThumbnailUrl } from '$lib/photo-thumbnails';

	let wheelY = 0;
	export let id; // Replace with the actual ID you want to use
	let post: PhotoPost | undefined;
	beforeUpdate(() => {
		if (id) {
			post = photoPost.find((post) => post.id == id);
			if (post) {
				console.log('Post found');
				const date = new Date(post.date as string).toDateString();
			} else {
				console.log(`Post not found id:${id}`);
			}
		}
	});

	let photoImage: HTMLDivElement | undefined;

	// サムネイルが届くまで、写真と同じ形の読み込み表示を出す（失敗しても消す）
	let thumbnailPending = false;
	onMount(() => {
		if (!id) return;
		const image = new Image();
		image.onload = image.onerror = () => (thumbnailPending = false);
		image.src = photoThumbnailUrl(id);
		thumbnailPending = !image.complete;
	});

	let currentState = 0;
	const state1_wheelY = 300;
	const state2_wheelY = 600;
	const state3_wheelY = 900;
	const WHEEL_MAX = state2_wheelY + 500;

	function handleWheel(event: WheelEvent) {
		if (wheelY + event.deltaY > 0 && (wheelY < WHEEL_MAX || event.deltaY < 0)) {
			wheelY += event.deltaY;
		}

		if (wheelY > state3_wheelY) {
			currentState = 3;
		} else if (wheelY > state2_wheelY) {
			currentState = 2;
		} else if (wheelY > state1_wheelY) {
			currentState = 1;
		} else {
			currentState = 0;
		}
		console.log('currentState:', currentState);
	}

	post?.equipments?.forEach((equipment) => {
		console.log('Equipment:', equipment);
	});
</script>

{#if post}
	<div class="modalwindow">
		<div class="modalcontent" on:wheel={handleWheel}>
			<div class="photo state{currentState}">
				{#if thumbnailPending && post.width && post.height}
					<span
						class="thumbnailLoading"
						aria-busy="true"
						style:aspect-ratio="{post.width} / {post.height}"
						style:width="min(100%, {(100 * post.width) / post.height}vh)"
					></span>
				{/if}
				<!-- 一覧用サムネイルを背景に敷き、元データが読み込まれたら上に重ねて表示する -->
				<div
					class="photoImage"
					bind:this={photoImage}
					style:background-image="url('{photoThumbnailUrl(post.id)}')"
				>
					<img src={post.img_path} alt="Photo" width={post.width} height={post.height} />
				</div>
				<!-- 開いた直後に一度だけドット化の入場演出を再生する（縮小版から描く） -->
				<HalftonePhoto src={photoThumbnailUrl(post.id)} photo={photoImage} entrance />
			</div>

			<div class="detail state{currentState}">
				<div class="title state{currentState}">
					<h1>"{post.title}"</h1>
				</div>
				<div class="explanation state{currentState}">
					<code>{post.date}</code>
					<div class="explanationText">{@html post.explanation}</div>
					<div class="equipments state{currentState}">
						{#if post.equipments}
							{#each post.equipments as equipment}
								<div class="equipment">
									<img src="/cameras/{equipment.replace(' ', '')}.png" alt="Equipment" />
									<p>{equipment}</p>
								</div>
							{/each}
						{/if}
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

<style lang="scss">
	:global(body.modal-open) {
		overflow: hidden;
	}

	.modalwindow {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		background-color: transparent;
		padding: 0px;
		z-index: 1000;
		height: 100vh;

		.modalcontent {
			height: 100vh;
			display: flex;
			align-items: center;

			.detail {
				width: 0vw;
				padding: 0px;
				margin: 0px 50px;
				color: transparent;
				height: 100%;
				position: relative;
				transition:
					width 0.5s ease-in-out,
					padding 0.5s ease-in-out,
					margin 0.5s ease-in-out,
					color 0.5s ease-in-out;

				&.state1,
				&.state2,
				&.state3 {
					width: 30vw;
				}

				&.state2,
				&.state3 {
					color: white;
					padding: 10px;
				}
				.title {
					position: absolute;
					bottom: 50%;
					transform: translateY(50%);
					font-family: serif;
					width: 100%;
					color: transparent;
					transition:
						color 0.5s ease-in-out,
						transform 0.5s ease-in-out;
					h1 {
						width: 100%;
						font-size: 20pt;
						margin: 0px auto;
						text-align: justify;
						text-align-last: justify;
					}

					&.state1,
					&.state2,
					&.state3 {
						color: white;
					}
					&.state2,
					&.state3 {
						transform: translateY(-200%);
					}
					&.state3 {
						transform: translateY(-800%);
					}
				}
				.explanation {
					display: block;
					width: 100%;
					height: 0px;
					line-height: 30pt;
					font-size: 10pt;
					position: absolute;
					top: 50%;

					color: transparent;
					transition:
						height 0.5s ease-in-out,
						color 0.5s ease-in-out,
						transform 0.5s ease-in-out;
					.explanationText {
						margin: 0px;
					}
					&.state2,
					&.state3 {
						height: 80%;
						color: white;
					}
					&.state3 {
						transform: translateY(-25%);
					}
					.equipments {
						display: flex;
						height: 0px;
						overflow-x: auto; /* Allow horizontal scrolling */
						/* Hide scrollbar for Chrome, Safari and Opera */
						&::-webkit-scrollbar {
							display: none;
						}
						/* Hide scrollbar for IE, Edge and Firefox */
						-ms-overflow-style: none; /* IE and Edge */
						scrollbar-width: none; /* Firefox */
						color: transparent;
						transition:
							height 0.5s ease-in-out,
							width 0.5s ease-in-out;
						.equipment {
							height: auto; /* Ensure images maintain their aspect ratio */
							text-align: center;
							img {
								height: 256px;
								filter: invert(88%) sepia(61%) saturate(0%) hue-rotate(229deg) brightness(107%)
									contrast(101%);
							}
						}
						&.state3 {
							height: 100%;
							width: auto;
							color: white;
						}
					}
				}
			}
			.photo {
				position: relative;
				width: 100%;
				height: 100%;
				transition: width 0.5s ease-in-out;
				.thumbnailLoading {
					position: absolute;
					inset: 0;
					margin: auto;
				}
				.photoImage {
					width: 100%;
					height: 100%;
					/* 元データの object-fit: contain と同じ位置にサムネイルを表示する */
					background: center / contain no-repeat;
				}
				&.state1,
				&.state2,
				&.state3 {
					width: 60%;
				}
				img {
					height: 100%;
					width: 100%; /* Ensure image fills its container */
					object-fit: contain; /* Maintain aspect ratio */
				}
			}
		}
		div::backdrop {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100vh;
			background-color: rgba(0, 0, 0, 0.9);
			z-index: 999;
		}
	}
</style>
