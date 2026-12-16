# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 設計方針

- **原則、各 `index.html` は作成後触らない。** 後から変わりうる文面やデータは `parts/`（読み込み用の部品）や `assets/data/`（JSON）に置き、JavaScriptで読み込んで表示する（例：`parts/instagram.txt`、`parts/ninyou-shikaku.html`、`assets/data/jobs.json`）。

## サイト概要

放課後等デイサービス「ハピネスキッズ」（高知市）の公式Webサイト。GitHub Pages で静的ホスティング。ビルドツール・パッケージマネージャー・テストフレームワークは一切なし。

**運営会社：** 合同会社足人
**公開URL：** `https://happiness-kids.net/`（独自ドメイン移行済み、2026-07-19）
**旧URL：** `https://happiness-kids.github.io/`（`happiness-kids.net` へ自動301リダイレクト。CNAMEファイルにより維持）

独自ドメインへの移行は完了済み。DNS設定・GitHub Pages設定・OGP/canonical書き換え・Search Console・旧Google Sitesの後始末等、移行の詳細な経緯と現在の状態は [docs/domain-migration-runbook.md](docs/domain-migration-runbook.md) を参照。

## CSS設計ルール（common.css v4）

`assets/css/common.css` がサイト全体のスタイルを管理。以下のセクション構成を維持すること：

| セクション番号 | 用途 |
|---|---|
| 01 Base / Reset | 全体基本設定・カラー／スペーシング変数 |
| 02 Layout | header・footer・container |
| 03 Components | 再利用UIコンポーネント（button-link、card-section等） |
| 04 Utilities | 汎用クラス（将来拡張用） |
| 05 Page - index | トップページ専用スタイル |
| 06 Page - about | 施設紹介ページ専用スタイル |
| 07 Page - contact | お問い合わせページ専用スタイル |
| 08 Page - disclosure | 情報公開ページ専用スタイル |
| 09 Page - recruit | 採用情報ページ・求人詳細ページ専用スタイル |

**保守ルール：**
- 新しいUIは「03 Components」へ追加
- ページ固有スタイルは対応番号のセクションへ追加
- 余白は `:root` 変数（`--space-section`、`--space-card`、`--space-gap`、`--space-small`）を使用
- 色・角丸は直接書かず変数を使用（`--main-color`、`--accent-color`、`--radius-card`、`--radius-large` 等）

## CSS適用対象ページとスタンドアロンページ

`common.css` を読み込むページ：`index.html`、`about/index.html`、`contact/index.html`、`disclosure/index.html`、`recruit/index.html`、`recruit/interview.html`（スタッフインタビュー、手書き）、`recruit/job-*.html`（GitHub Actionsが自動生成する求人詳細ページ）

スタンドアロンCSS（`<style>` タグ内に独自スタイルを持つ）：`tools/job-generator.html`

## 求人情報（recruit）の仕組み

`assets/data/jobs.json` が求人一覧・詳細ページ共通の唯一のデータソース。`assets/js/jobs.js` が一覧ページ用に読み込み、`assets/js/job-html-template.js`（ブラウザの`tools/job-generator.html`とNode.jsの`scripts/regenerate-pages.js`の両方から共有）が詳細ページ（`recruit/job-*.html`）を生成する。`assets/data/jobs.json`または`assets/data/profile.json`がmainにpushされると`.github/workflows/regenerate-job-pages.yml`が自動的に詳細ページを再生成・commitする。詳しくは `recruit/recruit.md` を参照。

**共通プロフィールと description（2026-07-20〜）：**
- `assets/data/profile.json` が「共通プロフィール」（会社名・住所・電話・メール・担当者・施設形態・定員・スタッフ構成・設立・営業日・送迎、および 職場の特徴/福利厚生/研修/選考フロー の共通初期値）の唯一の管理点。従来テンプレートにハードコードしていた会社情報もここへ移設済み。`job-generator.html`の「共通プロフィール」タブで編集・アップロードする。
- `job-html-template.js` の `buildSections(v, profile)` が**出力順序と内容を1か所で定義**し、①JobPostingの`description`（Googleしごと検索の詳細パネル用の長文求人票）と②表示ページのHTML本文、の**2出力を同じデータから生成**する（単一ソース・2出力）。`description`はもう`metaDesc`の使い回しではない。
- 求人フォームは、必須以外の各項目をチェックボックスで「記載する/しない」選択できる。職場の特徴・福利厚生・研修・選考フローは共通プロフィールを既定値とし、求人ごとに`<key>Override`で上書き可能（「共通に戻す」ボタンあり）。
- 給与は「基本給（min/max）＋昇給・賞与＋諸手当（自由記述）」に分割。旧`salaryNote`は`raiseBonus`として後方互換で読まれる。
- 設計・決定の経緯は [docs/job-posting-description-spec.md](docs/job-posting-description-spec.md) 第7章を参照。
- ハローワーク入力用テキスト生成タブ（旧`renderHw`）は廃止済み（「共通プロフィール」タブに置換）。

