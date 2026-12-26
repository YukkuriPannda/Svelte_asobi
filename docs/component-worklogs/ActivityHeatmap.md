# ActivityHeatmap の作業記録

## 対象

- ソース: `src/lib/components/ActivityHeatmap.svelte`
- 使用route: `/`（`App.svelte` の受賞歴の下、`.Activity.info`）

## Visual検証

| ページID | Visual component ID | セレクタ    |
| -------- | ------------------- | ----------- |
| `home`   | `activity`          | `.Activity` |

```powershell
npm run visual -- --grep 'component:activity$'
```

データはビルド時に `npm run build:activity`（`scripts/github-activity.mjs`）が生成し、Git 管理の `src/lib/generated/activity.json` から読む。表示時の通信はないので API 用の fixture はない。`activity.json` を作り直すと `full-page`・`activity` の baseline に差分が出る。

## 記録

### 2026-12-10 — 活動量ヒートマップのパネルを追加（Issue #15）

- 状態: 実装（Visual baseline未作成）
- 目的・受け入れ条件: `/` の受賞歴の下に、今週（JST・月曜始まり）の GitHub 公開イベント数を曜日×時間（7×24）のドットで表示する。配色はすべて CSS 変数。デスクトップと390pxで崩れない。
- 変更内容・対象ファイル: `ActivityHeatmap.svelte` を新規作成。表示時に `api.github.com/users/YukkuriPannda/events/public?per_page=100` を取得し、イベント1件を1回として数える（コミット数ではない、private は含まない）。濃さは週内の最大値に対する4段階で、`--color-key` を `color-mix()` で `--color-surface` と混ぜる。活動なしは `--color-muted` の小さい点。最新イベントのマスを `--color-accent` で強調。集計は TOTAL と BUSIEST（最多の曜日、0件なら「—」）。取得・解析に失敗したら0件のまま表示する。`App.svelte` に `.Activity.info` として追加し、他の情報と同時に表示する。
- props・依存コンポーネントへの影響: props なし。`CoverHalftone` の対象 `.info` にこのパネルも含まれる。
- 影響するページ・表示バリエーション: `home`。100件より多いイベントが今週にある場合は先頭100件のみ数える。
- 検証コマンド・結果: `npm run check` は既存エラー2件（`clickToCopy`）のみ。開発サーバー＋Playwright（reduced motion）で 1440×900・390×844 ともパネル下端 802px で収まり、`scrollWidth` は画面幅と同じ。1280×720 では下端で切れる（ホームは非スクロールの既存仕様）。固定時刻 2026-10-03 と固定データで TOTAL 9・BUSIEST THU・強調 FRI 22:00、点灯マスが手計算と一致。
- Visual Diffの確認・baseline更新の有無: `npm run visual -- --grep 'page:home '` は5件失敗。home の baseline がこのワークツリーに存在せず、`awards`・`activity` は `.info` が非表示のまま `toBeVisible` で失敗する。後者は変更前の `App.svelte` でも同じく失敗する既存の問題。baseline は未作成。
- 未確認事項・残課題: Visual テストで `.info` が表示されない原因の調査。実機・Safari未確認。GitHub API の未認証レート制限（60回/時/IP）を超えた場合は空表示になる。
- 関連コミット・PR: Issue #15

### 2026-12-10 — パネルを半透明＋ブラーに

- 変更内容: 背景を `color-mix(in srgb, var(--color-surface) 60%, transparent)` にし、`backdrop-filter: blur(12px)` を追加。
- 検証コマンド・結果: 開発サーバー＋Playwright で 1440×900・390×844 のスクリーンショットを目視し、背後のカバー写真がぼけて透けること、文字・ドットが読めることを確認。
- Visual Diffの確認・baseline更新の有無: 未実施（前回と同じ理由）。

### 2026-12-10 — 数える対象を公開イベントからコミットに変更

