# BlogDashboard の作業記録

## 対象

- ソース: `src/lib/components/BlogDashboard.svelte`
- 使用route: `/blog`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID | Visual component ID | セレクタ                            |
| -------- | ------------------- | ----------------------------------- |
| `blog`   | `dashboard`         | `[data-visual-id="blog-dashboard"]` |

```powershell
npm run visual -- --grep 'component:(dashboard)$'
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

### 2026-12-08 — モバイル幅で一覧の幅を広げる（Issue #4-2）

- 状態: 実装
- 目的・受け入れ条件: 390px幅でブログ一覧のタイトルが普通に読める幅で表示される。
- 変更内容・対象ファイル: `src/lib/components/BlogDashboard.svelte`: `@media (max-width: 600px)` で `.main` を `width: auto`。カード側は `BlogPanel.md` を参照。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: `/blog`（600px以下のみ）
- 検証コマンド・結果: `npm run check` は既存の2件（`clickToCopy.ts` の暗黙any）のみで今回の追加エラーなし。dev サーバーに Playwright（Chromium・390×844）で `/`・`/blog`・`/works`・`/photo`・`/photo/gakusou`（Android UA / 通常UA）を開き、全ページで `scrollWidth` 390、画面外へはみ出す要素なしを確認。スクリーンショットを目視。
- Visual Diffの確認・baseline更新の有無: `npm run visual` は `.visual/environment.json` の環境不一致（OS 10.0.26300・フォントハッシュ変更）で比較前に停止し未実施。baseline更新なし。
- 未確認事項・残課題: Visual 未実施。実機・Safari未確認。
- 関連コミット・PR: Issue #4

### 2026-12-08 — ブログ一覧のパネルを地よりわずかに明るい色で塗る（Issue #11）

- 状態: 検証済み
- 目的・受け入れ条件: `/blog` の外枠のグレーをやめてページと同じ黒地（#1b1b1b）にし、パネルは参考画像の明るさの差（背景#1c1c1c・パネル#2a2a2a）に合わせて `--color-surface` #292929 で塗る。グレー枠案（`--color-line`）は試した後に取りやめた。
- 変更内容・対象ファイル: `src/app.html` に `--color-surface` を追加。`BlogDashboard.svelte` の `background-color: gray` を削除。`BlogPanel.svelte` の背景を `var(--color-surface)` にし、角の丸みを20pxから10pxに、パネル同士の間隔（上下margin）を30pxから15pxに、日付（h2）の色を `--color-muted` #b5b1aa に、サムネイルを `aspect-ratio: 1` と `object-fit: cover` で正方形（中央で切り抜き）にし、長いタイトルでも縮まないよう `flex-shrink: 0` に。文字の列をパネルの高さに伸ばし、日付を `margin-top: auto` で下端にそろえる。タイトル（h1）は1行に収め、はみ出す分を `text-overflow: ellipsis` で…にする。文字の縮小（タイトル16px・日付13px）とサムネイルの全幅64px化は試した後に取りやめ、タイトル20pt・サムネイル100px（モバイル64px）に戻した。モバイル（600px以下）のタイトルは14ptから16pxにし、`-webkit-line-clamp: 2` で2行まで表示（3行目以降は…）。混在フォントで3行目の上端が覗くため `line-height: 1.4` で行高を固定。日付の表示を「2026年 12月 8日」から `yyyy/MM/dd`（例: 2026/12/08）に。`src/routes/blog/+page.svelte` で一覧を日付の新しい順に並べ替え（共有の `blogPost` は変更せず、日付なしは末尾）。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: `/blog` のみ（全記事カード）。
- 検証コマンド・結果: 開発サーバーで `/blog` を1440×900で撮影し、パネルの背景が rgb(41,41,41) で地よりわずかに明るいことを確認。`npm run check` は既存エラー2件のみ。
- Visual Diffの確認・baseline更新の有無: `page:blog` は意図した変更として差分が出る。baseline更新なし。
- 未確認事項・残課題: モバイル幅は未確認。
- 関連コミット・PR: Issue #11（未コミット）

### 2026-12-18 — 一覧の横幅を50%にする

- 状態: 実装
- 目的・受け入れ条件: 依頼「どっちも横幅を50%にして」。ブログ一覧と記事ページの横幅をそろえて50%にする。
- 変更内容・対象ファイル: `BlogDashboard.svelte` の `.main` を `width: 60%` → `50%`。記事ページ（`src/lib/blog.scss`）も同時に50%にした（route-blog-detail の記録を参照）。600px以下は従来どおり `width: auto`。
- 影響するページ・表示バリエーション: `/blog`（601px以上）。
- 検証コマンド・結果: `vite dev` とPlaywrightで、1280px幅で一覧・記事とも左端320px・幅640pxにそろうこと、390px幅は変わらず横はみ出しがないことを確認。
- 関連コミット・PR: 未コミット

### 2026-12-18 — サイト全体で要素の横幅を60%に統一し、ヘッダーのタブの左端とそろえる

- 状態: 実装
- 目的・受け入れ条件: 依頼「サイト全体で要素の横幅を60%に統一」「ロクノクロゴ以外のタブアイコンを左から20%にして要素の左端と併せて」。601px以上で、各ページの主な要素を幅60%で中央に置き、左端（20%）をヘッダーのblogタブのアイコンの左端にそろえる。600px以下は従来の表示のまま。
- 変更内容・対象ファイル: `BlogDashboard.svelte` の `.main` を 50%→60%、左右の余白 20px→0（カードの左端をタブにそろえる）。600px以下は余白20pxのまま。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog`
- 検証コマンド・結果: `npm run check` は既存エラー2件のみ。`vite dev` とPlaywrightで 1280 / 1920 / 900 / 700 / 390px幅を測定。601px以上では `/`（ヒートマップのパネル）、`/blog`（カード）、`/blog/[blog_id]`（本文パネル）、`/works`（画像）、`/photo`（写真の白地）の左端と blogタブのアイコンの左端が一致（1280px幅で256px、1920px幅で384px）。390px幅は従来どおりで横はみ出しなし。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: 実機未確認。
- 関連コミット・PR: 未コミット

### 2027-01-02 — 一覧を縦に貫く線を引き、その周りだけにドットを出す

- 状態: 検証済み
- 変更内容・検証・未確認事項は [DotBlurBackground の記録](DotBlurBackground.md) の同日の項。
- 関連コミット・PR: 未コミット
