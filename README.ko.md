# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

VPN Gate의 공개 중계 서버 목록을 Mihomo 구독으로 Clash Verge Rev에 추가할 수 있습니다. 기기는 사용자가 선택한 자원봉사자의 서버에 직접 연결됩니다. 웹사이트에서 서버를 검색하고 원본 OpenVPN 프로필을 내려받을 수도 있습니다.

[서버 목록 보기](https://webliang.github.io/vpngate-mihomo-sub/?lang=ko) · [구독 파일 다운로드](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## Clash Verge Rev로 연결하기

아래 구독 주소를 복사하세요. 서버 목록이 바뀌어도 같은 주소를 사용할 수 있습니다.

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. 공식 릴리스 페이지에서 운영체제와 프로세서에 맞는 Clash Verge Rev 설치 파일을 내려받으세요. 설치 후 설정에서 **Mihomo 코어 버전**을 확인하세요. CBC 암호를 사용하는 OpenVPN 서버에 연결하려면 **v1.19.26 이상**이 필요합니다. [공식 설치 파일](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. **Profiles / Subscriptions**(프로필)에서 주소를 붙여넣고 **Import**(가져오기)를 누르세요. 새로 추가된 프로필 카드를 선택해 활성화하세요.
3. **Rule**(규칙) 모드로 전환하세요. **Proxies**(프록시)에서 **VPNGate-Test** 그룹을 열고 지연 시간을 측정한 뒤 응답하는 서버를 선택하세요. 국기, 지역 이름, IP 주소로 서버를 구분할 수 있습니다.
4. 시스템 프록시 설정을 따르는 브라우저에서 사용하려면 **System Proxy**를 켜세요. 이 설정을 무시하는 앱의 트래픽도 Clash를 통해 보내려면 **TUN Mode**를 사용할 수 있습니다. 이때 시스템 권한이 필요할 수 있습니다.

![Clash Verge Rev에서 구독을 가져오고 중계 서버를 선택하는 방법](./docs/images/ko-guide.png)

*가져온 프로필을 활성화한 뒤 VPNGate-Test에서 서버를 선택하세요.*

## 구독 업데이트, 라우팅 규칙 및 내보내기

GitHub Actions는 **2시간마다** 공개 구독을 다시 생성하도록 설정되어 있습니다. 빌드가 실패하면 마지막으로 배포에 성공한 버전을 계속 제공합니다. Clash에서 프로필을 업데이트해 최신 배포본을 받으세요. 서버 수는 자원봉사자의 접속 상황에 따라 달라집니다. 연결 시간이 초과되면 기기에서 다른 서버를 테스트해 보세요.

규칙 모드에서는 사설 네트워크의 목적지와 목록에 있는 중국 도메인에 직접 연결합니다. 목록에 있는 중국 외 도메인의 트래픽은 선택한 서버를 거칩니다. 나머지 목적지는 IP 주소로 판단해 중국 IP 대역에는 직접 연결하고 그 외에는 중계 서버를 사용합니다. 다섯 개의 `RULE-SET` 항목은 MetaCubeX의 다운로드 가능한 규칙 집합을 가리키며, Mihomo는 24시간마다 업데이트를 확인합니다. [규칙 데이터](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test`는 처음에 목록의 첫 번째 서버를 선택합니다. 수동으로 선택한 서버는 직접 바꿀 때까지 유지됩니다. 자동으로 선택하려면 `VPNGate-Test` 안에서 `VPNGate-Auto`를 선택하세요. 15분마다 지연 시간을 비교하며 서버 전환 시 100밀리초의 허용 오차를 적용합니다. `VPNGate-Fallback`은 5분마다 연결 가능 여부를 확인하고 목록 순서상 가장 먼저 응답 가능한 서버를 사용합니다. 두 그룹 모두 사용 중에만 주기적으로 검사하며, 서버 전환 시 출구 국가가 바뀔 수 있습니다.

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
