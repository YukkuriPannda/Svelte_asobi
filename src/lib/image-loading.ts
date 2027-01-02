/**
 * <img aria-busy="true" use:imageLoading> の読み込み表示（app.html の [aria-busy='true']）を、完了か失敗で消す。
 * aria-busy はプリレンダーしたHTMLにも書き、JSの読み込み前から表示する。
 */
export function imageLoading(image: HTMLImageElement) {
	const done = () => image.removeAttribute('aria-busy');
	// ハイドレーション前に終わっていると、load / error は届かない
	if (image.complete) done();
	image.addEventListener('load', done);
	image.addEventListener('error', done);
	return {
		destroy() {
			image.removeEventListener('load', done);
			image.removeEventListener('error', done);
		}
	};
}
