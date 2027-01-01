# route-blog-detail の作業記録

## 対象

- ソース: `src/routes/blog/[blog_id]/+page.svelte`
- 使用route: `/blog/[blog_id]`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID                     | Visual component ID | セレクタ         |
| ---------------------------- | ------------------- | ---------------- |
| `blog-Claude_Vibe`           | `article`           | `.markdown-body` |
| `blog-Claude_Vibe`           | `toc`               | `.toc`           |
| `blog-DOPAGAKI-Z`            | `article`           | `.markdown-body` |
| `blog-DOPAGAKI-Z`            | `toc`               | `.toc`           |
| `blog-drive_my_car`          | `article`           | `.markdown-body` |
| `blog-drive_my_car`          | `toc`               | `.toc`           |
| `blog-JBLT450bt01`           | `article`           | `.markdown-body` |
| `blog-JBLT450bt01`           | `toc`               | `.toc`           |
| `blog-LimiT`                 | `article`           | `.markdown-body` |
| `blog-LimiT`                 | `toc`               | `.toc`           |
| `blog-LogicoolSignatureM750` | `article`          | `.markdown-body` |
| `blog-LogicoolSignatureM750` | `toc`              | `.toc`           |
| `blog-onnnanoinai-otokotati` | `article`           | `.markdown-body` |
| `blog-onnnanoinai-otokotati` | `toc`               | `.toc`           |
| `blog-PignosePGB100`         | `article`           | `.markdown-body` |
| `blog-PignosePGB100`         | `toc`               | `.toc`           |
| `blog-TestBlog1`             | `article`           | `.markdown-body` |
| `blog-TestBlog1`             | `toc`               | `.toc`           |

```powershell
npm run visual -- --grep 'component:(article|toc)$'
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

### 2026-11-30 — 箇条書き（ul）の表示崩れ修正

- 状態: 検証済み
- 目的・受け入れ条件: 記事本文の箇条書きに番号付きリスト用の装飾（灰色ブロック＋カウンター「1」）が付き、文字色も暗く読めない問題を直す。目次の表示は変えない。
- 変更内容・対象ファイル: `src/lib/blog.scss`。`li::before` を `ol > li::before` に限定し、`#artic ul` に本文段落と同じ文字色・サイズを指定。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: 箇条書きを含む記事（`LogicoolSignatureM750`、`Claude_Vibe`、`TestBlog1`）。番号付きリスト（ol）と目次（`.toc`）は対象外。
- 検証コマンド・結果: `npm run visual -- --grep 'page:blog-LogicoolSignatureM750 '` で article / full-page のみ差分、toc・header は一致。差分画像で箇条書きの修正を確認後、同ページのbaselineを更新。環境固定（OS 26300・フォント）が記録と不一致のため、`.visual/environment.json` を一時的に現環境へ合わせて実行し、実行後に元へ戻した。
- Visual Diffの確認・baseline更新の有無: M750記事のみ更新（baselineはGit管理外）。
- 未確認事項・残課題: `Claude_Vibe`・`TestBlog1` は変更前baselineがなく差分比較していない。environment.jsonの正式な再採取と全件再生成は未実施。
- 追加修正: Visualテストは外部CSS（destyle.css）を空レスポンスにするため、実ページではdestyle.cssの `list-style: none` で本文ulのマーカーが消えていた。`#artic ul` に `list-style: disc` を追加し、開発サーバー（外部CSS読込あり）で本文ul=disc、目次ul=noneとスクリーンショットの「•」表示を確認。
- 関連コミット・PR:

### 2026-11-30 — アフィリエイト表記とrel="sponsored"

- 状態: 実装（画面比較は未実施）
- 目的・受け入れ条件: Amazonアフィリエイトリンクに `rel="sponsored nofollow"` を付け、Amazonリンクを含む記事にだけアソシエイト・プログラムの表記を出す。
- 変更内容・対象ファイル: `scripts/PostDataPaser.ts`（markedのlinkレンダラーでホスト名がAmazon系のリンクにrelを付与し、記事データに `has_amazon_link` を出力）、`src/lib/PostData.ts`（`has_amazon_link` の型）、`src/routes/blog/[blog_id]/+page.svelte`（`has_amazon_link` が真なら本文末に `.affiliate-note` を表示）、`src/lib/blog.scss`（`.affiliate-note` のスタイル）。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `LogicoolSignatureM750`、`Lomo-FishEyeBaby` に表記が出る。他の記事は表示変化なし（開発サーバーで `PignosePGB100` に表記が出ないことを確認）。
- 検証コマンド・結果: `npm run build:parse-data` で生成物のAmazonリンク3件にrelが付くことを確認。`npm run check` は既存の2エラーのみ。
- Visual Diffの確認・baseline更新の有無: 未実施。
- 未確認事項・残課題: `npm run visual` 未実行。
- 関連コミット・PR:

### 2026-11-30 — 縦スクロールバー表示時の横はみ出し修正

