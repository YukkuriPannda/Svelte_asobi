# BlogLines

- ソース: `src/lib/components/BlogLines.svelte`
- 使用ページ: `/blog`（`BlogDashboard` の中）
- Visual対象: `page:blog`

## 作業記録

### 2027-01-02 — 線・円・ドットの描画を1枚のcanvasにまとめる

- 状態: 検証済み
- 目的・受け入れ条件: 依頼「半径を5pxに スマホだとカクつくのどうにかして」。見た目を変えずに、スクロール中の処理を軽くする。
- 原因: スマホ相当の幅（390px・3倍解像度・GPUなし）でトレースを取ると、カードごとのドット用canvasにかかる `filter: blur(1px)` の合成が最も重く、次が一覧の長さのSVGとマスクの描き直しだった。
- 変更内容・対象ファイル:
  - `src/lib/components/BlogLines.svelte`（新規）: 画面の高さの1.5倍・線の届く幅だけのcanvasを1枚置き、スクロールのたびに位置を動かして描く。ドットは、ぼけた粒の絵を8段階作り置きして並べる。線は交点の周りを飛ばして引く（マスクなし）。線の速さ・ずれ・円の半径・ドットの範囲などの定数もここにある。
  - `BlogDashboard.svelte`・`BlogPanel.svelte`・`DotBlurBackground.svelte`: カードからドットの候補を集めて渡す形に変更。`src/lib/verticalCurve.ts` はSVGのpathを返さなくした。
- 検証コマンド・結果: 同じ条件で、1フレームあたりの処理の合計が 13.6ms → 7.9ms（合成 5.0 → 1.6ms、ラスタライズ 3.7 → 1.7ms、メインスレッド 4.0 → 4.2ms）。390 / 800 / 1440px幅、上から下までのスクロール、幅の変更、記事からの戻り、「動きを減らす」設定で、線の途切れと横はみ出しがないことを確認。`npm run check` は既存エラー2件のみ。`npm run build:svelte` 成功。
- Visual Diffの確認・baseline更新の有無: このworktreeにはbaselineが無いため未実施。canvasは画面の近くだけを描くので、`fullPage` の撮影では下の方の線とドットが写らない。
- 未確認事項・残課題: 実機での滑らかさ。線はスクロールと違う速さで動くため、JavaScriptで追いかける分、速いスクロールでは1フレームほど遅れることがある。Safari、Firefoxは未確認。
- 関連コミット・PR: 未コミット
