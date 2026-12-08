# route-home の作業記録

## 対象

- ソース: `src/routes/+page.svelte`
- 使用route: `/`

## Visual検証

ページ全体は `page:home` の `full-page` で検証する。ページ内の主要コンポーネントは `Header` / `App` の記録を参照。

```powershell
npm run visual -- --grep 'page:home '
```

## 記録の書き方

変更内容はこのファイルに一度だけ記録し、影響したページ・props・表示状態を併記する。新しい記録は末尾へ追記する。関連コミット欄はコミット後に記入する。

## 作業履歴

### 2026-12-08 — カバー画像を写真からランダムに表示

- 状態: 実装・一部検証済み
- 目的・受け入れ条件: Issue #6（リロードごとに写真から背景を選ぶ。ビルド後もランダム。初回に背景が空になる時間が目立たない）。
- 決定事項（ユーザー回答）:
  - 候補は全写真（`img_path` があるもの）。全写真が `draft: true` で、サイト内に draft で絞り込む箇所がないため、写真ギャラリーと同じ扱いにした。
  - 画像は当初元画像の `img_path` を使ったが、その後カバー用の画像を生成する方針に変更した（後述）。
  - 切り替えは暗い背景（`#111`）からのフェードイン（0.8秒）。固定画像 `IMG_2280_Original.jpeg` の参照はやめた（ファイルは `static/` に残置）。
  - ビジュアルテストは既存のシード固定（`Math.random` 差し替え）で毎回同じ写真を選ばせる。
- 変更内容・対象ファイル:
  - `src/routes/+page.svelte`。CSS の背景 `url()` をやめ、`onMount` で選んだ写真を `<img class="cover">`（`object-fit: cover`）として表示する。`<img>` にしたのは、読み込み完了でフェードインするためと、ビジュアルテストの画像読み込み待ちと壊れた画像の検出を効かせるため。明るい写真でも白い文字が読めるよう `filter: brightness(0.55)` をかけた。
  - カバー用画像: `scripts/photo-thumbnails.mjs` に `cover` プリセット（長辺1920px・WebP品質75・`static/photo-cover/`）を追加した。`package.json` に `photos:cover` / `check:photo-cover` を追加し、`build` / `build:svelte` でcheckする。`src/lib/photo-thumbnails.ts` に `photoCoverUrl()` を追加した。元画像は0.4〜15.8MBあり、生成後は88〜315KB。
  - `tests/visual/visual.spec.ts` の壊れた画像の検出対象に `/photo-cover/` を追加した。
  - `docs/photo-thumbnails.md` に写真追加時の手順を追記した。
- props・依存コンポーネントへの影響: なし（`Header` / `App` は変更なし）。
- 影響するページ・表示バリエーション: `/` のみ。
- 検証コマンド・結果:
  - `npm run check`: エラー2件はいずれも既存の `src/routes/photo/+page.svelte` のもの（今回の変更による新規エラーは0件）。
  - `npm run build`: 成功。
  - `npm run photos:cover` / `npm run check:photo-cover` / `npm run check:photo-thumbnails`: 成功（既存サムネイルのcheckも通過）。
  - `vite preview` ＋ Playwright Chromium（1440×900）で6回リロード: `/photo-cover/` から6種類が選ばれ、全回でフェードイン完了（opacity 1）を確認。ファイル名に空白を含む `ugoki_houkou01 copy` も200で表示。明るい写真・暗い写真で文字が読めることを目視確認。
  - `npm run visual -- --grep 'page:home '`: 環境固定チェック（`osRelease 10.0.26200` と `fontsSha256` が現環境と不一致）のため未完走。
- Visual Diffの確認・baseline更新の有無: 未実施（baseline未更新）。
- 未確認事項・残課題: 環境の再採取後に `page:home` の baseline 更新が必要。縦長写真（幅1280px）は1440px幅の画面ではわずかに拡大される。縦長写真を横長画面で `cover` 表示したときの切り抜かれ方は2枚しか見ていない。実機モバイルは未確認。
- 関連コミット・PR: Issue #6（未コミット）

### 2026-12-08 — ホームを下にスクロールできないようにする

- 状態: 実装・検証済み（ローカル）
- 目的・受け入れ条件: `/` で下方向にスクロールできないこと。
- 原因: `App` のルート `.Body` が `height: 100%`（= `.home` の100vh）で、その上に `Header` が積まれるため、ページがヘッダーの高さ分（1440×900で140px）はみ出していた。今回の変更以前からある挙動。
- 変更内容・対象ファイル: `src/routes/+page.svelte` の `.home` を縦flexにし、`App` を残りの高さに収めた。高さはモバイルのアドレスバーを考慮して `100dvh`（未対応ブラウザは `100vh`）にし、低い画面で中身が収まらない場合に備えて `overflow: hidden` を付けた。
- props・依存コンポーネントへの影響: `App.svelte` は変更なし（使用箇所は `/` のみ）。
- 影響するページ・表示バリエーション: `/` のみ。
- 検証コマンド・結果:
  - 開発サーバー＋Playwright Chromiumで `scrollHeight` と表示領域の高さを比較: 1440×900、390×844、375×600 のすべてで一致（修正前は 1040/900、984/844、605/600）。
  - `npm run check`: 既存エラー2件（`src/routes/photo/+page.svelte`）のみ。
- Visual Diffの確認・baseline更新の有無: 環境不一致のため未実施。
- 未確認事項・残課題: 375×600 程度の低い画面では、下端の「Tweets by Rhoknov」が切れる。iOS Safari の実機は未確認。
- 関連コミット・PR: Issue #6（未コミット）

### 2026-12-08 — サイトのキーカラーを統一する（Issue #11）

- 状態: 検証済み
- 目的・受け入れ条件: 配色を共通のCSS変数にまとめ、黒地（`--color-ink` #1b1b1b）・生成り白（`--color-paper` #f4efe6）・キーのオレンジ（`--color-key` #e16d00、ブログ記事の太字と同じ色）・差し色の朱（`--color-accent` #e8452c）に揃える。変数は `src/app.html` の `:root` で定義。
- 変更内容・対象ファイル: `src/routes/+page.svelte` の地を #111 から `--color-ink`、文字を生成り白に。
- props・依存コンポーネントへの影響: propsの変更なし。
- 影響するページ・表示バリエーション: `/`。地はカバー写真の下なので読み込み前にわずかに明るくなる。
- 検証コマンド・結果: `npm run check` は既存エラー2件（clickToCopy）のみ。`npm run build` 成功。`vite preview` とPlaywrightで `/blog`・`/works` のヘッダー背景 rgb(27,27,27)、文字 rgb(244,239,230)、ナビのホバー rgb(255,184,0)（キーを黄にしていた時点の値。後でオレンジ #e16d00 に変更） を確認。
- Visual Diffの確認・baseline更新の有無: OS更新に合わせ `.visual/environment.json` を再採取し、変更前のコードでbaselineを生成（101件成功、`page:home` の `component:awards` は要素が表示されず失敗）。変更後の比較は100件成功・2件失敗。失敗は `component:awards` と `component:profile` で、profileは変更前のコードでも失敗する（カバー写真の読み込み有無の差）。白→生成り白の差はPlaywrightの色差しきい値（既定0.2）未満のため画像比較では検出されない。ホバー・フォーカス状態はVisual対象外で、計算済みスタイルで確認。baseline更新なし。
- 未確認事項・残課題: 写真ページの白背景・写真モーダル・BlogDashboardのgrayは対象外のまま。実機未確認。
- 関連コミット・PR: Issue #11（未コミット）
