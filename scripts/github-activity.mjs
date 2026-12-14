// ホームの活動量パネル用: 直近2年の公開コミット（マージを除く）を Search API で取り、JST の曜日×時間に集計して書き出す。
// Search API はデフォルトブランチのコミットだけを返す。ブラウザから呼ぶと 403 になるためビルド時に集計する。
// 取得に失敗したら既存のファイルを残してビルドを続ける。GITHUB_TOKEN があれば使う（なくても動く）。
import fs from 'node:fs';

const USER = 'YukkuriPannda';
const OUT = 'src/lib/generated/activity.json';
const YEARS = 2;
const JST_MS = 9 * 3600e3;

const since = new Date();
since.setUTCFullYear(since.getUTCFullYear() - YEARS);
const q = encodeURIComponent(`author:${USER} merge:false author-date:>=${since.toISOString().slice(0, 10)}`);
const headers = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};

/** 日時を JST の [曜日（月=0）, 時, 日付 YYYY-MM-DD] にする */
const jstSlot = (date) => {
	const t = new Date(new Date(date).getTime() + JST_MS);
	return [(t.getUTCDay() + 6) % 7, t.getUTCHours(), t.toISOString().slice(0, 10)];
};

async function main() {
	const counts = Array.from({ length: 7 }, () => Array(24).fill(0));
	// 枠ごとの最後にコミットした日（JST）。ホバー表示に使う
	const lastDates = Array.from({ length: 7 }, () => Array(24).fill(null));
	// shortcut: Search API は1000件までしか返さない。2年で1000件を超えたら期間を分けて取る。
	for (let page = 1; page <= 10; page++) {
		const res = await fetch(
			`https://api.github.com/search/commits?q=${q}&sort=author-date&order=desc&per_page=100&page=${page}`,
			{ headers }
		);
		if (!res.ok) throw new Error(`GitHub ${res.status}: ${await res.text()}`);
		const { items } = await res.json();
		for (const c of items) {
			const [d, h, day] = jstSlot(c.commit.author.date);
			counts[d][h]++;
			lastDates[d][h] ??= day; // 新しい順なので最初が最新
		}
		if (items.length < 100) break;
	}
	const data = { since: since.toISOString().slice(0, 10), counts, lastDates };
	fs.writeFileSync(OUT, JSON.stringify(data) + '\n');
	console.log(`activity: ${counts.flat().reduce((a, b) => a + b, 0)} commits since ${data.since}`);
}

// self-check: JST の境界（UTC 日曜15時 = JST 月曜0時）
console.assert(jstSlot('2026-12-06T15:00:00Z').join() === '0,0,2026-12-07', 'jstSlot boundary');
await main().catch((e) => console.warn(`activity: 取得に失敗したため ${OUT} を更新しません (${e.message})`));
