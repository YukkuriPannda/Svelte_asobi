export type CurvePoint = { x: number; y: number };

/** 曲がりの左右の位置（幅に対する比率）。上から順に交互に通る。真ん中（0.5）から右に収める */
const SWING = [0.92, 0.55];
/** 1つの曲がりの高さの上限（px） */
const SEGMENT_PX = 960;
/** 曲線上の点の間隔（px） */
const POINT_GAP_PX = 6;

/**
 * 上端から下端まで左右に蛇行する縦のベジェ曲線の上の点（上から順）。
 * offsets は曲がりごとの左右のずれ（幅に対する比率、繰り返し使う）、handle は制御点までの長さ（曲がりの高さに対する比率）
 */
export function verticalCurve(width: number, height: number, offsets = [0], handle = 0.5) {
	const bendX = (i: number) => (SWING[i % SWING.length] + offsets[i % offsets.length]) * width;
	const count = Math.max(Math.ceil(height / SEGMENT_PX), 1);
	const h = height / count;
	const points: CurvePoint[] = [];
	for (let i = 0; i < count; i++) {
		const x0 = bendX(i);
		const x1 = bendX(i + 1);
		const y0 = i * h;
		// 制御点は真上・真下に置くので、つなぎ目で折れない
		const steps = Math.ceil(h / POINT_GAP_PX);
		for (let k = 0; k <= steps; k++) {
			const t = k / steps;
			const s = 1 - t;
			const near = s * s * (s + 3 * t);
			points.push({
				x: x0 * near + x1 * (1 - near),
				y: y0 + h * (3 * s * t * (s * handle + t * (1 - handle)) + t * t * t)
			});
		}
	}
	return points;
}

/** 2本の曲線の交点（a の座標）。どちらも上から順の点で、b は下へ shift ずらして比べる */
export function curveCrossings(a: CurvePoint[], b: CurvePoint[], shift: number) {
	const crossings: CurvePoint[] = [];
	let k = 0;
	let last: (CurvePoint & { gap: number }) | undefined;
	for (const { x, y } of a) {
		while (k < b.length - 2 && b[k + 1].y + shift < y) k++;
		const from = b[k];
		const to = b[k + 1];
		// b が届かない高さと、つなぎ目で重なる同じ高さの点は比べない
		if (y < from.y + shift || y > to.y + shift || to.y === from.y) continue;
		const gap = x - from.x - ((to.x - from.x) * (y - shift - from.y)) / (to.y - from.y);
		if (last && last.gap * gap < 0) {
			const t = last.gap / (last.gap - gap);
			crossings.push({ x: last.x + (x - last.x) * t, y: last.y + (y - last.y) * t });
		}
		// ちょうど 0 の点は飛ばし、次の点との間で1回だけ数える
		if (gap !== 0) last = { x, y, gap };
	}
	return crossings;
}