- 目的: 公開イベント数ではコミットがほとんど反映されなかった（今週は実コミット14件に対して PushEvent 4件）。PushEvent にはコミット数が入っておらず、feature ブランチの初回 push はブランチ作成イベントになるため。ユーザーの選択でデータ元を「main にマージ済みのコミット（マージコミットを除く）」に変更。
- 変更内容: 公開イベントから今週動いたリポジトリを拾い、リポジトリごとに `repos/{repo}/commits?author=YukkuriPannda&since=<月曜0時JST>` を取得する。親が2つ以上のコミットは除外し、作成日時（author date）で数える。見出しの補足を `COMMITS, HOUR BY HOUR` に変更。当初の案だった Search API（`search/commits`）は、Chromium から呼ぶと 403（"Access to this site has been restricted"、`Access-Control-Allow-Origin: *;`）になり使えなかった（headless でも通常表示でも同じ。curl では 200）。
- 検証コマンド・結果: `npm run check` は既存エラー2件のみ。実データは TOTAL 14（`git log` で数えた今週の非マージコミット数と一致）。固定時刻と固定データでは TOTAL 9・BUSIEST THU・強調 FRI 22:00。マージコミットと前週のコミットが除外されることも確認。
- 未確認事項・残課題: 1回の表示で API を「1＋今週動いたリポジトリ数」回呼ぶ（未認証は1時間に60回まで）。feature ブランチだけにあるコミットと private リポジトリは数えない。イベントが101件以上ある週は、先頭100件に出てこないリポジトリを取りこぼす。

### 2026-12-10 — Visual テストを通す

- 原因: `playwright.config.ts` の `use.reducedMotion: 'reduce'` が Playwright Test では効いていなかった（trace のコンテキスト設定に入っていない）。そのためホームの「スクロールで情報を表示」が発動せず、`.info`（`awards`・`activity`）が非表示のまま撮影され、`toBeVisible` で失敗していた。今回の変更より前からある問題。
- 変更内容: `playwright.config.ts` で `contextOptions: { reducedMotion: 'reduce' }` に移した。テスト環境では CDN の destyle.css が遮断され、`dd` に既定の余白が付いていたため、パネルの `h2`・`dd` に `margin: 0` を指定した。
- 検証コマンド・結果: `npm run visual:update -- --grep 'page:home '` で home の baseline を生成（このワークツリーには baseline がなかった。baseline は Git 管理外）。`h2`・`dd` の修正後は `full-page` と `activity` の2件だけが差分になることを確認してから、その2件を更新した。最後に `npm run visual -- --grep 'page:home '` で 5/5 成功。`npm run check` は既存エラー2件のみ。
- 未確認事項・残課題: `reducedMotion` の修正は全ページのテストに効く。他の環境にある既存の baseline は、動きを減らす設定の表示に変わる箇所で差分が出る可能性がある。home 以外のページはこのワークツリーで実行していない。

### 2026-12-10 — 表示範囲を直近2年に変更し、ビルド時に集計

- 目的: 表示範囲を今週から直近2年に広げる（ユーザー依頼）。
- 変更内容: ブラウザから集計すると、2年間に動いたリポジトリ15個ぶんで1回の表示に約20回 API を呼び、未認証の上限（1時間に60回）にすぐ届く。そこで `scripts/github-activity.mjs` を追加し、ビルド時に Search API（Node からは使える）で直近2年の公開コミット（`merge:false`）を取って、JST の曜日×時間に集計した `src/lib/generated/activity.json`（`since`・`counts`・`latest`）を書き出す。`npm run build` に `build:activity` を追加。取得に失敗したら既存のファイルを残してビルドを続ける。`GITHUB_TOKEN` があれば使う。コンポーネントは JSON を import するだけにし、`onMount` での取得、Visual 用の API fixture 2件を削除。見出しを `Last 2 years` に変更。`.Activity` に下余白 40px（スクロールの最後に余白を残す）。
- 検証コマンド・結果: `npm run build:activity` で 365 件（2024-12-10 以降）。`npm run check` は既存エラー2件のみ。`npm run visual -- --grep 'page:home '` は `full-page`・`activity` の2件だけが差分（データと下余白）。actual を確認して2件の baseline を更新し、再実行で 5/5 成功。
- 未確認事項・残課題: データはビルドするまで更新されない。Search API は1000件までしか返さないので、2年で1000件を超えたら期間を分けて取る必要がある（スクリプトに `shortcut:` コメントあり）。`npm run build` のたびに `activity.json` が変わりうる。Cloudflare のビルド環境から GitHub に接続できるかは未確認（失敗しても既存データで表示される）。

### 2026-12-11 — 通常のドットを白、今日の行だけオレンジにする

- 目的: ふだんのグリッドを白にし、今日の分だけをオレンジにする（ユーザー依頼）。
- 変更内容: ドットの濃淡を `--c` と `--color-surface` の `color-mix` で作るように変更した。`--c` は通常 `--color-paper`、今日の行（JST、月曜=0）は `--color-key`。曜日ラベルも今日だけ `--color-key` にした。今日の曜日はプリレンダー時に決めず、`onMount` で求める。最新コミットのセルの `--color-accent` ハイライトは削除した（`activity.json` の `latest` は使わなくなったが、残してある）。
- 検証コマンド・結果: `npm run check` は既存のエラー2件だけ。`npm run visual -- --grep 'page:home '` では `full-page` と `activity` の2件に差分が出た。テストでは時刻が 2026-10-03（土）に固定されているので、actual で土曜の行がオレンジになっていることを確かめてから baseline を更新した。再実行すると 5/5 成功。
- 未確認事項・残課題: JS が動く前（プリレンダーされたHTML）は全部の行が白で、表示後に今日の行がオレンジになる。

