# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

Import the public VPN Gate relay list into Clash Verge Rev as a Mihomo subscription. Your device connects directly to the volunteer relay you select. You can also use the website to find a relay and download its OpenVPN profile.

[Browse relays](https://webliang.github.io/vpngate-mihomo-sub/) · [Download subscription](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## Connect with Clash Verge Rev

Copy this subscription URL. It stays the same when the relay list changes.

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. Download the Clash Verge Rev installer for your operating system and processor from the official release page. Open the app and check the **Mihomo core version** in Settings. Use **v1.19.26 or later** for OpenVPN relays using CBC ciphers. [Official installers](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. Open **Profiles / Subscriptions**, paste the URL and choose **Import**. Select the new profile card to activate it.
3. Switch to **Rule** mode. Under **Proxies**, open **VPNGate-Test**, run the latency test and choose a relay that responds. The flag, region name and IP distinguish the relays.
4. To use it with a browser that follows your system proxy settings, enable **System Proxy**. For applications that ignore those settings, choose **TUN Mode** if you want Clash to route their traffic. TUN can require system permissions.

![Illustrated guide to importing the subscription and choosing a relay in Clash Verge Rev](./docs/images/en-guide.png)

*Activate the imported profile, then select your relay in VPNGate-Test.*

## Updates, routing and exports

GitHub Actions is scheduled to rebuild the public subscription every **two hours**. If a build fails, the last successful publication stays available. Update the profile in Clash to fetch it. The relay count changes as volunteers join and leave. If a relay times out, test another one from your device.

In Rule mode, private destinations and listed Chinese domains go directly. Listed domains outside China use the selected relay. For remaining destinations, Chinese IP ranges go directly and the rest use the relay. The five `RULE-SET` entries refer to downloadable MetaCubeX rule sets, which Mihomo checks every 24 hours. [Rule data](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` starts with the first relay. A manually selected relay stays selected until you change it. For automatic selection, choose `VPNGate-Auto` inside `VPNGate-Test` to compare latency every 15 minutes with a 100 ms switching tolerance. Choose `VPNGate-Fallback` to check availability every 5 minutes and use the first responding relay in list order. These groups run periodic checks while in use. A switch can change your exit country.

To check your exit IP in a browser that uses the system proxy, enable **System Proxy** and use **Rule** mode. Requests to `whatismyip.com`, `whatismyipaddress.com`, `ipify.org` and `ipinfo.io`, including their subdomains, use `VPNGate-Test` before the China rules are considered. In **Global** mode, explicitly select `VPNGate-Test` in the separate `GLOBAL` group to follow the same relay choice.

On the website, filter by region or search by host or IP. You can download an original `.ovpn` file or select relays to export a Mihomo `proxies:` list for an existing configuration. The subscription URL includes both the selection group and routing rules. Profiles with unsupported options may appear on the website but are skipped during conversion.

## Run on your own device

With Node.js 22 or later, start the local service directly. It has no npm dependencies.

```sh
git clone https://github.com/webLiang/vpngate-mihomo-sub.git
cd vpngate-mihomo-sub
node local.mjs
```

Use `http://127.0.0.1:18788/subscription.yaml` in Clash on the same device. Keep the server running while fetching or updating the local subscription. Set `PORT` if the default port is in use. [Local relay browser](http://127.0.0.1:18788/)

The local service caches the feed for five minutes and can serve its last saved copy if the upstream is temporarily unavailable. `GET /api/servers` returns the source records and their fetch time.

## Publish a static copy

For your own GitHub Pages deployment, enable **Settings → Pages → Source → GitHub Actions** in your repository. The Pages workflow runs on pushes to `main`, every two hours and on manual dispatch. Its build needs access to VPN Gate and GitHub.

```sh
npm test
npm run build:static -- https://webliang.github.io/vpngate-mihomo-sub/
```

Use Node.js 24 for the static build. For your own deployment, replace the final URL with the public HTTPS directory where you will publish `dist/`, including any repository path. Upload the contents of `dist/` together. It contains the website, relay data in JSON, subscription and five rule files served from the same site.

## Optional Cloudflare Worker

Wrangler 4 can preview the Worker locally and deploy it to your Cloudflare account. The included configuration serves the site and the subscription without a database.

```sh
npx wrangler@4 dev
npx wrangler@4 login
npx wrangler@4 deploy
```

Use the HTTPS address printed by Wrangler and append `/subscription.yaml` for Clash. Each edge location caches the feed for five minutes.

## Credits and license

This project is derived from RememberOurPromise’s OpenVPNGate4Mihomo and retains its Unlicense. MetaCubeX maintains the routing data. [OpenVPNGate4Mihomo](https://github.com/RememberOurPromise/OpenVPNGate4Mihomo) · [Unlicense](./LICENSE)

VPN Gate supplies the public relay records and OpenVPN profiles. Volunteers operate the relays. Review VPN Gate’s logging policy when choosing how to use them. [VPN Gate feed](https://www.vpngate.net/api/iphone/) · [Logging policy](https://www.vpngate.net/en/about_abuse.aspx)
