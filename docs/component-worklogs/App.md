# App の作業記録

## 対象

- ソース: `src/lib/components/App.svelte`
- 使用route: `/`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID | Visual component ID | セレクタ       |
| -------- | ------------------- | -------------- |
| `home`   | `profile`           | `.RhoknovLogo` |
| `home`   | `awards`            | `.Awards`      |

```powershell
npm run visual -- --grep 'component:(profile|awards)$'
```

## 記録の書き方

変更内容はこのファイルに一度だけ記録し、影響したページ・props・表示状態を併記する。新しい記録は末尾へ追記する。関連コミット欄はコミット後に記入する。

## 作業履歴

まだ個別の変更記録はありません。以下をコピーして追記してください。

```markdown
### YYYY-MM-DD — 作業名

- 状態: 調査 / 計画 / 実装 / 検証済み
- 目的・受け入れ条件:
- 変更内容・対象ファイル:
- props・依存コンポーネントへの影響:
- 影響するページ・表示バリエーション:
- 検証コマンド・結果:
- Visual Diffの確認・baseline更新の有無:
- 未確認事項・残課題:
- 関連コミット・PR:
```

### 2026-12-08 — ホーム紹介文の折り返し（Issue #4-1）

- 状態: 実装
- 目的・受け入れ条件: 390px幅でページが632pxになる横スクロールを解消する。
- 変更内容・対象ファイル: `src/lib/components/App.svelte`: `.RhoknovLogo p` の `white-space: nowrap` を削除し左右20pxの余白を追加。Twitter埋め込みの `iframe` に `max-width: 100%`。
- props・依存コンポーネントへの影響: propsなし。
- 影響するページ・表示バリエーション: `/`（主に狭い画面。デスクトップは1行に収まる想定）
- 検証コマンド・結果: `npm run check` は既存の2件（`clickToCopy.ts` の暗黙any）のみで今回の追加エラーなし。dev サーバーに Playwright（Chromium・390×844）で `/`・`/blog`・`/works`・`/photo`・`/photo/gakusou`（Android UA / 通常UA）を開き、全ページで `scrollWidth` 390、画面外へはみ出す要素なしを確認。スクリーンショットを目視。
- Visual Diffの確認・baseline更新の有無: `npm run visual` は `.visual/environment.json` の環境不一致（OS 10.0.26300・フォントハッシュ変更）で比較前に停止し未実施。baseline更新なし。
- 未確認事項・残課題: デスクトップ表示の差分は Visual 未実施のため未確認。外部スクリプト読込時の Twitter 埋め込み幅は未確認。実機・Safari未確認。
- 関連コミット・PR: Issue #4

### 2026-12-08 — X（Twitter）タイムライン埋め込みを削除

