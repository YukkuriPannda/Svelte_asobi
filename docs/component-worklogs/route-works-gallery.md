# route-works-gallery の作業記録

## 対象

- ソース: `src/routes/works/+page.svelte`
- 使用route: `/works`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID | Visual component ID | セレクタ   |
| -------- | ------------------- | ---------- |
| `works`  | `gallery`           | `.gallery` |

```powershell
npm run visual -- --grep 'component:(gallery)$'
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

### 2026-12-08 — Works に DOPAGAKI-Z を追加

- 状態: 実装・一部検証済み
- 目的・受け入れ条件: Issue #2（`/works` に DOPAGAKI-Z の画像を表示し、クリックで `/blog/DOPAGAKI-Z` の紹介記事へ404にならず遷移すること。記事には itch.io 公開済みの情報のみを含め、非公開情報を含めないこと）。
- 変更内容・対象ファイル:
  - `static/Works/03DOPAGAKI-Z.png` を新規作成（既存 `01Procon.png` / `02LimiT.png` と同じ 720×257 チケット形式、itch.io 公開済みバナー素材から合成）。
  - `src/routes/works/+page.svelte` の `images` 配列に `'/Works/03DOPAGAKI-Z.png'` を追加。
  - `content/posts/DOPAGAKI-Z.md` を新規作成（itch.io 公開情報とリンク・埋め込みのみで構成）し、`npm run build:parse-data` で `src/lib/generated/blog_output.json` を再生成。
  - `.visual/manifest.json` に `card-DOPAGAKI-Z` と `blog-DOPAGAKI-Z` を追加。
- props・依存コンポーネントへの影響: `BlogDashboard` / `BlogPanel`（`/blog` に `DOPAGAKI-Z` カードが追加）、`route-blog-detail`（`/blog/DOPAGAKI-Z` が追加）。
- 影響するページ・表示バリエーション: `/works`、`/blog`、`/blog/DOPAGAKI-Z`。
- 検証コマンド・結果:
  - `npm run build:parse-data`: 成功（`src/lib/generated/blog_output.json` 更新）。
  - `npm run check`: 既存の `src/lib/components/clickToCopy.js` の implicit any エラー2件のみ（新規エラー0件）。
  - `npm run visual -- --grep "page:works "`: 環境固定チェック（`.visual/environment.json` の `osRelease: 10.0.26200` / `fontsSha256` と現環境 `10.0.26300` の不一致）により未完走。
  - 開発サーバー（`npm run dev:svelte`）＋ Playwright Chromium（1440×900）で `/works` の3画像（各720×257）表示、`/blog/DOPAGAKI-Z` へのクリック遷移（200・非404・見出し/目次10件/itch.ioリンク/バナー表示）、`/blog` の `blog-card-DOPAGAKI-Z` 表示を確認。
- Visual Diffの確認・baseline更新の有無: 環境不一致のため未実施（baseline未更新）。
- 未確認事項・残課題: `.visual/environment.json` の正式な再採取後の `npm run visual` 実行と baseline 更新。実機モバイル表示の確認。
- 関連コミット・PR: Issue #2（未コミット）

### 2026-12-08 — サイトのキーカラーを統一する（Issue #11）

- 状態: 検証済み
- 目的・受け入れ条件: 配色を共通のCSS変数にまとめ、黒地（`--color-ink` #1b1b1b）・生成り白（`--color-paper` #f4efe6）・キーのオレンジ（`--color-key` #e16d00、ブログ記事の太字と同じ色）・差し色の朱（`--color-accent` #e8452c）に揃える。変数は `src/app.html` の `:root` で定義。
- 変更内容・対象ファイル: `src/routes/works/+page.svelte` の地と文字を変数化。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: `/works`。作品パネル画像の色（オレンジ・マゼンタ）は作品ごとの色なので変更しない。
- 検証コマンド・結果: `npm run check` は既存エラー2件（clickToCopy）のみ。`npm run build` 成功。`vite preview` とPlaywrightで `/blog`・`/works` のヘッダー背景 rgb(27,27,27)、文字 rgb(244,239,230)、ナビのホバー rgb(255,184,0)（キーを黄にしていた時点の値。後でオレンジ #e16d00 に変更） を確認。
- Visual Diffの確認・baseline更新の有無: OS更新に合わせ `.visual/environment.json` を再採取し、変更前のコードでbaselineを生成（101件成功、`page:home` の `component:awards` は要素が表示されず失敗）。変更後の比較は100件成功・2件失敗。失敗は `component:awards` と `component:profile` で、profileは変更前のコードでも失敗する（カバー写真の読み込み有無の差）。白→生成り白の差はPlaywrightの色差しきい値（既定0.2）未満のため画像比較では検出されない。ホバー・フォーカス状態はVisual対象外で、計算済みスタイルで確認。baseline更新なし。
- 未確認事項・残課題: 写真ページの白背景・写真モーダル・BlogDashboardのgrayは対象外のまま。実機未確認。
- 関連コミット・PR: Issue #11（未コミット）

### 2026-12-18 — サイト全体で要素の横幅を60%に統一し、ヘッダーのタブの左端とそろえる

- 状態: 実装
- 目的・受け入れ条件: 依頼「サイト全体で要素の横幅を60%に統一」「ロクノクロゴ以外のタブアイコンを左から20%にして要素の左端と併せて」。601px以上で、各ページの主な要素を幅60%で中央に置き、左端（20%）をヘッダーのblogタブのアイコンの左端にそろえる。600px以下は従来の表示のまま。
- 変更内容・対象ファイル: `src/routes/works/+page.svelte` の `.gallery` を全幅から幅60%・中央に。画像は元の幅（720px）より引き伸ばさず左寄せ（`align-items: flex-start`）。600px以下は従来どおり全幅・中央寄せ。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/works`。広い画面では画像の右に余白が残る。
- 検証コマンド・結果: `npm run check` は既存エラー2件のみ。`vite dev` とPlaywrightで 1280 / 1920 / 900 / 700 / 390px幅を測定。601px以上では `/`（ヒートマップのパネル）、`/blog`（カード）、`/blog/[blog_id]`（本文パネル）、`/works`（画像）、`/photo`（写真の白地）の左端と blogタブのアイコンの左端が一致（1280px幅で256px、1920px幅で384px）。390px幅は従来どおりで横はみ出しなし。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: 実機未確認。
- 関連コミット・PR: 未コミット

