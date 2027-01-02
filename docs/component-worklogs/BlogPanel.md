# BlogPanel の作業記録

## 対象

- ソース: `src/lib/components/BlogPanel.svelte`
- 使用route: `/blog`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID | Visual component ID          | セレクタ                                             |
| -------- | ---------------------------- | ---------------------------------------------------- |
| `blog`   | `card-Claude_Vibe`           | `[data-visual-id="blog-card-Claude_Vibe"]`           |
| `blog`   | `card-DOPAGAKI-Z`            | `[data-visual-id="blog-card-DOPAGAKI-Z"]`            |
| `blog`   | `card-drive_my_car`          | `[data-visual-id="blog-card-drive_my_car"]`          |
| `blog`   | `card-JBLT450bt01`           | `[data-visual-id="blog-card-JBLT450bt01"]`           |
| `blog`   | `card-LimiT`                 | `[data-visual-id="blog-card-LimiT"]`                 |
| `blog`   | `card-LogicoolSignatureM750` | `[data-visual-id="blog-card-LogicoolSignatureM750"]` |
| `blog`   | `card-onnnanoinai-otokotati` | `[data-visual-id="blog-card-onnnanoinai-otokotati"]` |
| `blog`   | `card-PignosePGB100`         | `[data-visual-id="blog-card-PignosePGB100"]`         |
| `blog`   | `card-TestBlog1`             | `[data-visual-id="blog-card-TestBlog1"]`             |

