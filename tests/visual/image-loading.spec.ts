import { test, expect, devices, type Page } from '@playwright/test';

// Issue #32: 画像を止めて「読み込み中 → 完了／失敗」を再現し、表示とレイアウトずれを確かめる。
const pixel = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
	'base64'
);
const pages = [
	{ url: '/photo', card: '.photoPost', image: '.photoPost img' },
	{ url: '/blog', card: '[data-visual-id^="blog-card-"]', image: '[data-visual-id^="blog-card-"] > img[src]:not([src^="/blog-thumbnails/"])' },
	{ url: '/works', card: '.gallery a', image: '.gallery img' }
];
const mobile = { ...devices['Pixel 7'] } as Record<string, unknown>;
delete mobile.defaultBrowserType;

/** 画像の応答を release() まで止める。JS・CSSは通す */
async function holdImages(page: Page, outcome: 'load' | 'fail') {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route('**/*', async (route) => {
		const url = new URL(route.request().url());
		const local = url.hostname === '127.0.0.1';
		const held_ =
			url.hostname === 'img.rhoknov.net' || /^\/(photo-thumbnails|blog-thumbnails|Works)\//.test(url.pathname);
		if (!held_) return local ? route.continue() : route.fulfill({ status: 200, body: '' });
		await held;
		if (outcome === 'fail') return route.fulfill({ status: 404, body: '' });
		return local ? route.continue() : route.fulfill({ contentType: 'image/png', body: pixel });
	});
	return release;
}

const boxes = (page: Page, selector: string) =>
	page.locator(selector).evaluateAll((cards) =>
		cards.map((card) => {
			const { x, y, width, height } = card.getBoundingClientRect();
			return [x, y, width, height].map(Math.round);
		})
	);

for (const [device, options] of [['desktop', {}], ['mobile', mobile]] as const) {
	test.describe(device, () => {
		test.use(options);
		for (const { url, card, image } of pages) {
			for (const outcome of ['load', 'fail'] as const) {
				test(`${url} ${outcome}`, async ({ page }) => {
					const release = await holdImages(page, outcome);
					await page.goto(url, { waitUntil: 'commit' });
					await expect(page.locator(image).first()).toBeVisible();
					const count = await page.locator(image).count();
					await expect(page.locator(`${card} [aria-busy="true"]`)).toHaveCount(count);
					await page.waitForTimeout(1000); // ハイドレーション後も出続けること
					await expect(page.locator(`${card} [aria-busy="true"]`)).toHaveCount(count);
					const before = await boxes(page, card);
					release();
					await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
					// 写真一覧の失敗時だけは、専用のエラー表示に差し替わる
					if (outcome === 'load' || url !== '/photo') expect(await boxes(page, card)).toEqual(before);
				});
			}
		}
		for (const outcome of ['load', 'fail'] as const) {
			test(`photo modal ${outcome}`, async ({ page }) => {
				const release = await holdImages(page, outcome);
				await page.goto('/photo/gyokou', { waitUntil: 'commit' });
				const loading = page.locator('.modal:not(.hide) .thumbnailLoading');
				await expect(loading).toBeVisible();
				const { width, height } = (await loading.boundingBox())!;
				expect(width / height).toBeCloseTo(768 / 512, 1);
				expect(width).toBeGreaterThan(300);
				release();
				await expect(loading).toHaveCount(0);
			});
		}
	});
}
