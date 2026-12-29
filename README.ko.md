# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

VPN Gate의 공개 중계 서버 목록을 Mihomo 구독으로 Clash Verge Rev에 추가할 수 있습니다. 기기는 사용자가 선택한 자원봉사자의 서버에 직접 연결됩니다. 웹사이트에서 서버를 검색하고 원본 OpenVPN 프로필을 내려받을 수도 있습니다.

[서버 목록 보기](https://webliang.github.io/vpngate-mihomo-sub/?lang=ko) · [구독 파일 다운로드](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## 호환 클라이언트 및 다운로드

이 구독은 OpenVPN 서버(`type: openvpn`)를 포함한 Mihomo YAML입니다. OpenVPN을 지원하는 [Mihomo v1.19.28 이상](https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.28)이 필요하며, 검증한 **v1.19.34 이상**을 권장합니다. CBC 암호는 v1.19.26부터 지원하지만, 아래의 연결 안정화 설정을 모두 사용하려면 v1.19.28 이상이 필요합니다.

- **Windows / macOS / Linux:** [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)를 권장합니다. 예전 Clash Verge와 구분하여 현재 개발 중인 Rev 버전을 선택하세요.
- **iOS / iPadOS:** Clash Mi(iOS 15 이상)를 권장합니다. [공식 App Store](https://apps.apple.com/us/app/clash-mi/id6744321968) 또는 [공식 다운로드 페이지](https://clashmi.app/download)에서 받을 수 있습니다. 중국 본토 Apple ID로는 다운로드하거나 업데이트할 수 없으므로, 지원되는 국가·지역의 스토어 계정이 필요합니다.
- **Android:** [FlClash](https://github.com/chen08209/FlClash/releases/latest) 또는 [Clash Mi](https://clashmi.app/download)를 권장합니다.

이 클라이언트에는 아래의 동일한 구독 주소를 등록하면 됩니다. 앱 버전만으로 지원 여부를 판단할 수 없으므로 Mihomo 코어 버전도 확인하세요. Clash Mi의 코어는 앱과 함께 업데이트됩니다. Android 12 실제 기기에서 Clash Mi 1.0.33(Mihomo 1.19.34)을 사용해 선택한 OpenVPN 서버를 거쳐 HTTPS 페이지를 가져오는 데 성공했습니다. iPhone의 OpenVPN Connect로 같은 서버(TCP 443)에 연결했을 때 Wi-Fi에서는 성공했지만 5G로 한 차례 테스트했을 때는 시간이 초과됐습니다. 모바일 데이터로는 연결을 보장할 수 없습니다.

생성되는 설정은 `unified-delay: true`를 켜고, 세 그룹 모두 테스트 URL을 `http://cp.cloudflare.com/generate_204`, 예상 응답을 `204`, 시간 제한을 `15000` ms로 지정합니다. Auto / Fallback의 코어 검사와 이를 지원하는 대시보드의 수동 그룹 테스트에 적용됩니다.

시간 초과가 많다면 두 클라이언트의 구독을 업데이트하고 같은 서버 IP와 같은 테스트 URL로 비교하세요. Clash Mi 앱 안의 수동 테스트는 YAML 대신 기기에 저장된 프로필 / 앱 설정의 URL과 시간 제한을 사용하므로, 위 값을 한 번 직접 설정해야 합니다. 앱의 덮어쓰기 설정이 Unified Delay를 덮어쓸 수도 있습니다. 코어 설정을 바꾼 뒤에는 다시 연결하세요. Unified Delay는 초기 연결·핸드셰이크의 영향을 줄이는 측정 설정이며 실제 연결 속도를 높이지는 않습니다. 인증 거부나 시간 초과로 실제 연결되지 않는 서버도 있으므로 로그를 확인하세요.

연결 안정화를 위해 각 서버에 `ping: 3`, `ping-restart: 30`, `handshake-timeout: 30`을 설정합니다. 단위는 모두 초입니다. VPN Gate의 유휴 연결 종료를 막고, 오래 걸리는 초기 핸드셰이크를 계속 진행하도록 합니다. 다만 기본 Mihomo는 일반 트래픽의 최초 연결에 5초 제한을 적용하므로 첫 요청은 실패할 수 있습니다. 먼저 지연 시간을 테스트하거나 잠시 기다린 뒤 다시 시도하세요. `AUTH_FAILED`는 서버의 인증 거부를 뜻하는 별도 문제이며, 이 설정으로 모든 서버에 연결할 수 있는 것은 아닙니다.

각 서버에는 `remote-dns-resolve: true`와 `dns: [1.1.1.1, 8.8.8.8]`도 설정합니다. 프록시를 거치는 도메인은 VPN 안에서 이름을 조회해 Google 등이 로컬 DNS의 잘못된 IP로 연결되는 문제를 피합니다. 직접 연결하는 트래픽은 계속 클라이언트의 DNS 설정을 사용합니다. 브라우저에 잘못된 IP가 캐시되어 있다면 페이지를 새로고침하거나 브라우저를 다시 실행해 보세요.

모든 서버를 한꺼번에 테스트하면 여러 OpenVPN 터널을 유지하면서 배터리와 데이터 사용량이 늘어납니다. 먼저 서버 1–3개를 하나씩 테스트하세요. 첫 시도에 실패하면 10–15초 후에 다시 시도하세요. 화면의 UDP 표시는 UDP 전달을 지원한다는 뜻입니다. 터널이 실제로 사용하는 프로토콜과 포트는 YAML의 `proto`와 `port`에서 확인하세요.

**현재 이 구독에는 Karing을 권장하지 않습니다.** 수정된 sing-box 코어를 사용하며, [공식 FAQ의 지원 프로토콜 목록](https://karing.app/en/faq.html)에 OpenVPN이 없습니다. Clash 형식을 가져올 수 있다는 것만으로 OpenVPN 서버에 연결할 수 있는 것은 아닙니다.

모바일에서는 [프로젝트 웹사이트](https://webliang.github.io/vpngate-mihomo-sub/?lang=ko)에서 서버별 원본 `.ovpn`을 내려받아 [OpenVPN Connect](https://openvpn.net/client/)로 가져오는 방법도 있습니다. 이 방법으로는 프로젝트의 구독 자동 업데이트나 라우팅 규칙을 가져올 수 없습니다. [VPN Gate 공식 가이드](https://www.vpngate.net/en/howto_openvpn.aspx)도 참고하세요.

[VPN Gate 목록](https://www.vpngate.net/en/#LIST)의 OpenVPN 열에서 지원하는 전송 방식과 포트를 확인할 수 있습니다. 이 프로젝트는 [공식 CSV](https://www.vpngate.net/api/iphone/)의 각 행에 포함된 설정을 사용하며 유효한 설정이 없는 행은 건너뜁니다. 사이트에서 TCP와 UDP를 모두 제공해도 CSV에는 한 가지만 있을 수 있습니다. 목록에는 일부 서버만 표시되며, 표시된 서버도 네트워크에 따라 시간 초과가 발생할 수 있습니다.

## Clash Verge Rev로 연결하기

아래 구독 주소를 복사하세요. 서버 목록이 바뀌어도 같은 주소를 사용할 수 있습니다.

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. 공식 릴리스 페이지에서 운영체제와 프로세서에 맞는 Clash Verge Rev 설치 파일을 내려받으세요. 설치 후 설정에서 **Mihomo 코어 버전**을 확인하세요. **v1.19.28 이상**이 필요하며, 검증한 **v1.19.34 이상**을 권장합니다. [공식 설치 파일](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. **Profiles / Subscriptions**(프로필)에서 주소를 붙여넣고 **Import**(가져오기)를 누르세요. 새로 추가된 프로필 카드를 선택해 활성화하세요.
3. **Rule**(규칙) 모드로 전환하세요. **Proxies**(프록시)에서 **VPNGate-Test** 그룹을 열고 서버별로 지연 시간을 측정한 뒤 응답하는 서버를 선택하세요. 국기, 지역 이름, IP 주소로 서버를 구분할 수 있습니다.
4. 시스템 프록시 설정을 따르는 브라우저에서 사용하려면 **System Proxy**를 켜세요. 이 설정을 무시하는 앱의 트래픽도 Clash를 통해 보내려면 **TUN Mode**를 사용할 수 있습니다. 이때 시스템 권한이 필요할 수 있습니다.

![Clash Verge Rev에서 구독을 가져오고 중계 서버를 선택하는 방법](./docs/images/ko-guide.png)

*가져온 프로필을 활성화한 뒤 VPNGate-Test에서 서버를 선택하세요.*

## 구독 업데이트, 라우팅 규칙 및 내보내기

GitHub Actions는 **2시간마다** 공개 구독을 다시 생성하도록 설정되어 있습니다. 빌드가 실패하면 마지막으로 배포에 성공한 버전을 계속 제공합니다. Clash에서 업데이트한 프로필이 활성화되어 있는지 확인하세요. `127.0.0.1:18788` 구독을 업데이트하려면 같은 기기에서 로컬 서비스가 실행 중이어야 합니다. 서버 수는 자원봉사자의 접속 상황에 따라 달라집니다. 연결 시간이 초과되면 기기에서 다른 서버를 테스트해 보세요.

각 클라이언트는 내려받은 목록을 따로 저장하므로, 같은 URL이라도 업데이트 시각이 다르면 서버 목록도 다릅니다. YAML 앞부분의 원본 데이터 수집 시각(UTC)과 변환된 서버 수를 비교하면 같은 배포본인지 확인할 수 있습니다. 서버에서 2시간마다 구독을 생성해도 기기가 자동으로 내려받는 것은 아닙니다. 클라이언트의 구독 업데이트 간격도 **2시간**으로 설정하세요.

Clash Mi에서 GitHub Pages URL을 사용한다면 업데이트 간격의 '공급자 설정 우선'을 끄고 기기의 업데이트 간격을 2시간으로 설정하세요. 앱 기본값은 24시간이며 Pages는 사용자 지정 HTTP 응답 헤더를 보낼 수 없습니다. 로컬 서비스와 Worker는 지원하는 클라이언트에 `profile-update-interval: 2` 헤더를 제공합니다. 모바일의 업데이트 시점은 앱의 전면 실행이나 VPN 연결 상태에도 영향을 받으므로, 백그라운드에서 정확히 정해진 시각에 실행된다고 보장할 수는 없습니다.

규칙 모드에서는 사설 네트워크의 목적지와 목록에 있는 중국 도메인에 직접 연결합니다. 목록에 있는 중국 외 도메인의 트래픽은 선택한 서버를 거칩니다. 나머지 목적지는 IP 주소로 판단해 중국 IP 대역에는 직접 연결하고 그 외에는 중계 서버를 사용합니다. 다섯 개의 `RULE-SET` 항목은 MetaCubeX의 다운로드 가능한 규칙 집합을 가리키며, Mihomo는 24시간마다 업데이트를 확인합니다. [규칙 데이터](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test`에는 모든 후보가 포함되며, 첫 8개는 서로 다른 `/24` 서브넷의 서버를 우선 배치합니다. 시작할 때 동시에 열리는 터널 수를 줄이기 위해 Auto와 Fallback은 둘 다 목록 맨 앞의 최대 8개 서버만 테스트합니다. 시작할 때 자동 검사가 실행될 수 있습니다. `lazy`는 두 번째 검사부터 적용됩니다.

처음에는 목록의 첫 번째 서버가 선택됩니다. 수동으로 선택한 서버는 직접 바꿀 때까지 유지됩니다. 자동으로 선택하려면 `VPNGate-Test` 안에서 `VPNGate-Auto`를 선택하세요. 15분마다 지연 시간을 비교하며 서버 전환 시 100밀리초의 허용 오차를 적용합니다. `VPNGate-Fallback`은 5분마다 연결 가능 여부를 확인하고 목록 순서상 가장 먼저 응답 가능한 서버를 사용합니다. 두 그룹 모두 사용 중에만 주기적으로 검사하며, 서버 전환 시 출구 국가가 바뀔 수 있습니다. 이 검사는 기존 서버만 테스트하며 구독 자체를 업데이트하지는 않습니다.

시스템 프록시 설정을 따르는 브라우저에서 출구 IP를 확인하려면 **System Proxy**를 켜고 **Rule** 모드를 사용하세요. `whatismyip.com`, `whatismyipaddress.com`, `ipify.org`, `ipinfo.io`와 그 하위 도메인에는 중국 관련 규칙보다 `VPNGate-Test`가 우선 적용됩니다. **Global** 모드에서 같은 서버 선택을 따르려면 별도의 `GLOBAL` 그룹에서 `VPNGate-Test`를 선택하세요.

웹사이트에서 지역으로 목록을 좁히거나 호스트 이름과 IP 주소로 서버를 검색할 수 있습니다. 원본 `.ovpn` 파일을 내려받거나 여러 서버를 선택해 기존 Mihomo 설정에 추가할 `proxies:` 목록으로 내보낼 수 있습니다. 구독 주소로 가져오는 설정에는 서버 선택 그룹과 라우팅 규칙이 모두 들어 있습니다. 지원하지 않는 옵션을 포함한 프로필은 웹사이트에서 확인할 수 있으며 변환 시 제외됩니다.

## 내 기기에서 실행하기

Node.js 22 이상에서 아래 명령으로 로컬 서비스를 시작하세요. 별도의 npm 패키지를 설치할 필요가 없습니다.

```sh
git clone https://github.com/webLiang/vpngate-mihomo-sub.git
cd vpngate-mihomo-sub
node local.mjs
```

같은 기기의 Clash에 `http://127.0.0.1:18788/subscription.yaml`을 등록하세요. 로컬 구독을 받거나 업데이트할 때는 서비스를 실행해 두세요. 기본 포트가 사용 중이면 `PORT` 환경 변수로 변경할 수 있습니다. [로컬 서버 목록](http://127.0.0.1:18788/)

서비스는 목록을 5분 동안 캐시합니다. 원본 목록을 일시적으로 가져올 수 없으면 마지막으로 저장한 사본을 제공합니다. `GET /api/servers` 요청으로 원본 서버 정보와 수집 시각을 확인할 수 있습니다.

## 정적 사이트로 배포하기

내 저장소에서 GitHub Pages로 배포하려면 **Settings → Pages → Source**에서 **GitHub Actions**를 선택하세요. Pages 워크플로는 `main`에 변경 사항을 푸시할 때와 2시간마다 실행되며, 수동 실행도 가능합니다. 빌드 환경에서 VPN Gate와 GitHub에 접속할 수 있어야 합니다.

```sh
npm test
npm run build:static -- https://webliang.github.io/vpngate-mihomo-sub/
```

정적 사이트 빌드에는 Node.js 24를 사용하세요. 직접 배포할 때는 명령 끝의 URL을 `dist/`의 내용을 공개할 디렉터리의 HTTPS 주소로 바꾸세요. 저장소 하위 경로가 있다면 함께 넣으세요. `dist/`의 내용을 한 번에 업로드하면 웹사이트, JSON 형식의 서버 목록, 구독 파일, 규칙 파일 다섯 개가 같은 사이트에서 제공됩니다.

## Cloudflare Workers에 배포하기 (선택 사항)

Wrangler 4를 사용해 로컬에서 Worker를 미리 보고 내 Cloudflare 계정에 배포할 수 있습니다. 포함된 설정으로 별도의 데이터베이스 없이 웹사이트와 구독을 제공합니다.

```sh
npx wrangler@4 dev
npx wrangler@4 login
npx wrangler@4 deploy
```

Wrangler가 출력하는 HTTPS 주소 뒤에 `/subscription.yaml`을 붙이면 Clash에 등록할 구독 주소가 됩니다. Cloudflare의 각 에지 위치는 목록을 5분 동안 캐시합니다.

## 출처 및 라이선스

이 프로젝트는 RememberOurPromise의 OpenVPNGate4Mihomo를 기반으로 하며 원본 프로젝트의 Unlicense를 따릅니다. 라우팅 규칙 데이터는 MetaCubeX가 관리합니다. [OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo) · [Unlicense](./LICENSE)

VPN Gate는 공개 서버 목록과 OpenVPN 프로필을 제공하며, 서버는 자원봉사자들이 운영합니다. 이용하기 전에 VPN Gate의 로그 기록 정책을 확인하세요. [VPN Gate 서버 목록](https://www.vpngate.net/api/iphone/) · [로그 기록 정책](https://www.vpngate.net/en/about_abuse.aspx)