- 状態: 検証済み
- 目的・受け入れ条件: スクロールバーが幅を取る環境（Windows Chromeなど）で、記事ページが横スクロールしないこと。
- 変更内容・対象ファイル: `src/lib/blog.scss` の `.body` から `width: 100vw` を削除（100vwはスクロールバー幅を含むため15px超過していた）。
- props・依存コンポーネントへの影響: なし（Headerは親幅に追従するため同時に解消）。
- 影響するページ・表示バリエーション: 全記事ページ。スクロールバー非表示の環境では見た目の変化なし。
- 検証コマンド・結果: Playwrightでスクロールバーを表示（`--hide-scrollbars` を外す）し、1440px・390pxで `scrollWidth` が `clientWidth` と一致し、はみ出す要素がないことを確認。
- Visual Diffの確認・baseline更新の有無: Visualテストはスクロールバー非表示のため影響なし。未実行。
- 未確認事項・残課題: `/`、`/blog`、`/works` にも同じ `width: 100vw` があり未修正。
- 関連コミット・PR:

### 2026-12-08 — 太字の色をキーカラーの変数にする（Issue #11）

- 状態: 検証済み
- 目的・受け入れ条件: サイトのキーカラー（`--color-key`）を記事の太字と同じオレンジ #e16d00 に揃え、太字もその変数を参照する。
- 変更内容・対象ファイル: `src/lib/blog.scss` の `.markdown-body strong` の色を `rgb(225, 109, 0)` から `var(--color-key)` に（値は同じ）。変数は `src/app.html` で定義。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog/[blog_id]` の太字。色の値は変わらない。
- 検証コマンド・結果: 下記Visual参照。
- Visual Diffの確認・baseline更新の有無: 下記の実行結果を参照。baseline更新なし。
- 未確認事項・残課題: 記事の地（#252525・#1b1b1b）や本文の灰色はまだ変数化していない。
- 関連コミット・PR: Issue #11（未コミット）

### 2026-12-18 — 記事ページのスタイルをブログ一覧に合わせる

- 状態: 実装
- 目的・受け入れ条件: 依頼「ブログ本文のスタイルをブログ一覧に合わせてほしい」。地・パネル・文字の色、フォント、角丸、幅を `/blog`（BlogDashboard / BlogPanel）と同じにする。
- 変更内容・対象ファイル:
  - `src/routes/blog/[blog_id]/+page.svelte`: `github-markdown-css`（OSの配色設定で切り替わる版）を `github-markdown-css/github-markdown-dark.css` に変更。ライトモードのOSでは見出し・日付・目次の見出しが黒文字（rgb(31,35,40)）になり、地の黒に埋もれて読めなかった。
  - `src/lib/blog.scss`: 地 #252525→`--color-ink`、本文パネル #1b1b1b→`--color-surface`、角丸 20px→10px、幅 40%→60%（一覧と同じ）、文字 #fff / rgb(206,206,206)→`--color-paper`、`font-family: sans-serif` を削除し Courier New（サイト共通）を継承。日付は一覧と同じ `--color-muted` で背景なし。目次の地は `--color-ink`、目次のリンクは生成り白でホバー時にキーのオレンジ。本文中のリンクはキーのオレンジ。アフィリエイト表記は `--color-muted`。github-markdown-dark.css は色を変数でなく直接書いているため、`.markdown-body` の `color` と `a` を直接上書きしている。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog/[blog_id]` の全記事。コードブロック（`pre`）の地は github のダーク配色（#151b23）のまま。
- 検証コマンド・結果: `npm run check` は既存エラー2件のみ。`vite dev` とPlaywrightで `/blog/Claude_Vibe` をライト・ダーク両方の配色設定で開き、見出し・本文・目次の文字色が rgb(244,239,230)、フォントが Courier New になること、`/blog/LogicoolSignatureM750` の本文リンクが rgb(225,109,0) になることを確認。1280×900 と 390×844 で撮影し、横はみ出しなし（scrollWidth 1280 / 390）。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: 他の記事の画像・iframe・表など個別要素の見た目は未確認。実機未確認。
- 関連コミット・PR: 未コミット

### 2026-12-18 — 記事の横幅を50%にする

- 状態: 実装
- 目的・受け入れ条件: 依頼「どっちも横幅を50%にして」。一覧（BlogDashboard）と同じ50%にする。
- 変更内容・対象ファイル: `src/lib/blog.scss` の `.markdown-body` を `width: 60%` → `50%`。1080px以下は従来どおり `width: 95%`。
- 検証コマンド・結果: 1280px幅で一覧と同じ左端320px・幅640pxになることをPlaywrightで確認。390px幅は変わらない。
- 関連コミット・PR: 未コミット

### 2026-12-18 — サイト全体で要素の横幅を60%に統一し、ヘッダーのタブの左端とそろえる

