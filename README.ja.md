# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

VPN Gate の公開中継サーバーを、Mihomo のサブスクリプションとして Clash Verge Rev に取り込めます。端末は、選択したボランティアの中継サーバーに直接接続します。ウェブサイトでサーバーを探し、元の OpenVPN プロファイルをダウンロードすることもできます。

[中継サーバーを探す](https://webliang.github.io/vpngate-mihomo-sub/?lang=ja) · [サブスクリプションをダウンロード](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## Clash Verge Rev で接続する

次のサブスクリプション URL をコピーします。サーバー一覧が更新されても、同じ URL を利用できます。

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. 公式リリースページから、お使いの OS とプロセッサに合う Clash Verge Rev のインストーラーをダウンロードします。インストール後、設定画面で **Mihomo コアのバージョン**を確認してください。CBC 暗号を使う OpenVPN サーバーには **v1.19.26 以降**が必要です。[公式インストーラー](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. **Profiles / Subscriptions**（プロファイル）を開き、URL を貼り付けて **Import**（インポート）を選びます。追加されたプロファイルのカードを選択して有効にします。
3. **Rule**（ルール）モードに切り替えます。**Proxies**（プロキシ）の **VPNGate-Test** を開き、遅延テストを実行して、応答のあったサーバーを選びます。国旗、地域名、IP アドレスでサーバーを識別できます。
4. システムのプロキシ設定に従うブラウザーで使う場合は、**System Proxy** を有効にします。その設定を使わないアプリの通信も Clash 経由にしたい場合は、**TUN Mode** を選べます。TUN の利用にシステムの権限が必要な場合があります。

![Clash Verge Rev にサブスクリプションを取り込み、中継サーバーを選ぶ手順](./docs/images/ja-guide.png)

*取り込んだプロファイルを有効にしてから、VPNGate-Test で接続先を選びます。*

## 更新、通信ルール、エクスポート

GitHub Actions は **2 時間ごと**に公開サブスクリプションを生成します。ビルドに失敗した場合も、直前に公開できた版を引き続き取得できます。Clash でプロファイルを更新すると、その時点の最新版が反映されます。サーバー数はボランティアの稼働状況によって変わります。タイムアウトする場合は、お使いの端末から別のサーバーをテストしてください。

ルールモードでは、プライベートネットワークの宛先と一覧に含まれる中国のドメインには直接接続し、一覧に含まれる中国以外のドメインには選択した中継サーバーを使います。残りの宛先は IP アドレスで判定し、中国の IP アドレスには直接、それ以外には中継サーバー経由で接続します。5 件の `RULE-SET` はそれぞれ MetaCubeX のルールセットを参照し、Mihomo が 24 時間ごとに更新を確認します。[ルールデータ](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` では初回は一覧の先頭のサーバーが選択されます。手動で選んだサーバーは、自分で変更するまで選択されたままです。自動選択を使う場合は、`VPNGate-Test` 内で `VPNGate-Auto` を選ぶと、15 分ごとに遅延を比較し、切り替え時に 100 ミリ秒の許容幅を設けます。`VPNGate-Fallback` は 5 分ごとに接続可能かを確認し、一覧の順に応答のある最初のサーバーを使います。どちらも使用中に定期チェックを行い、サーバーが切り替わると出口の国や地域が変わることがあります。

システムのプロキシ設定に従うブラウザーで出口 IP を確認するには、**System Proxy** を有効にして **Rule** モードを選びます。`whatismyip.com`、`whatismyipaddress.com`、`ipify.org`、`ipinfo.io` とそのサブドメインには、中国向けルールより優先して `VPNGate-Test` を使用します。**Global** モードで同じサーバー選択に従うには、別の `GLOBAL` グループで `VPNGate-Test` を選んでください。

ウェブサイトでは、地域で絞り込んだり、ホスト名や IP アドレスで検索したりできます。元の `.ovpn` ファイルをダウンロードできるほか、選択したサーバーを Mihomo の `proxies:` リストとして書き出し、既存の設定に追加できます。サブスクリプション URL から取得する設定には、選択用のグループと通信ルールの両方が含まれます。未対応のオプションを含むプロファイルはウェブサイトで閲覧できますが、変換時にはスキップされます。

## 自分の端末で実行する

Node.js 22 以降があれば、次のコマンドでローカルサービスを起動できます。npm パッケージのインストールは不要です。

```sh
git clone https://github.com/webLiang/vpngate-mihomo-sub.git
cd vpngate-mihomo-sub
node local.mjs
```

同じ端末の Clash に `http://127.0.0.1:18788/subscription.yaml` を登録します。ローカルのサブスクリプションを取得・更新する間は、サービスを起動したままにしてください。既定のポートが使用中の場合は、環境変数 `PORT` で変更できます。[ローカルのサーバー一覧](http://127.0.0.1:18788/)

サービスは一覧を 5 分間キャッシュし、取得元が一時的に利用できない場合は、前回保存した一覧を返します。`GET /api/servers` で取得元のサーバー情報と取得日時を確認できます。

## 静的サイトとして公開する

自分のリポジトリから GitHub Pages に公開するには、**Settings → Pages → Source** で **GitHub Actions** を選びます。Pages ワークフローは `main` へのプッシュ時と 2 時間ごとに実行されるほか、手動でも実行できます。ビルド環境から VPN Gate と GitHub にアクセスできる必要があります。

```sh
npm test
npm run build:static -- https://webliang.github.io/vpngate-mihomo-sub/
```

静的サイトのビルドには Node.js 24 を使います。自分のサイトに公開する場合は、コマンド末尾の URL を、`dist/` の中身を配置する公開先ディレクトリの HTTPS URL に置き換えてください。リポジトリのサブパスがある場合は、そのパスも含めます。`dist/` の中身をまとめてアップロードすると、ウェブサイト、JSON 形式のサーバー情報、サブスクリプション、5 個のルールファイルが同じサイトで配信されます。

## Cloudflare Workers にデプロイする場合

Wrangler 4 を使うと、Worker をローカルでプレビューし、自分の Cloudflare アカウントにデプロイできます。付属の設定でウェブサイトとサブスクリプションを配信でき、データベースは不要です。

```sh
npx wrangler@4 dev
npx wrangler@4 login
npx wrangler@4 deploy
```

Wrangler が表示する HTTPS URL の末尾に `/subscription.yaml` を追加したものが、Clash に登録するアドレスです。各エッジ拠点では一覧が 5 分間キャッシュされます。

## クレジットとライセンス

本プロジェクトは RememberOurPromise の OpenVPNGate4Mihomo を元にしており、元の Unlicense を引き継いでいます。通信ルールのデータは MetaCubeX が管理しています。[OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo) · [Unlicense](./LICENSE)

公開サーバーの情報と OpenVPN プロファイルは VPN Gate が提供し、サーバーはボランティアが運営しています。利用にあたっては、VPN Gate のログ記録ポリシーを確認してください。[VPN Gate のサーバー一覧](https://www.vpngate.net/api/iphone/) · [ログ記録ポリシー](https://www.vpngate.net/en/about_abuse.aspx)
