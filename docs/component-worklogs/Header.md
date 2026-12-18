# Header の作業記録

## 対象

- ソース: `src/lib/components/Header.svelte`
- 使用route: `/`、`/blog`、`/works`、`/photo`、`/blog/[blog_id]`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID                     | Visual component ID | セレクタ                    |
| ---------------------------- | ------------------- | --------------------------- |
| `home`                       | `header`            | `[data-visual-id="header"]` |
| `blog`                       | `header`            | `[data-visual-id="header"]` |
| `works`                      | `header`            | `[data-visual-id="header"]` |
| `photo`                      | `header`            | `[data-visual-id="header"]` |
| `blog-Claude_Vibe`           | `header`            | `[data-visual-id="header"]` |
| `blog-drive_my_car`          | `header`            | `[data-visual-id="header"]` |
| `blog-JBLT450bt01`           | `header`            | `[data-visual-id="header"]` |
| `blog-LimiT`                 | `header`            | `[data-visual-id="header"]` |
| `blog-LogicoolSignatureM750` | `header`           | `[data-visual-id="header"]` |
| `blog-onnnanoinai-otokotati` | `header`            | `[data-visual-id="header"]` |
| `blog-PignosePGB100`         | `header`            | `[data-visual-id="header"]` |
| `blog-TestBlog1`             | `header`            | `[data-visual-id="header"]` |

```powershell
npm run visual -- --grep 'component:(header)$'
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

### 2026-12-08 — サイトのキーカラーを統一する（Issue #11）

- 状態: 検証済み
- 目的・受け入れ条件: 配色を共通のCSS変数にまとめ、黒地（`--color-ink` #1b1b1b）・生成り白（`--color-paper` #f4efe6）・キーのオレンジ（`--color-key` #e16d00、ブログ記事の太字と同じ色）・差し色の朱（`--color-accent` #e8452c）に揃える。変数は `src/app.html` の `:root` で定義。
- 変更内容・対象ファイル: `Header.svelte` の背景と文字を変数化し、ナビリンクのホバー・フォーカスとフォーカス枠をキーのオレンジに。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: ヘッダーを使う全ページ（`/`、`/blog`、`/works`、`/photo`、`/blog/[blog_id]`）。文字が白から生成り白に変わる。
- 検証コマンド・結果: `npm run check` は既存エラー2件（clickToCopy）のみ。`npm run build` 成功。`vite preview` とPlaywrightで `/blog`・`/works` のヘッダー背景 rgb(27,27,27)、文字 rgb(244,239,230)、ナビのホバー rgb(255,184,0)（キーを黄にしていた時点の値。後でオレンジ #e16d00 に変更） を確認。
- Visual Diffの確認・baseline更新の有無: OS更新に合わせ `.visual/environment.json` を再採取し、変更前のコードでbaselineを生成（101件成功、`page:home` の `component:awards` は要素が表示されず失敗）。変更後の比較は100件成功・2件失敗。失敗は `component:awards` と `component:profile` で、profileは変更前のコードでも失敗する（カバー写真の読み込み有無の差）。白→生成り白の差はPlaywrightの色差しきい値（既定0.2）未満のため画像比較では検出されない。ホバー・フォーカス状態はVisual対象外で、計算済みスタイルで確認。baseline更新なし。
- 未確認事項・残課題: 写真ページの白背景・写真モーダル・BlogDashboardのgrayは対象外のまま。実機未確認。
- 関連コミット・PR: Issue #11（未コミット）

### 2026-12-18 — タブのテキストの左にアイコンを付ける（Issue #18）

- 状態: 実装
- 目的・受け入れ条件: blog / works / photo の各タブで、テキストの左に内容を表すアイコンを出す。色はキーカラーのルールに従い、ホバー・フォーカス時は文字と一緒にオレンジになる。
- 変更内容・対象ファイル: `Header.svelte` にインラインSVGを追加（blog=ペン、works=コードの山括弧 `< >`、photo=カメラ）。線は `currentColor` で文字色に追従し、`aria-hidden` でスクリーンリーダーには読ませない。リンクを `display: flex` にしてアイコンと文字を6pxの間隔で並べた。アイコン用ライブラリは追加していない。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: ヘッダーを使う全ページ。ホームのロゴボタンは変更なし。
- 検証コマンド・結果: `npm run check` は既存エラー2件（clickToCopy）のみで、Headerの警告はロゴの `alt` 欠落（既存）だけ。`vite dev` とPlaywrightで `/blog` のヘッダーを撮影し、アイコンが文字の左に並ぶこと、photoにホバーするとアイコンと文字がオレンジになることを目視確認。
- Visual Diffの確認・baseline更新の有無: このworktreeには `.visual/baselines` が無く、`npm run visual -- --grep 'component:header$'` は全件「snapshot doesn't exist」で失敗した。比較はできておらず、baselineも作っていない。
- 未確認事項・残課題: アクティブなタブの表示（Issueのメモ）は未対応。モバイル幅と実機は未確認。
- 関連コミット・PR: Issue #18（未コミット）