- 状態: 実装・検証済み（ローカル）
- 目的・受け入れ条件: ホームから「Tweets by Rhoknov」（タイムライン埋め込み）を消す。
- 変更内容・対象ファイル: `src/lib/components/App.svelte` から `.timeline`（`twitter-timeline` のリンクと `platform.twitter.com/widgets.js`）と関連スタイルを削除した。プロフィールの X アイコンのリンクは残した。`.visual/manifest.json` と `.visual/setup.mjs` から Visual 対象 `timeline` を削除した。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/`。
- 検証コマンド・結果: `npm run check` は既存エラー2件（`src/routes/photo/+page.svelte`）のみ。開発サーバー＋Playwright Chromiumで「Tweets by Rhoknov」と `twitter-timeline` が無いこと、1440×900・390×844・375×600 でスクロールが発生しないことを確認。
- Visual Diffの確認・baseline更新の有無: 環境不一致のため未実施。このワークツリーに `home/timeline.png` の baseline はない。
- 未確認事項・残課題: なし。
- 関連コミット・PR: Issue #6 の作業中（未コミット）

### 2026-12-08 — ロゴの組み立てアニメーションとスクロールでの情報表示（issue #7）

- 状態: 実装（Visual未検証）
- 目的・受け入れ条件: `/` ではヘッダー（タブ）を最初から表示し、その下にロゴを大きく出して組み立てアニメーションを再生する。下方向のスクロール操作をしても画面は動かさず、ロゴを元の大きさ（150px）に縮めて説明文・アイコン・受賞を表示する。
- 変更内容・対象ファイル: `src/lib/components/App.svelte`。ロゴを `<img src="/RhoknovLogo.svg">` から `static/RhoknovLogoAnimated.svg` の `?raw` インライン埋め込みに変更。`revealed` 状態を追加し、ホイール（下方向）・タッチの上スワイプ・↓/PageDown/End/Space で表示に切り替える。切り替えまでと切り替え後0.9秒は `html` の `overflow: hidden` と `preventDefault` でスクロールを止める。表示前のロゴは `min(60vmin, 400px)` でヘッダーより下の残り領域の中央に置く。
- props・依存コンポーネントへの影響: props なし。Header は変更なし。
- 影響するページ・表示バリエーション: `home` の `profile` / `awards`。`prefers-reduced-motion: reduce`（Visual検証の設定）では最初から表示済みで、ロゴの位置・大きさは従来と同じ。
- 検証コマンド・結果: `npm run check` は既存の `clickToCopy` の2エラーのみ（警告はロゴの `img` alt 分が1件減って22件）。開発サーバーで、1280×800 のホイール操作（1回目で scrollY 0 のまま表示、2回目から通常スクロール）、390×844 のタッチ操作（scrollY 0 のまま表示）、reduced motion で最初から表示済みを確認。
- Visual Diffの確認・baseline更新の有無: `npm run visual` は固定環境の不一致（OS 10.0.26200→10.0.26300、フォントハッシュ）で比較前に停止。baseline未更新。
- 未確認事項・残課題: 固定環境でのVisual比較。実機（iOS/Android）でのタッチ操作。上方向に戻したときにロゴを大きく戻す動きは未実装。

### 2026-12-08 紹介文を削除

- 変更内容: 依頼「I was~~の文言消そう」に合わせ、ロゴ下の紹介文「I was the leader of the 2024 Oyama College of Technology Programming Contest project.」と、その専用スタイル `.RhoknovLogo p` を削除した。
- 影響するページ・表示バリエーション: `home`。CoverHalftone の文字のドットは残るアイコン・受賞の文字に掛かる。
- 検証コマンド・結果: `npm run check`、1280×800でreveal後のスクリーンショット。
- Visual Diffの確認・baseline更新の有無: 固定環境の不一致で未実行。`home` のbaselineは更新が必要になる見込み。

### 2026-12-10 活動量ヒートマップを追加（Issue #15）

- 変更内容: 受賞歴の下に `<div class="Activity info"><ActivityHeatmap /></div>` を追加した。詳細は [ActivityHeatmap](ActivityHeatmap.md)。
- 影響するページ・表示バリエーション: `home`。Visual 対象 `activity` を manifest に追加。
- 検証コマンド・結果: [ActivityHeatmap](ActivityHeatmap.md) を参照。

### 2026-12-10 表示後は中身だけをスクロールする

- 目的: 情報を表示した後、下へスクロールしたら、背景（カバー写真とドット）は動かさずに各要素だけを動かす（ユーザー依頼）。
- 変更内容: `.Body` に `min-height: 0` を追加し、ヘッダーを除いた高さに収めた。`.Body.revealed` を `overflow-y: auto`（細いスクロールバー、色は `--color-muted`）にした。カバー写真と CoverHalftone の canvas は `.home` に置いたままなので動かない。CoverHalftone は毎フレーム要素の位置を読むため、ドットはスクロールした要素についてくる。表示前は今までどおりスクロールしない。
- 影響するページ・表示バリエーション: `home`。中身が画面に収まる高さではスクロールバーは出ない。
- 検証コマンド・結果: 開発サーバー＋Playwright で 1280×720（ホイール）と 390×664 で、表示後にホイールで `.Body` が最後までスクロールし（`scrollTop` 122 / 178）、ページ自体の `scrollY` とカバー写真の位置は0のままを確認。スクリーンショットでドットが要素の周りについてくることを目視。`npm run visual -- --grep 'page:home '` 5/5 成功。
- 未確認事項・残課題: 実機のタッチスクロール（iOS の慣性スクロール）。上へ戻したときにロゴを大きく戻す動きは未実装のまま。

### 2026-12-11 SNSアイコンの両端をヒートマップのパネルにそろえる

- 目的: SNSアイコンの左右の端を、ヒートマップのパネルの横幅とそろえる（ユーザー依頼）。
- 変更内容: `.icons` の幅を `fit-content` から、パネルと同じ `calc(100% - 40px)`（最大 480px）に変えた。`justify-content: space-between` で両端に寄せ、アイコンごとの左右 margin 30px と横の padding をなくした。高さ（50px + 上下 padding 10px）はそのまま。
- 検証コマンド・結果: dev server（1280px・390px幅）で左右の端の位置を測り、パネルと一致した（1280px は 400/880、390px は 20/370）。`npm run check` は既存のエラー2件だけ。`npm run visual -- --grep 'page:home '` では `full-page` と `profile` の2件だけに差分が出た。actual を確かめてから baseline を更新し、再実行で 5/5 成功。
- 未確認事項・残課題: テスト環境では destyle が読めず、メールの `button` に初期スタイルが付いて右に少しはみ出す（前からの環境差）。

### 2026-12-14 ホームの下端のドットの帯の分だけ下の余白を広げる

- `.Activity` の `padding-bottom` を `calc(var(--fade-height, 0px) + 40px)` にした。`--fade-height` はホーム（`src/routes/+page.svelte`）が渡す、下端をドットに崩す帯の高さ。ホーム以外で使われたときは今までどおり 40px。

### 2026-12-14 ヒートマップの下の余白を 128px にする

- 依頼により、`.Activity` の `padding-bottom` を `calc(var(--fade-height, 0px) + 40px)`（220px）から固定の 128px にした。ホームの下端のドットの帯（180px）よりも小さい。そのため、下までスクロールしても、パネルの下の 52px ほどはドットに崩れたままになる。
- 確認: `npm run visual -- --grep 'page:home '` で `component:activity` の高さが変わった（パネル 285px + 余白 128px）。意図した変更なので基準画像を更新し、5件とも通った。

### 2026-12-26 — 登場演出のスキップでスワイプ後の情報を表示（Issue #20）

- ホームからスキップを受け取ると、既存の `revealed` 状態に即座に切り替える。ロゴ縮小と情報のフェードを省き、スクロール抑止も解除する。通常の上スワイプやホイールでの表示演出は従来どおり。
- 影響範囲: `/` のみ。App の公開 props は変更なし。ホーム内のコンテキストでスキップ状態を共有する。
- 検証結果と未確認事項: [ホームの作業記録](route-home.md) を参照。

### 2026-12-26 — Instagramアイコンをモノクロに変更（Issue #25）

- ホームのプロフィールで既存のInstagram画像にグレースケールを適用し、代替テキストを追加。公開propsとリンク先は従来どおり。
- Chromiumで390px・1280px幅の画像読み込み、フィルター、リンク先を確認。Visual比較は基準画像がないため未完了。