### 2026-12-11 — ドットを半分の大きさにする

- 目的: ドットを今の半分の大きさにする（ユーザー依頼）。
- 変更内容: `.dot` の幅を 100%（最大 10px）から 50%（最大 5px）に、活動のないマスの `.l0` を 25% から 12.5% に、凡例のドットを 8px から 4px にした。マスの間隔と行の高さは変えていない。
- 検証コマンド・結果: `npm run visual -- --grep 'page:home '` では `full-page` と `activity` の2件だけに差分が出た。actual でドットが半分の大きさになったことを確かめてから baseline を更新し、再実行で 5/5 成功。
- 未確認事項・残課題: 390px 幅の実機での見え方は未確認。

### 2026-12-11 — パネルの角を丸くする

- 目的: パネルの角に丸み（r）をつける（ユーザー依頼）。
- 変更内容: `.panel` に `border-radius: 12px` を追加した。
- 検証コマンド・結果: dev server（1280px）でパネルのスクリーンショットを撮り、角が丸くなっていることと、計算後の値が 12px であることを確かめた。`npm run visual -- --grep 'page:home '` は差分が許容範囲内で 5/5 成功。角を基準の画像に含めるため baseline を更新し、再実行でも 5/5 成功。
- 未確認事項・残課題: 半径 12px は仮に決めた値。

### 2026-12-11 — ドットのホバーで曜日・時間・コミット数・最終日を表示

- 目的: ドットにホバーしたとき、日付とコミット数を表示する（ユーザー依頼）。
- 変更内容: ドットは2年分の同じ曜日・同じ時間をまとめた値で、1日に対応しない。そのため「曜日と時間・コミット数・その枠で最後にコミットした日（JST）」を表示することにした。`scripts/github-activity.mjs` は `latest` をやめ、枠ごとの最終日 `lastDates`（7×24、コミットがない枠は null）を書き出す。self-check も日付込みに更新。コンポーネントは `pointerenter` でパネル内に吹き出しを出す。マウスでは `pointerleave` で消し、タッチではドット以外をタップしたときに消す。ドットが小さいので `::before` で当たり判定を周りに 5px 広げた。ネイティブの `title` は削除。`.panel` に `position: relative` を追加。
- 検証コマンド・結果: `npm run build:activity` で 365 件（2024-12-11 以降）。dev server でマウス（1280px）とタップ（390px、Playwright の touchscreen）のどちらでも確認し、表示された値が `activity.json` と一致した（例: MON 23:00 · 11 COMMITS / LAST 2026-10-19）。ドット以外のタップと、マウスを離したときに消えることも確認。`npm run check` は既存のエラー2件だけ。`npm run visual -- --grep 'page:home '` は 5/5 成功（ホバーしない状態の見た目は変わらない）。
- 未確認事項・残課題: 実機のタッチは未確認。キーボードで操作したときとスクリーンリーダーには、ドットごとの情報を出していない（`title` を削除したため）。

### 2026-12-11 — パネルの背景をカバーのドットにする

- 目的: パネルのブラーを、ロゴの周りと同じ「ぼかした写真＋ドット」にする（ユーザー依頼）。
- 変更内容: `.panel` の半透明の背景と `backdrop-filter` を削除した。背景はホームの `CoverHalftone`（`boxes=".Activity .panel"`）が描く。このためホーム以外で使うと背景がない。
- 検証コマンド・結果: CoverHalftone の記録を参照。
- 未確認事項・残課題: 写真の明るい所では、グリッドのドットと背景のドットが混ざって見えにくい。WebGL2 が使えない環境では背景が出ない。

### 2026-12-11 — パネルの背景を写真モーダルの見た目にする

- 目的: パネルの背景を、写真モーダルで文字が出たときの写真（大きいドット・暗く・ぼかす）と同じにする（ユーザー依頼）。
- 変更内容: コンポーネントは変えていない。背景は CoverHalftone の `boxes` が描く（CoverHalftone の記録を参照）。
- 未確認事項・残課題: WebGL2 が使えない環境では背景が出ない。