**canonical と OGP（2026-07-28〜）：**
- `job-html-template.js` 冒頭の `SITE_ORIGIN`（`https://happiness-kids.net`）が**サイトの正規ドメインの唯一の定義点**。canonical・og:url・og:image はすべてここから組み立てられるため、新規求人ページを作れば自動で正しいURLが入る。**個々のHTMLに手書きしないこと。**
- 自己参照 canonical は Google に「正規URLは happiness-kids.net 側」と伝えるためのもの（旧 `happiness-kids.github.io` が重複インデックスされていた問題への対応）。掲載終了ページでも `noindex` と併せて出力する。
- og:url は canonical と必ず同一URLにする。ズレると SNS 共有時とクロール時で別ページ扱いになる。

**掲載終了求人の扱い（2026-07-14〜）：**
- `scripts/regenerate-pages.js` は、掲載終了日を過ぎた求人でも `jobs.json` にエントリが残っている限りページを再生成し続ける（`noindex` を付与し、JobPosting構造化データは出力しない）。
- `jobs.json` からエントリが削除された場合のみ、対応する `recruit/job-*.html`（自動生成マーカー付きのファイルのみ）を削除する。
- ワークフローは jobs.json の変更時に加え、毎日0時（UTC）にも実行される（掲載終了日の到来だけでページを更新するため）。
- **この日次cronについての判断（2026-07-14）：** GitHub Actionsの`schedule`トリガーは、リポジトリに一定期間（目安90日）pushがないと自動的に無効化されることがある。無効化された場合、実質的に「jobs.json更新時のみ再生成」という状態に戻るだけであり、これは壊れているのではなく安全に降格しているだけと判断した。理由：GoogleのJobPosting構造化データは`validThrough`を見て自動的にしごと検索から除外するため、日次cronが止まっていても実害（しごと検索への表示継続）は起きない。そのため、`workflow_dispatch`（手動実行ボタン）やリマインダー通知の追加は不要と判断し、見送った。

**今後の実装予定：求人データのアーカイブ機構（未着手）**

現状、`tools/job-generator.html` の「削除」操作は `jobs.json` からエントリを完全に消す。掲載終了後にエントリを消すと、そのHTMLページも（上記の仕組みにより）削除され、過去の求人内容を参照する手段がなくなる。

今後、以下の方針で仕組みを作る予定（設計・実装は別途行う）：
- 掲載終了・削除された求人のデータは、サイト上には表示しない（一覧にも出さない・HTMLも公開しない）が、**運営者が後から参照・再利用できる形で保持**しておく（例：`jobs.json`とは別にアーカイブ用のJSONを設ける、または`jobs.json`内にアーカイブフラグを持たせる等）。
- 目的は、以前と同じ・似た求人を再度掲載する際に、過去の記載内容（仕事内容・給与・条件文言など）をコピー可能にすること。
- この方針が固まるまでは、運営者は掲載終了した求人エントリを `jobs.json` から安易に削除しないよう注意する（削除するとページも消え、参照できなくなるため）。

## 採用ページの構成（2026-12-03〜）

`recruit/index.html` は「ヒーロー（キャッチフレーズ）→ スタッフインタビューのカード2枚 → イントロ → 求人一覧（`#jobs`）」の順。カードは `recruit/interview.html` の各記事（`#hoikushi`、`#jidoushidouin`）へリンクする。
- **スタッフの氏名・イニシャルは載せない**（運営者の方針）。職種と入社年だけを表示する。
- 写真は `assets/images/interview/hoikushi.jpg`・`jidoushidouin.jpg`（採用ページのカードとインタビューページで共用、4:3にトリミング表示）。**ファイル名に氏名を入れない。** 公開前に位置情報などのメタデータ（EXIF/XMP）を除去する。ファイルが無いときは空の枠になる。
- **児童指導員任用資格の説明カード（2026-12-07〜）**：文面は `parts/ninyou-shikaku.html` だけで管理する（**index.htmlには書かない**）。jobs.json で `showNinyou: true` の求人がある時だけ、`jobs.js` がこの文面を読み込んで説明カード（`<dialog>`、右上の×と下の「閉じる」付き）を組み立て、その求人に「児童指導員任用資格とは？」ボタンを付ける。`showNinyou` は job-generator の基本情報のチェックボックスで設定する（職種名での自動判定はしない＝運営者判断。児童指導員の求人が複数並ぶ時は一番上の1件だけで良い）。条件は「児童福祉施設の設備及び運営に関する基準」第43条に基づく。**古い厚労省PDF（2014年資料）は現行条文と食い違うため案内先にしない**。法改正時はカードの文面を直す。

