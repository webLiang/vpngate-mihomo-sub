# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

把 VPN Gate 志愿者提供的公开节点作为 Mihomo 订阅导入 Clash Verge Rev。设备会直接连接你选择的节点。你也可以在网页上筛选节点并下载原始 OpenVPN 配置。

[浏览节点](https://webliang.github.io/vpngate-mihomo-sub/?lang=zh-CN) · [下载订阅](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## 在 Clash Verge Rev 中连接

复制下面的固定订阅地址。节点列表更新后，继续使用同一地址。

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. 从官方发布页下载与你的操作系统和处理器匹配的 Clash Verge Rev 安装包。安装后打开设置，查看 **Mihomo 内核版本**。使用 **v1.19.26 或更高版本**，以支持采用 CBC 加密的 OpenVPN 节点。 [官方下载](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. 打开**订阅**，粘贴地址并点击**导入**，再点选新出现的订阅卡片以启用配置。
3. 切到**规则**模式，在**代理**页展开 **VPNGate-Test**，测延迟并选一个有响应的节点。国旗、地区名和 IP 可以帮助你区分节点。
4. 浏览器使用系统代理时，打开**系统代理**即可。对忽略系统代理设置的应用，可以按需启用 **TUN 模式**来接管流量，系统可能要求授权。

![在 Clash Verge Rev 中导入订阅并选择节点的图解](./docs/images/zh-CN-guide.png)

*启用刚导入的配置，再在 VPNGate-Test 中选中节点。*

## 更新、分流与导出

GitHub Actions 计划**每两小时**重新生成公开订阅。构建失败时，已发布的上一版仍可下载。在 Clash 的订阅页点击更新，即可获取最近一次成功发布的配置。节点数量会随志愿者上线或离线而变化。遇到超时时，在当前设备上测试其他节点。

规则模式下，局域网地址和已收录的中国域名直连，已收录的境外域名走所选节点。其余目标按 IP 判断，中国 IP 直连，其余走节点。Clash 的五条 `RULE-SET` 各引用一个可下载的 MetaCubeX 规则集，Mihomo 每 24 小时检查一次更新。 [分流规则数据](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` 初次使用时默认选中第一个节点。手选后会一直使用该节点，直到你更换。要自动选节点，可在 `VPNGate-Test` 中选择 `VPNGate-Auto`，每 15 分钟测一次延迟，切换容差为 100 毫秒。选择 `VPNGate-Fallback` 则每 5 分钟检测一次，按列表顺序使用第一个有响应的节点。这两个组在使用时才定期检测，切换节点后出口国家或地区可能变化。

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