### 2026-12-18 — works の画像を中央ぞろえに戻す

- 状態: 実装
- 目的・受け入れ条件: 依頼「各要素で中心にあるものは中央ぞろえにしてほしい」。直前の変更で左寄せにした画像を、60%の枠の中央に戻す。
- 変更内容・対象ファイル: `src/routes/works/+page.svelte` の `.gallery` を `align-items: flex-start` → `center`。枠の幅60%はそのまま。画像は元の幅（720px）より引き伸ばさない。
- 影響するページ・表示バリエーション: `/works`。画像の左端はヘッダーのタブ（20%）とはそろわない（1280px幅で画像の左端280px、タブ256px）。
- 検証コマンド・結果: Playwrightで1280px・390px幅の画像の中心が枠の中心（640px / 195px）と一致することを確認。
- 関連コミット・PR: 未コミット

### 2027-01-02 — 画像の読み込み中の表示を追加

- 状態: 実装・検証済み
- 目的・受け入れ条件: 画像を待つカードに、共通の読み込み表示を出す。完了でも失敗でも消え、大きなレイアウトずれがない。
- 変更内容・対象ファイル: `src/routes/works/+page.svelte` の画像に寸法（全画像共通の720×257）、`aria-busy`、`use:imageLoading` を追加。表示は `src/app.html` の `[aria-busy='true']`（網点の上を光の帯が流れる。動きを減らす設定では静止）、消す処理は `src/lib/image-loading.ts`。
- 影響するページ・表示バリエーション: `/works`。失敗時は代替文字を表示し、枠の大きさは保つ（リンクの `max-width` と画像の `aspect-ratio` で固定。ないとスマホで720px幅にはみ出す）。
- Visual Diffの確認・baseline更新の有無: `gallery` は差分なし。全体の撮影はヘッダーのタブの線（1244px）が出るタイミングで揺れることがある。baselineの更新なし。
- 検証コマンド・結果: `npx playwright test image-loading` で、画像の応答を止めて1440px幅とPixel 7エミュレーションの読み込み中・完了・失敗を確認。画像だけを遅らせた撮影でも、レイアウトずれ（CLS）は0。`npm run check` は既存エラー2件のみ。
- 未確認事項・残課題: 実機・Safari・Firefoxは未確認。
- 関連コミット・PR: Issue #32、未コミット