## Instagramセクションの仕組み

`about/index.html` の Instagram表示は以下の構成：

- `parts/instagram.txt` — Instagram公式の埋め込みHTMLを1件のみ記載して更新する
- `assets/js/instagram.js` — `DOMContentLoaded` 時に `parts/instagram.txt` をfetchし `#instagram-embed` に挿入。`<script>` タグは自動除去してから `embed.js` を動的ロードする
- `instagram.txt` が空（または空白のみ）の場合は `.about-instagram` セクション自体を削除して非表示

Instagram投稿を更新する際は `parts/instagram.txt` の内容を差し替えるだけでよい。

## 電話番号について

サイト内に2つの電話番号が存在するが、どちらも正しい。

- `088-802-1380` — 事業所（ハピネスキッズ）の電話番号
- `088-824-8810` — 法人代表（合同会社足人）の電話番号

## disclosure ページの仕組み

`disclosure/index.html` は `disclosure/files.json` を JavaScript で読み込んでPDFリンクを自動生成する。HTMLは触らずに運用できる。

**PDFを追加するときの手順：**
1. `disclosure/` に PDF ファイルを追加（`disclosure/index.html` と同じ階層）
2. `disclosure/files.json` にエントリを追記

```json
[
  { "title": "資料タイトル", "file": "filename.pdf" }
]
```

## 現在の懸念点（未対応・要検討）

サイト全体レビュー（2026-07-14）で見つかった問題のうち、優先度が高い3点（求人掲載開始日のタイムゾーンずれ／掲載終了後も求人詳細ページが残る問題／recruit/index.htmlのメタ情報欠落）は対応済み。あわせて手間の少ない改善（favicon追加・アイコンパス統一・mailto件名エンコード修正・iframe title追加・全角数字統一・死んだCSS削除・`recruit/index1.html`削除）も同日対応済み。以下は残りの未対応事項。

- **Instagramの「続きを読む」ボタンに競合状態（レースコンディション）がある**
  `assets/js/instagram.js` は埋め込み挿入の800ms後に一度だけ高さを判定し、低ければボタンを非表示にする。Instagramのembed.jsの描画が800msより遅い場合（遅い回線など）、判定時点ではまだ高さが低い→ボタンが消される→その後コンテンツが300pxを超えて伸びる、という順序になると、**下部がフェードで隠れたまま展開手段がなくなる**。修正案：`ResizeObserver` でプレビュー内の高さ変化を監視して判定し直す。

- **`recruit/index.html` 冒頭のHTMLコメントが古い**
  「index2.html」「完成・テスト後に index.html と差し替える」という下書き時代のコメントが残っている。実態（このファイルが本番）に合わせて書き換えるべき。

- **`recruit/googleee3cadb9d04adf36.html`（Search Console確認ファイル）が `/recruit/` 配下にある**
  サイト全体でプロパティ登録しているなら、本来はルート直下に置くべき。登録単位を要確認。

- **`tools/job-generator.html`（求人管理ツール）が公開サイト上に存在する**
  `https://happiness-kids.github.io/tools/job-generator.html` として誰でも閲覧でき、管理画面の存在・操作方法・リポジトリ構成が外部に晒される。また GitHub Personal Access Token を同一オリジンの `localStorage` に保存しているため、将来サイトにXSSが発生した場合にトークン漏洩のリスクがある。リポジトリ外のローカル専用ファイルに移すか、最低限 `noindex` を付与すべき。

- **アクセシビリティの細部**
  Instagramの「続きを読む」ボタンに `aria-expanded` がない。`tools/job-generator.html` の `renderJobList()` / `showSyncConflict()` が求人タイトルを未エスケープで `innerHTML` に挿入している（自分のデータのみが対象のため実害は低いが、習慣として要改善）。
