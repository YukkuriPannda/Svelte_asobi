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