```powershell
npm run visual -- --grep 'component:(card-Claude_Vibe|card-DOPAGAKI-Z|card-drive_my_car|card-JBLT450bt01|card-LimiT|card-LogicoolSignatureM750|card-onnnanoinai-otokotati|card-PignosePGB100|card-TestBlog1)$'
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

### 2026-12-08 — モバイル幅でカードを詰める（Issue #4-2）

- 状態: 実装
- 目的・受け入れ条件: タイトル・日付がカードからはみ出さず読める。
- 変更内容・対象ファイル: `src/lib/components/BlogPanel.svelte`: テキスト側に `min-width: 0`・`overflow-wrap: anywhere`。600px以下でサムネイル64px・右余白12px・タイトル14pt。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: `/blog` の全カード
- 検証コマンド・結果: `npm run check` は既存の2件（`clickToCopy.ts` の暗黙any）のみで今回の追加エラーなし。dev サーバーに Playwright（Chromium・390×844）で `/`・`/blog`・`/works`・`/photo`・`/photo/gakusou`（Android UA / 通常UA）を開き、全ページで `scrollWidth` 390、画面外へはみ出す要素なしを確認。スクリーンショットを目視。
- Visual Diffの確認・baseline更新の有無: `npm run visual` は `.visual/environment.json` の環境不一致（OS 10.0.26300・フォントハッシュ変更）で比較前に停止し未実施。baseline更新なし。
- 未確認事項・残課題: `min-width`・`overflow-wrap` は全幅に効くが、はみ出さない限り見た目は変わらない想定（Visual 未実施）。実機・Safari未確認。
- 関連コミット・PR: Issue #4

### 2026-12-08 — サイトのキーカラーを統一する（Issue #11）

- 状態: 検証済み
- 目的・受け入れ条件: 配色を共通のCSS変数にまとめ、黒地（`--color-ink` #1b1b1b）・生成り白（`--color-paper` #f4efe6）・キーのオレンジ（`--color-key` #e16d00、ブログ記事の太字と同じ色）・差し色の朱（`--color-accent` #e8452c）に揃える。変数は `src/app.html` の `:root` で定義。
- 変更内容・対象ファイル: `BlogPanel.svelte` の背景を変数化。あわせて `/blog` 一覧（`src/routes/blog/+page.svelte`、作業記録なし）の背景・文字も変数化。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: `/blog` の記事カードと一覧の地。文字が生成り白に変わる。
- 検証コマンド・結果: `npm run check` は既存エラー2件（clickToCopy）のみ。`npm run build` 成功。`vite preview` とPlaywrightで `/blog`・`/works` のヘッダー背景 rgb(27,27,27)、文字 rgb(244,239,230)、ナビのホバー rgb(255,184,0)（キーを黄にしていた時点の値。後でオレンジ #e16d00 に変更） を確認。
- Visual Diffの確認・baseline更新の有無: OS更新に合わせ `.visual/environment.json` を再採取し、変更前のコードでbaselineを生成（101件成功、`page:home` の `component:awards` は要素が表示されず失敗）。変更後の比較は100件成功・2件失敗。失敗は `component:awards` と `component:profile` で、profileは変更前のコードでも失敗する（カバー写真の読み込み有無の差）。白→生成り白の差はPlaywrightの色差しきい値（既定0.2）未満のため画像比較では検出されない。ホバー・フォーカス状態はVisual対象外で、計算済みスタイルで確認。baseline更新なし。
- 未確認事項・残課題: 写真ページの白背景・写真モーダル・BlogDashboardのgrayは対象外のまま。実機未確認。
- 関連コミット・PR: Issue #11（未コミット）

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

### 2027-01-01 — カードの背景に、サムネイルをモノクロ2値のドットにして敷く

- 状態: 検証済み
- 目的・受け入れ条件: 依頼「blogs一覧のカードのbackgroundをブログのthumnailにホーム画面のドットボケを施した画像」から見た目を順に調整し、依頼「モノクロの2値化しよう」により、明るい所だけを灰色のドットにする。キーカラー1色だけを色付きにする案も試したが、依頼により取りやめた。
- 変更内容・対象ファイル:
  - `src/lib/components/BlogPanel.svelte`: ドットの背景を敷く。日付は灰色だと読みにくいため `--color-muted` をやめて文字色を継承する。
  - `src/lib/components/DotBlurBackground.svelte`（新規）: 8px間隔・直径4px・45°の格子のドットを2D canvasに描き、`blur(1px)` をかける。ドットの間と暗い所は透明。明暗は大津の方法で分ける。粒の大きさが均一なので、ホームのWebGLの描画は使わない。
  - `scripts/photo-thumbnails.mjs`: `blog` プリセットを追加し、`static/blog-thumbnails/` へ長辺480pxのWebPを9枚生成。元画像は合計約17MBあり、localhostの一部ポートではCORSで画素を読めないため。
  - `package.json`: `blog:thumbnails` と `check:blog-thumbnails` を追加し、ビルド時に照合する。
- props・依存コンポーネントへの影響: BlogPanelのpropsは変更なし。DotBlurBackgroundは `src` を受け取る。
- 影響するページ・表示バリエーション: `/blog` の全カード。サムネイルのない記事は従来の単色。明暗の境目はカードに写る範囲から決めるので、画面幅で少し変わることがある。
- 検証コマンド・結果: Playwright（Chromium）で1440px・390px幅の全10カードを確認し、9枚にドットが出て横はみ出しなし。ドットの色が灰色1色だけであることを画素で確認。文字のコントラストは最低5.4。ホームは変更前後のスクリーンショットが完全に一致。`npm run check` は既存エラー2件のみ。`npm run build:svelte` 成功。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: Safari、Firefox、実機は未確認。
- 関連コミット・PR: 未コミット

### 2027-01-02 — 一覧を縦に貫く線を引き、その周りだけにドットを出す

- 状態: 検証済み
- 変更内容・検証・未確認事項は [DotBlurBackground の記録](DotBlurBackground.md) の同日の項。
- 関連コミット・PR: 未コミット

### 2027-01-02 — 画像の読み込み中の表示を追加

- 状態: 実装・検証済み
- 目的・受け入れ条件: 画像を待つカードに、共通の読み込み表示を出す。完了でも失敗でも消え、大きなレイアウトずれがない。
- 変更内容・対象ファイル: `BlogPanel.svelte` のサムネイルに `aria-busy` と `use:imageLoading`、装飾画像なので `alt=""` を追加。表示は `src/app.html` の `[aria-busy='true']`（網点の上を光の帯が流れる。動きを減らす設定では静止）、消す処理は `src/lib/image-loading.ts`。
- 影響するページ・表示バリエーション: `/blog`。サムネイルのない記事には出さない。失敗時は画像枠だけを空ける。
- Visual Diffの確認・baseline更新の有無: 変更前のコードで作ったbaselineと1並列で比べ、差分なし。baselineの更新なし。
- 検証コマンド・結果: `npx playwright test image-loading` で、画像の応答を止めて1440px幅とPixel 7エミュレーションの読み込み中・完了・失敗を確認。画像だけを遅らせた撮影でも、レイアウトずれ（CLS）は0。`npm run check` は既存エラー2件のみ。
- 未確認事項・残課題: 実機・Safari・Firefoxは未確認。
- 関連コミット・PR: Issue #32、未コミット
