# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

把 VPN Gate 志愿者提供的公开节点作为 Mihomo 订阅导入 Clash Verge Rev。设备会直接连接你选择的节点。你也可以在网页上筛选节点并下载原始 OpenVPN 配置。

[浏览节点](https://webliang.github.io/vpngate-mihomo-sub/?lang=zh-CN) · [下载订阅](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## 客户端兼容性与下载

本项目生成包含 **OpenVPN** 节点（`type: openvpn`）的 Mihomo YAML 订阅。客户端需要支持这种出站协议，仅能导入 Clash 订阅还不够。请使用 **Mihomo v1.19.28 或更高版本**，推荐本次验证的 **v1.19.34 或更高版本**。CBC 加密从 v1.19.26 起支持，但下述连接稳定性选项全部生效需要 v1.19.28。 [Mihomo OpenVPN 配置选项](https://github.com/MetaCubeX/mihomo/blob/v1.19.28/adapter/outbound/openvpn.go)

- **Windows / macOS / Linux：**推荐 [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)。下载时认准持续维护的 **Rev** 项目，避免误装旧版 Clash Verge。
- **iOS / iPadOS：**推荐 **Clash Mi**，需要 iOS 15 或更高版本。 [App Store](https://apps.apple.com/us/app/clash-mi/id6744321968) · [官方下载页](https://clashmi.app/download)。下载、更新需要支持地区的 Apple 账号，中国大陆区账号无法下载。
- **安卓：**推荐 [FlClash](https://github.com/chen08209/FlClash/releases/latest)，也可以使用 [Clash Mi](https://clashmi.app/download)。

以上客户端均使用下方同一条订阅地址。请检查**内核版本**，不要只看客户端版本号；Clash Mi 的内核需要随 App 更新。

**Karing 目前不推荐用于本订阅。**它使用修改版 sing-box 内核，[官方协议列表](https://karing.app/en/faq.html)未列出 OpenVPN。能导入 Clash 格式，并不代表能连接本项目中的节点。

iOS、安卓也可以从网页下载单个节点的原始 `.ovpn` 文件，导入 [OpenVPN Connect](https://openvpn.net/client/)。这种方式只导入单个节点配置，不包含本项目的订阅自动更新和分流规则。 [VPN Gate 官方 OpenVPN 指南](https://www.vpngate.net/en/howto_openvpn.aspx)

[VPN Gate 官网](https://www.vpngate.net/cn/#LIST) 的 OpenVPN 一栏列出可选协议和端口。本项目按[官方 CSV](https://www.vpngate.net/api/iphone/) 中每条记录的原始配置生成入口。官网可能同时提供 TCP 和 UDP，而 CSV 只给出其中一种。缺少有效配置的记录会跳过。官网只显示部分节点，列出的入口也可能在你的网络上超时。

已在 Android 12 真机上使用 Clash Mi 1.0.33、Mihomo 1.19.34 验证：通过选定的 OpenVPN 节点成功访问 HTTPS 网页。在 iPhone 上用原生 OpenVPN Connect 测试同一个 TCP 443 入口时，Wi-Fi 下可连接并浏览网页，一次 5G 测试则超时。实际可用性取决于所在网络。

**大量节点测速超时怎么办？** 先核对当前启用的订阅和 YAML 顶部的抓取时间。若地址是 `127.0.0.1:18788`，更新时必须在同一设备上运行本机服务。Clash Verge 节点旁的 UDP 标签表示支持转发 UDP 流量，OpenVPN 隧道的实际协议和端口看 YAML 中的 `proto` 和 `port`。跨设备比较时，请核对 IP、协议、端口和测速地址。

生成的订阅已启用 **Unified Delay（统一延迟）**，并将组测速（含 Auto/Fallback 健康检查）设为 `http://cp.cloudflare.com/generate_204`、**15000 ms** 超时。**Clash Mi 原生界面的手动测速按钮使用 App 自己的配置**，仍需在编辑配置中设置一次上述地址和超时，YAML 无法替它填写这些本地选项。App 覆写也可能覆盖统一延迟，修改核心设置后需重新连接。统一延迟会减少首次握手对显示数值的影响，不会让实际线路变快。个别节点仍可能拒绝认证或连接超时，需要结合日志判断。

**连接稳定性：**导出的节点已显式设置 `ping: 3`、`ping-restart: 30`、`handshake-timeout: 30`，单位均为秒。Mihomo 不会自动采用服务端推送的保活设置；显式保活可避免 VPN Gate 关闭空闲隧道，独立握手超时则允许较慢的首次握手在请求超时后继续完成。Mihomo 普通连接的首次拨号仍有 5 秒限制，因此首次访问可能需要重试，或先对选定节点测一次延迟。这些设置不能解决服务端的 `AUTH_FAILED` 认证拒绝。手动全量测速会同时建立很多隧道，增加流量和耗电。建议先单测 1～3 个节点，首次超时后等 10～15 秒再测一次。

**部分网站能用、部分打不开时：**本地 DNS 返回错误地址，可能只影响 Google 等部分域名。导出的节点已启用 `remote-dns-resolve: true` 和 `dns: ["1.1.1.1", "8.8.8.8"]`，使代理连接通过所选 VPN 节点解析目标域名。已在安卓 Quetta 中用同一节点验证：开启节点内 DNS 后 Google 搜索恢复正常。直连流量继续使用客户端 DNS；浏览器若保留了旧地址，可重新加载页面。

## 在 Clash Verge Rev 中连接

复制下面的固定订阅地址。节点列表更新后，继续使用同一地址。

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. 从官方发布页下载与你的操作系统和处理器匹配的 Clash Verge Rev 安装包。安装后打开设置，查看 **Mihomo 内核版本**。使用 **v1.19.28 或更高版本**，推荐 **v1.19.34 或更高版本**，以支持订阅中的 OpenVPN 加密和连接稳定性选项。 [官方下载](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. 打开**订阅**，粘贴地址并点击**导入**，再点选新出现的订阅卡片以启用配置。
3. 切到**规则**模式，在**代理**页展开 **VPNGate-Test**，逐个测延迟并选一个有响应的节点。国旗、地区名和 IP 可以帮助你区分节点。
4. 浏览器使用系统代理时，打开**系统代理**即可。对忽略系统代理设置的应用，可以按需启用 **TUN 模式**来接管流量，系统可能要求授权。

![在 Clash Verge Rev 中导入订阅并选择节点的图解](./docs/images/zh-CN-guide.png)

*启用刚导入的配置，再在 VPNGate-Test 中选中节点。*

## 更新、分流与导出

GitHub Actions 计划**每两小时**重新生成公开订阅。构建失败时，已发布的上一版仍可下载。在 Clash 的订阅页点击更新，即可获取最近一次成功发布的配置。节点数量会随志愿者上线或离线而变化。遇到超时时，在当前设备上测试其他节点。

每个客户端各自保存下载的配置，因此同一地址在不同更新时间会显示不同节点。YAML 顶部已标注**源数据抓取时间（UTC）和转换后的节点数**，可用来核对是否为同一批列表。建议把客户端的订阅更新间隔设为 **2 小时**。Clash Mi 使用 GitHub Pages 地址时，关闭“更新时间间隔：优先使用服务商（机场）设置”，再选择本地 2 小时间隔；App 默认是 24 小时，Pages 无法提供自定义的更新响应头。本机服务和 Worker 会通过 `profile-update-interval: 2` 向支持的客户端建议两小时更新。手机端是否检查更新取决于 App 活动或 VPN 连接，不能保证后台准点刷新。Auto/Fallback 的健康检查只检测已有节点，不会下载新的订阅列表。

规则模式下，局域网地址和已收录的中国域名直连，已收录的境外域名走所选节点。其余目标按 IP 判断，中国 IP 直连，其余走节点。Clash 的五条 `RULE-SET` 各引用一个可下载的 MetaCubeX 规则集，Mihomo 每 24 小时检查一次更新。 [分流规则数据](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` 保留所有可转换的入口，同一 IP 上不同协议或端口可分别选择。前 8 个候选优先来自不同的 IPv4 网段（/24）。为减少启动时并发建立的隧道，Auto 和 Fallback 都只从这批候选中选择，最多 8 个。

`VPNGate-Test` 初次使用时默认选中第一个节点。手选后会一直使用该节点，直到你更换。要自动选节点，可在 `VPNGate-Test` 中选择 `VPNGate-Auto`，每 15 分钟测一次延迟，切换容差为 100 毫秒。选择 `VPNGate-Fallback` 则每 5 分钟检测一次，按列表顺序使用第一个有响应的节点。Mihomo 启动时可能先探测一次，随后只在使用这些组时定期检测。切换节点后出口国家或地区可能变化。

用遵循系统代理设置的浏览器查出口 IP 时，打开**系统代理**并使用**规则**模式。`whatismyip.com`、`whatismyipaddress.com`、`ipify.org`、`ipinfo.io` 及其子域名会走 `VPNGate-Test`，这条规则优先于国内分流规则。如果使用**全局**模式，请在单独的 `GLOBAL` 组中选中 `VPNGate-Test`，让它跟随同一节点选择。

网页支持按地区筛选、按主机名或 IP 搜索。可以下载原始 `.ovpn` 文件，或勾选节点导出 Mihomo `proxies:` 列表，合并到已有配置。顶部订阅地址提供带策略组和分流规则的完整配置。包含不兼容选项的原始配置仍可浏览，转换时会跳过。

## 在本机运行

安装 Node.js 22 或更高版本后，直接在终端启动，无需安装 npm 依赖。

```sh
git clone https://github.com/webLiang/vpngate-mihomo-sub.git
cd vpngate-mihomo-sub
node local.mjs
```

在同一设备的 Clash 中导入 `http://127.0.0.1:18788/subscription.yaml`。获取或更新本机订阅时需要保持服务运行。若端口已被占用，可设置环境变量 `PORT`。 [打开本机节点页](http://127.0.0.1:18788/)

本机服务缓存节点列表五分钟。上游暂时不可用时，可以继续提供上次保存的数据。`GET /api/servers` 返回原始节点记录及其抓取时间。

## 发布静态站点

使用自己的 GitHub 仓库部署时，打开 **Settings → Pages → Source**，选择 **GitHub Actions**。Pages 工作流会在推送到 `main` 时运行，每两小时定时运行一次，也可以手动触发。构建环境需要能访问 VPN Gate 和 GitHub。

```sh
npm test
npm run build:static -- https://webliang.github.io/vpngate-mihomo-sub/
```

静态构建使用 Node.js 24。自托管时，把命令最后的 URL 换成 `dist/` 将要发布到的公开 HTTPS 目录，保留仓库子路径。一起上传 `dist/` 中的内容，其中包括网页、JSON 节点列表、订阅和五份同站点托管的规则文件。

## 可选部署到 Cloudflare Workers

使用 Wrangler 4 可在本机预览 Worker，也可部署到自己的 Cloudflare 账号。仓库附带的配置会托管页面和订阅，无需数据库。

```sh
npx wrangler@4 dev
npx wrangler@4 login
npx wrangler@4 deploy
```

在 Wrangler 输出的 HTTPS 站点地址后添加 `/subscription.yaml`，即可在 Clash 中导入。Worker 在每个边缘位置缓存列表五分钟。

## 来源与许可

本项目源自 RememberOurPromise 的 OpenVPNGate4Mihomo，沿用上游的 Unlicense。分流规则由 MetaCubeX 维护。 [OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo) · [Unlicense](./LICENSE)

VPN Gate 提供公开节点记录和 OpenVPN 配置，节点由志愿者运营。使用前可以查阅 VPN Gate 的日志政策。 [VPN Gate 节点接口](https://www.vpngate.net/api/iphone/) · [日志政策](https://www.vpngate.net/en/about_abuse.aspx)
