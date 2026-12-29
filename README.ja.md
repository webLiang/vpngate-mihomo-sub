# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

VPN Gate の公開中継サーバーを、Mihomo のサブスクリプションとして Clash Verge Rev に取り込めます。端末は、選択したボランティアの中継サーバーに直接接続します。ウェブサイトでサーバーを探し、元の OpenVPN プロファイルをダウンロードすることもできます。

[中継サーバーを探す](https://webliang.github.io/vpngate-mihomo-sub/?lang=ja) · [サブスクリプションをダウンロード](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## 対応クライアントとダウンロード

このサブスクリプションは、OpenVPN サーバー（`type: openvpn`）を含む Mihomo YAML です。クライアントのコアには [Mihomo v1.19.28 以降](https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.28)が必要で、検証済みの **v1.19.34 以降**を推奨します。CBC 暗号は v1.19.26 から対応していますが、下記の接続安定化設定をすべて利用するには v1.19.28 以降が必要です。

- **Windows / macOS / Linux：** [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest) を推奨します。旧 Clash Verge とは別の、現在開発されている Rev 版を選んでください。
- **iOS / iPadOS：** Clash Mi（iOS 15 以降）を推奨します。[公式 App Store](https://apps.apple.com/us/app/clash-mi/id6744321968) または[公式ダウンロードページ](https://clashmi.app/download)から入手できます。中国本土の Apple ID ではダウンロード・更新できないため、対応する国・地域のストアアカウントが必要です。
- **Android：** [FlClash](https://github.com/chen08209/FlClash/releases/latest) または [Clash Mi](https://clashmi.app/download) を推奨します。

これらのクライアントには、下記の同じサブスクリプション URL を登録します。アプリのバージョンだけでは対応を判断できないため、Mihomo コアのバージョンも確認してください。Clash Mi のコアはアプリと一緒に更新されます。Android 12 の実機で Clash Mi 1.0.33（Mihomo 1.19.34）を使い、選択した OpenVPN サーバー経由で HTTPS ページを取得できることを確認しました。iPhone の OpenVPN Connect で同じサーバー（TCP 443）に接続したところ、Wi-Fi では成功し、5G での 1 回のテストではタイムアウトしました。モバイル回線での接続は保証されません。

生成する設定は `unified-delay: true` を有効にし、3 グループ共通でテスト URL を `http://cp.cloudflare.com/generate_204`、期待する応答を `204`、タイムアウトを `15000` ms にしています。これは Auto / Fallback のコアによるチェックと、対応するダッシュボードでの手動グループのテスト設定に使われます。

タイムアウトが多い場合は、両クライアントのサブスクリプションを更新し、同じサーバー IP と同じテスト URL で比較してください。Clash Mi のアプリ内手動テストは、YAML ではなく端末内のプロファイル／アプリ設定の URL とタイムアウトを使うため、上記の値を一度設定してください。アプリの覆写設定で Unified Delay が上書きされる場合もあります。コア設定を変えたら再接続してください。Unified Delay は初回の接続・握手の影響を減らす測定設定で、実際の接続を高速化するものではありません。認証拒否やタイムアウトで接続できないサーバーもあるため、ログを確認してください。

接続の安定化のため、各サーバーに `ping: 3`、`ping-restart: 30`、`handshake-timeout: 30`（いずれも秒）を設定しています。VPN Gate 側のアイドル切断を防ぎ、時間のかかる初回の握手を継続させます。ただし、標準 Mihomo の通常通信には接続開始時に 5 秒の制限があるため、最初のリクエストは失敗する場合があります。先に遅延テストを行うか、少し待って再試行してください。`AUTH_FAILED` はサーバーからの認証拒否を示す別の問題で、この設定ですべてのサーバーに接続できるわけではありません。

各サーバーには `remote-dns-resolve: true` と `dns: [1.1.1.1, 8.8.8.8]` も設定しています。サーバー経由の通信ではドメイン名を VPN 内で解決し、Google などがローカル DNS の誤った IP に接続される問題を避けます。直接通信の名前解決には、引き続きクライアントの DNS 設定を使います。ブラウザーに誤った IP がキャッシュされている場合は、ページの再読み込みやブラウザーの再起動を試してください。

全サーバーの一括テストは複数の OpenVPN トンネルを維持し、バッテリーと通信量を消費します。まず 1～3 台を個別にテストし、初回に失敗したら 10～15 秒待って再試行してください。画面の UDP は UDP 転送に対応していることを示します。トンネルの通信方式とポートは YAML の `proto` と `port` で確認できます。

**このサブスクリプションには、現時点で Karing を推奨しません。** 改変版 sing-box コアを使用しており、[公式 FAQ の対応プロトコル一覧](https://karing.app/en/faq.html)に OpenVPN が含まれていません。Clash 形式を読み込めるだけでは、OpenVPN サーバーには接続できません。

スマートフォンでは、[プロジェクトのウェブサイト](https://webliang.github.io/vpngate-mihomo-sub/?lang=ja)からサーバーごとの元の `.ovpn` をダウンロードし、[OpenVPN Connect](https://openvpn.net/client/) に取り込む方法もあります。この方法では、本プロジェクトのサブスクリプション自動更新や通信ルールは取り込まれません。[VPN Gate 公式ガイド](https://www.vpngate.net/en/howto_openvpn.aspx)も参照してください。

[VPN Gate の一覧](https://www.vpngate.net/ja/#LIST) の OpenVPN 欄には利用可能な通信方式とポートが表示されます。本プロジェクトでは[公式 CSV](https://www.vpngate.net/api/iphone/) の各行に含まれる設定だけを使用し、有効な設定がない行は除外します。サイトに TCP と UDP の両方があっても、CSV に含まれるのは片方だけの場合があります。一覧は一部のサーバーのみで、掲載中でも回線によってはタイムアウトします。

## Clash Verge Rev で接続する

次のサブスクリプション URL をコピーします。サーバー一覧が更新されても、同じ URL を利用できます。

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. 公式リリースページから、お使いの OS とプロセッサに合う Clash Verge Rev のインストーラーをダウンロードします。インストール後、設定画面で **Mihomo コアのバージョン**を確認してください。**v1.19.28 以降**が必要で、検証済みの **v1.19.34 以降**を推奨します。[公式インストーラー](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. **Profiles / Subscriptions**（プロファイル）を開き、URL を貼り付けて **Import**（インポート）を選びます。追加されたプロファイルのカードを選択して有効にします。
3. **Rule**（ルール）モードに切り替えます。**Proxies**（プロキシ）の **VPNGate-Test** を開き、サーバーごとに遅延を測り、応答のあったものを選びます。国旗、地域名、IP アドレスでサーバーを識別できます。
4. システムのプロキシ設定に従うブラウザーで使う場合は、**System Proxy** を有効にします。その設定を使わないアプリの通信も Clash 経由にしたい場合は、**TUN Mode** を選べます。TUN の利用にシステムの権限が必要な場合があります。

![Clash Verge Rev にサブスクリプションを取り込み、中継サーバーを選ぶ手順](./docs/images/ja-guide.png)

*取り込んだプロファイルを有効にしてから、VPNGate-Test で接続先を選びます。*

## 更新、通信ルール、エクスポート

GitHub Actions は **2 時間ごと**に公開サブスクリプションを生成します。ビルドに失敗した場合も、直前に公開できた版を引き続き取得できます。Clash で更新したプロファイルが有効になっているか確認してください。`127.0.0.1:18788` のサブスクリプションを更新するには、同じ端末でローカルサービスを起動しておく必要があります。サーバー数はボランティアの稼働状況によって変わります。タイムアウトする場合は、お使いの端末から別のサーバーをテストしてください。

各クライアントはダウンロードした一覧を個別に保存するため、同じ URL でも更新時刻が違えばサーバーも異なります。YAML 冒頭の取得元データの取得日時（UTC）と変換済みサーバー数で、同じ版かを比較できます。公開側の 2 時間ごとの生成だけでは、端末の一覧は更新されません。クライアントのサブスクリプション更新間隔も **2 時間**に設定してください。

Clash Mi で GitHub Pages の URL を使う場合は、更新間隔の「プロバイダーの設定を優先」を無効にし、端末側を 2 時間に設定してください。アプリの既定値は 24 時間で、Pages では独自の HTTP 応答ヘッダーを送れません。ローカルサービスと Worker は、対応クライアント向けに `profile-update-interval: 2` ヘッダーを返します。モバイルでの更新タイミングは、アプリの前面表示や VPN 接続状態にも依存し、バックグラウンドで正確に定刻実行されるとは限りません。

ルールモードでは、プライベートネットワークの宛先と一覧に含まれる中国のドメインには直接接続し、一覧に含まれる中国以外のドメインには選択した中継サーバーを使います。残りの宛先は IP アドレスで判定し、中国の IP アドレスには直接、それ以外には中継サーバー経由で接続します。5 件の `RULE-SET` はそれぞれ MetaCubeX のルールセットを参照し、Mihomo が 24 時間ごとに更新を確認します。[ルールデータ](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` にはすべての候補が残り、先頭の 8 台には異なる `/24` サブネットのサーバーを優先します。起動時に同時に開くトンネルを減らすため、Auto と Fallback はどちらも先頭の最大 8 台だけをテストします。起動時に自動テストが行われることがあります。`lazy` が適用されるのは 2 回目以降です。

初回は一覧の先頭のサーバーが選択されます。手動で選んだサーバーは、自分で変更するまで選択されたままです。自動選択を使う場合は、`VPNGate-Test` 内で `VPNGate-Auto` を選ぶと、15 分ごとに遅延を比較し、切り替え時に 100 ミリ秒の許容幅を設けます。`VPNGate-Fallback` は 5 分ごとに接続可能かを確認し、一覧の順に応答のある最初のサーバーを使います。どちらも使用中に定期チェックを行い、サーバーが切り替わると出口の国や地域が変わることがあります。このチェックは既存のサーバーをテストするだけで、サブスクリプション自体は更新しません。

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
