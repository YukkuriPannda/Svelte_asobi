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
