# App の作業記録

## 対象

- ソース: `src/lib/components/App.svelte`
- 使用route: `/`

## Visual検証

同じコンポーネントの表示バリエーションを以下のページで検証する。

| ページID | Visual component ID | セレクタ       |
| -------- | ------------------- | -------------- |
| `home`   | `profile`           | `.RhoknovLogo` |
| `home`   | `awards`            | `.Awards`      |

```powershell
npm run visual -- --grep 'component:(profile|awards)$'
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

### 2026-12-08 — ホーム紹介文の折り返し（Issue #4-1）

- 状態: 実装
- 目的・受け入れ条件: 390px幅でページが632pxになる横スクロールを解消する。
- 変更内容・対象ファイル: `src/lib/components/App.svelte`: `.RhoknovLogo p` の `white-space: nowrap` を削除し左右20pxの余白を追加。Twitter埋め込みの `iframe` に `max-width: 100%`。
- props・依存コンポーネントへの影響: propsなし。
- 影響するページ・表示バリエーション: `/`（主に狭い画面。デスクトップは1行に収まる想定）
- 検証コマンド・結果: `npm run check` は既存の2件（`clickToCopy.ts` の暗黙any）のみで今回の追加エラーなし。dev サーバーに Playwright（Chromium・390×844）で `/`・`/blog`・`/works`・`/photo`・`/photo/gakusou`（Android UA / 通常UA）を開き、全ページで `scrollWidth` 390、画面外へはみ出す要素なしを確認。スクリーンショットを目視。
- Visual Diffの確認・baseline更新の有無: `npm run visual` は `.visual/environment.json` の環境不一致（OS 10.0.26300・フォントハッシュ変更）で比較前に停止し未実施。baseline更新なし。
- 未確認事項・残課題: デスクトップ表示の差分は Visual 未実施のため未確認。外部スクリプト読込時の Twitter 埋め込み幅は未確認。実機・Safari未確認。
- 関連コミット・PR: Issue #4

### 2026-12-08 — X（Twitter）タイムライン埋め込みを削除

- 状態: 実装・検証済み（ローカル）
- 目的・受け入れ条件: ホームから「Tweets by Rhoknov」（タイムライン埋め込み）を消す。
- 変更内容・対象ファイル: `src/lib/components/App.svelte` から `.timeline`（`twitter-timeline` のリンクと `platform.twitter.com/widgets.js`）と関連スタイルを削除した。プロフィールの X アイコンのリンクは残した。`.visual/manifest.json` と `.visual/setup.mjs` から Visual 対象 `timeline` を削除した。
- props・依存コンポーネントへの影響: なし。
- 影響するページ・表示バリエーション: `/`。
- 検証コマンド・結果: `npm run check` は既存エラー2件（`src/routes/photo/+page.svelte`）のみ。開発サーバー＋Playwright Chromiumで「Tweets by Rhoknov」と `twitter-timeline` が無いこと、1440×900・390×844・375×600 でスクロールが発生しないことを確認。
- Visual Diffの確認・baseline更新の有無: 環境不一致のため未実施。このワークツリーに `home/timeline.png` の baseline はない。
- 未確認事項・残課題: なし。
- 関連コミット・PR: Issue #6 の作業中（未コミット）
