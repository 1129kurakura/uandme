# u&me 公式サイト

学生団体 u&me の公式サイトです。

**公開URL：https://1129kurakura.github.io/uandme/**

HTML / CSS / JavaScript だけでできています。ビルドは不要です。

## 編集したあと、公開サイトに反映する

Finder で **`サイトを更新.command` をダブルクリック**します。
何を変えたかをひとこと入力（空のままでも可）すると、GitHub に送られ、1〜2分で公開サイトに反映されます。

- 初回に「開発元を確認できない」と出たら、右クリック →「開く」
- `site-data.js` に書き間違いがあるときは、送る前に止まって場所を教えてくれます

## 手元で見る

```bash
python3 -m http.server 4196
```

→ http://localhost:4196/ を開く（止めるときは Ctrl+C）。

## ファイルの場所

```
index.html              トップページ
members.html            メンバー紹介
products/
  yumelist.html         ゆめリスの特設ページ
  furatto.html          ふらっとの特設ページ
  city3d.html           都市3Dマップの特設ページ
assets/
  js/site-data.js       ★ 連絡先・メンバー・活動・プロダクト一覧（よく直すのはここ）
  js/site.js            ヘッダー・フッターなど共通の動き（ふだんは触らない）
  css/base.css          色・文字・余白の決まり、共通の部品
  css/pages.css         ページごとの見た目
  img/                  画像
```

## よくある編集

### お問い合わせ先を入れる（「準備中」を消す）

`assets/js/site-data.js` の `contact` に、連絡先を1つ以上入れます。
3つとも空のあいだは、ボタンを押すと「準備中」と表示されます。

```js
contact: {
  email: 'hello@example.com',
  x: 'https://x.com/アカウント名',
  form: '',
},
```

### メンバーを増やす

`assets/js/site-data.js` の `members` に、`{ ... }` を1つコピーして足します。
写真は `assets/img/` に置き、`photo: 'assets/img/ファイル名.jpg'` と書きます（正方形がきれいに出ます）。

### 活動を足す

`assets/js/site-data.js` の `news` のいちばん上に1行足します。

### 文章を直す

各ページの `.html` を開いて、日本語の文をそのまま書き換えます。
プロダクトのページは「課題 → 解決案 → 仕組み → これからの展望」の順で、
それぞれ「結論 → 理由 → 具体例 → 結論」の短い段落で書いています。

### プロダクトを増やす

1. `products/furatto.html` をコピーして、新しい名前で保存する（例：`products/newapp.html`）
2. 中の文章・画像・`<main class="tone-furatto">`・`data-other-products="furatto"` を書き換える
3. `assets/js/site-data.js` の `products` に `{ ... }` を1つ足す（`page` に 1. のファイル名）

トップページの一覧、フッター、各ページ下の「ほかのプロダクト」に自動で出ます。

### 都市3Dマップのデモを公開したら

`products/city3d.html` の「デモは準備中」の近くにあるコメントの手順どおりに、ボタンを差し替えます。

### オープニング（ロゴを描く → フェードイン）

トップページを、ブラウザを開いてから最初に見たときだけ流れます（クリックやキー操作で飛ばせます）。
もう一度見たいときは、新しいタブかウィンドウで開き直します。

- 速さを変える：`assets/css/intro.css` の `--intro-speed`（1 が標準、1.5 でゆっくり、0.7 で速く）
- やめる：`index.html` の1行目付近 `<html lang="ja" data-intro>` から ` data-intro` を消す

### 色を変える

`assets/css/base.css` のいちばん上（`:root`）にある色の値を直します。

## 画像について

画面写真は WebP 形式です。差し替えるときは同じファイル名で上書きすれば、そのまま反映されます。
PNG から作る場合：

```bash
cwebp -q 82 元の画像.png -o assets/img/名前.webp
```

## 使っているもの

フォント：Noto Sans JP、Bricolage Grotesque（Google Fonts）

© 2026 u&me

## Google 検索に載せる

- 各ページの `<head>` に、検索とSNS共有のための情報（`canonical`、`og:*`、`twitter:card`）が入っています。ページを増やしたら、ほかのページをまねて同じ行を入れ、`sitemap.xml` にもURLを1行足します。
- SNSで共有したときの画像は `assets/img/og.png`（1200×630）です。
- Google Search Console（https://search.google.com/search-console ）で「URL プレフィックス」に `https://1129kurakura.github.io/uandme/` を登録し、確認方法で「HTML タグ」を選ぶと `<meta name="google-site-verification" content="…">` が出ます。それを `index.html` の `<head>` に貼って公開し、確認ボタンを押します。そのあと「サイトマップ」に `sitemap.xml` を送信します。
