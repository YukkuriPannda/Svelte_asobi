# 写真ギャラリー用サムネイル

`/photo` のタイルは `static/photo-thumbnails/` に置いたWebPを読み込む。元写真は `img.rhoknov.net` に残り、写真詳細を開いたときだけ元の `img_path` を読み込む。Cloudflareの画像変換設定やキーは使わない。

## 新しい写真を追加するとき

1. `content/photos/<id>.md` に公開する写真の `img_path` を追加する。
2. 生成対象を確定するため、その写真MarkdownだけをGitに追加する: `git add content/photos/<id>.md`。
3. `npm run photos:thumbnails` と `npm run photos:cover` を実行する。
4. `npm run check:photo-thumbnails`、`npm run check:photo-cover`、`npm run build:svelte` を実行する。
5. Markdownと対応する `static/photo-thumbnails/`・`static/photo-cover/` のWebP、各 `manifest.json` を一緒にレビューする。

生成器は `git ls-files content/photos/*.md` が返す追跡済みMarkdownだけを対象にする。通常のbuildではネットから写真をダウンロードしない。サムネイルは幅768px以下、縦横比を維持して拡大せず、EXIFの向きを適用し、WebP品質80で保存する。元画像は変更しない。

`npm run check:photo-thumbnails` はGitで追跡された各写真のIDと `img_path` をmanifestと照合し、ファイル不足や古いIDを検出する。Cloudflare Pagesのbuild環境でもGitコマンドを使うため、ソースcheckoutが必要。`npm run build` はMarkdown全体をJSON化するので、未追跡のローカル写真がある作業ツリーではその写真を含みうる。公開buildはclean checkoutで行い、ローカルではまず `npm run build:svelte` でSvelte側だけ確認する。サムネイル読み込みに失敗したタイルは、元画像へ切り替えずエラー表示を出す。

## ホームのカバー画像

ホーム（`/`）の背景は `static/photo-cover/` のWebPからランダムに1枚を表示する。同じ生成器（`scripts/photo-thumbnails.mjs` の `cover` プリセット）で作り、長辺1920px以下・WebP品質75で保存する。`npm run build` / `build:svelte` は `check:photo-cover` でmanifestを照合するため、写真を追加したら `npm run photos:cover` も実行する。

## ブログ一覧のカード背景

`/blog` のカードの背景にはサムネイルのドットを敷く。ドットは `static/blog-thumbnails/` のWebP（長辺480px以下・品質75）から描く。同じ生成器の `blog` プリセットで、記事の `thumnail_path`（http(s) か、`/Works/…` のような `static/` の画像）から作る。`thumnail_path` のない記事は対象外で、カードは単色になる。

記事を追加したとき、または `thumnail_path` を変えたときは、記事を `git add` してから `npm run blog:thumbnails` を実行し、WebPと `manifest.json` を一緒にコミットする。`npm run build` / `build:svelte` は `check:blog-thumbnails` で照合し、不足があれば失敗する。
