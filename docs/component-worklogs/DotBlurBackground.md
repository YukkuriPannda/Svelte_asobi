# DotBlurBackground

- ソース: `src/lib/components/DotBlurBackground.svelte`
- 使用ページ: `/blog`（`BlogPanel` の背景）
- Visual対象: `page:blog` の `card-*`

## 作業記録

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