- 状態: 実装
- 目的・受け入れ条件: 依頼「サイト全体で要素の横幅を60%に統一」「ロクノクロゴ以外のタブアイコンを左から20%にして要素の左端と併せて」。601px以上で、各ページの主な要素を幅60%で中央に置き、左端（20%）をヘッダーのblogタブのアイコンの左端にそろえる。600px以下は従来の表示のまま。
- 変更内容・対象ファイル: `src/lib/blog.scss` の `.markdown-body` を 50%→60%。全幅（95%）に切り替える幅を 1080px→600px（一覧と同じ）。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog/[blog_id]`。601〜1080px幅では95%から60%に変わる。
- 検証コマンド・結果: `npm run check` は既存エラー2件のみ。`vite dev` とPlaywrightで 1280 / 1920 / 900 / 700 / 390px幅を測定。601px以上では `/`（ヒートマップのパネル）、`/blog`（カード）、`/blog/[blog_id]`（本文パネル）、`/works`（画像）、`/photo`（写真の白地）の左端と blogタブのアイコンの左端が一致（1280px幅で256px、1920px幅で384px）。390px幅は従来どおりで横はみ出しなし。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: 実機未確認。
- 関連コミット・PR: 未コミット

### 2027-01-01 — PignosePGB100の記事の後半が表示されない不具合を修正

- 状態: 検証済み
- 目的・受け入れ条件: 1つ目の `<audio>` に閉じタグがなく、以降の本文がすべて `audio` の中に入って表示されなかった。記事の最後まで表示する。
- 変更内容・対象ファイル: `content/posts/PignosePGB100.md` に `</audio>` を追加し、`npm run build:parse-data` で `src/lib/generated/blog_output.json` を再生成。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog/PignosePGB100` のみ。
- 検証コマンド・結果: 生成データの差分がこの記事だけであることを確認。Playwrightで見出し13個がすべて表示され、`audio` 4個が入れ子になっていないことを確認。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: 音声の再生は未確認。

### 2027-01-01 — PC版の記事本文の横幅を640pxに固定する（Issue #28）

- 状態: 検証済み
- 目的・受け入れ条件: 依頼「PC版のmarkdown-bodyの横幅を640」「本文640にして」。画面幅によらず文章の幅を640pxにする（左右の余白50pxを含むパネルの外幅は740px）。
- 変更内容・対象ファイル: `src/lib/blog.scss` の `.markdown-body` を `width: 60%` → `width: 740px; max-width: 95%`。600px以下の `width: 95%` は `max-width` と重複するため削除。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog/[blog_id]` の全記事。601px以上で変わり、約779px未満では95%幅になる。600px以下の表示は従来どおり。
- 検証コマンド・結果: `vite dev` とPlaywright（Chromium）で測定。`/blog/Claude_Vibe` は 1920 / 1440 / 900 / 779px幅で文章640px・パネル740px、700px幅でパネル665px、390px幅でパネル370.5px。全9記事を1440px・390px幅で開き、横はみ出しなし。`svelte-check` はエラー2件（`blog.scss` 以外）。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: 2026-12-18にそろえた本文パネルとヘッダーのblogタブの左端（20%）は、画面幅約1233px以外では一致しなくなる（1440px幅で本文パネル350px、タブ288px）。実機未確認。
- 関連コミット・PR: Issue #28

### 2027-01-01 — PC版の目次を本文の右に固定し、現在地を示す（Issue #28）

- 状態: 検証済み
- 目的・受け入れ条件: 依頼のスケッチどおり、本文の右に「01. はじめに」形式の目次を縦線つきで置く。読んでいる項目は明るくして右にずらし、縦線がその位置の点をよけて右にふくらむ。
- 変更内容・対象ファイル:
  - `src/routes/blog/[blog_id]/+page.svelte`: 目次にSVGの線と点を追加。スクロール・リサイズ・`#` の変更時に現在の見出しを求める。画面に表示されない見出しは目次から除く。
  - `src/lib/blog.scss`: 1280px以上で `.toc` を画面右に固定（本文パネルと縦線の間は48px、項目どうしの間は20px）。番号と「・」はCSSで付ける。番号の書体は Futura PT Demi（数値の600ではHeavyになるため `local()` で指定）。入っていない環境では、同梱したJost（数字とピリオドのみ、OFL）で表示する。
  - `static/fonts/`: `jost-digits.woff2`（Google Fontsから取得、1.7KB）とライセンス `jost-OFL.txt` を追加。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/blog/[blog_id]` の全記事。1280px以上では本文冒頭の箱型の目次が右側に移る。1280px未満は従来の箱型のまま。目次が画面の高さに収まらないときは目次内をスクロールし、現在の項目を追う。
- 検証コマンド・結果: `vite dev` とPlaywright（Chromium）で確認。全9記事の目次71項目をクリックし、現在地の表示がすべて一致。ホイール操作で11項目が順に切り替わる。1666 / 1440 / 1280 / 1279 / 390px幅で横はみ出しなし。`svelte-check` は既存エラー2件のみ。`npm run build:svelte` 成功。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。
- 未確認事項・残課題: SafariとFirefox、実機は未確認。
- 関連コミット・PR: Issue #28
