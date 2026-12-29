# vpngate-mihomo-sub

[English](./README.md) · [简体中文](./README.zh-CN.md) · [Español](./README.es.md) · [हिन्दी](./README.hi.md) · [العربية](./README.ar.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

Import the public VPN Gate relay list into Clash Verge Rev as a Mihomo subscription. Your device connects directly to the volunteer relay you select. You can also use the website to find a relay and download its OpenVPN profile.

[Browse relays](https://webliang.github.io/vpngate-mihomo-sub/) · [Download subscription](https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml) · [GitHub](https://github.com/webLiang/vpngate-mihomo-sub)

## Client compatibility and downloads

This project generates a Mihomo YAML subscription containing **OpenVPN** relays (`type: openvpn`). A client must support this outbound protocol; accepting Clash subscriptions alone is not enough. Use **Mihomo v1.19.28 or later**, preferably **v1.19.34 or later**, as tested here. CBC support starts at v1.19.26, but all connection stability options used below require v1.19.28. [Mihomo OpenVPN options](https://github.com/MetaCubeX/mihomo/blob/v1.19.28/adapter/outbound/openvpn.go)

- **Windows / macOS / Linux:** use [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest). Choose the maintained **Rev** project when downloading, rather than the old Clash Verge.
- **iOS / iPadOS:** use **Clash Mi** (iOS 15 or later). [App Store](https://apps.apple.com/us/app/clash-mi/id6744321968) · [Official downloads](https://clashmi.app/download). Downloading or updating requires an Apple account from a supported storefront; mainland China accounts cannot download it.
- **Android:** use [FlClash](https://github.com/chen08209/FlClash/releases/latest) or [Clash Mi](https://clashmi.app/download).

These clients can use the same subscription URL shown below. Check the **core version**, not just the app version. Clash Mi updates its bundled core through app updates.

**Karing is currently not recommended for this subscription.** It uses a modified sing-box core, and its [official protocol list](https://karing.app/en/faq.html) does not include OpenVPN. Its ability to import Clash configurations does not by itself provide support for these relays.

As an alternative on iOS or Android, download a relay's original `.ovpn` file from the website and import it into [OpenVPN Connect](https://openvpn.net/client/). This imports one relay profile, without this project's automatic subscription updates or routing rules. [VPN Gate's OpenVPN guide](https://www.vpngate.net/en/howto_openvpn.aspx)

The OpenVPN column in the [VPN Gate list](https://www.vpngate.net/en/#LIST) shows available transports and ports. We use the profile supplied for each row of the [official CSV](https://www.vpngate.net/api/iphone/) and skip rows without a usable profile. The website may offer both TCP and UDP while the CSV provides only one. The list is partial, and a listed relay can still time out on your network.

On a physical Android 12 device, Clash Mi 1.0.33 with Mihomo 1.19.34 successfully fetched an HTTPS page through a selected OpenVPN relay. On an iPhone, OpenVPN Connect reached the same TCP 443 endpoint over Wi-Fi but timed out in a 5G test. Reachability depends on the network.

**If many relays time out**, check the active profile and the UTC timestamp at the top of the YAML. Updating a subscription at `127.0.0.1:18788` requires the local service to be running on that device. The UDP badge in Clash Verge indicates UDP forwarding support. Check `proto` and `port` for the OpenVPN transport. When comparing devices, match the IP, transport, port and test URL.

The generated subscription enables **Unified Delay** and sets group probes to `http://cp.cloudflare.com/generate_204` with a **15000 ms** timeout, including the Auto/Fallback health checks. **Clash Mi's native manual test button uses its own profile/app settings**, so set that URL and timeout once in the profile editor; YAML does not configure those local values. App overrides can also replace Unified Delay. Reconnect after changing core settings. Unified Delay reduces the influence of initial handshakes on the displayed latency; it does not make the connection faster. Individual relays can still reject authentication or time out; check their errors in the logs.

**Connection stability:** exported relays explicitly set `ping: 3`, `ping-restart: 30` and `handshake-timeout: 30` (seconds). Mihomo does not automatically apply the server's pushed keepalive settings; explicit pings prevent VPN Gate from closing an idle tunnel, while the separate handshake timeout lets a slow initial handshake continue after a request times out. Stock Mihomo still limits an ordinary connection's initial dial to five seconds, so the first request may need a retry or a latency test beforehand. These settings cannot fix a server's `AUTH_FAILED` rejection. Testing the entire list can keep many OpenVPN tunnels active and consume battery and data. Test one to three relays individually. If the initial probe fails, wait 10–15 seconds and try again.

**Some websites fail while others work:** incorrect local DNS answers can affect individual domains such as Google. Exported nodes enable `remote-dns-resolve: true` with `dns: ["1.1.1.1", "8.8.8.8"]`, so proxied domain connections resolve their destination through the selected VPN relay. This was verified on Android in Quetta: Google search loaded after enabling node DNS on the same relay. Direct connections continue to use the client's DNS; reload a browser page if it retains an old address.

## Connect with Clash Verge Rev

Copy this subscription URL. It stays the same when the relay list changes.

```text
https://webliang.github.io/vpngate-mihomo-sub/subscription.yaml
```

1. Download the Clash Verge Rev installer for your operating system and processor from the official release page. Open the app and check the **Mihomo core version** in Settings. Use **v1.19.28 or later**, preferably **v1.19.34 or later**, for the OpenVPN ciphers and connection stability options in this subscription. [Official installers](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest)
2. Open **Profiles / Subscriptions**, paste the URL and choose **Import**. Select the new profile card to activate it.
3. Switch to **Rule** mode. Under **Proxies**, open **VPNGate-Test**, test individual relays and choose one that responds. The flag, region name and IP distinguish the relays.
4. To use it with a browser that follows your system proxy settings, enable **System Proxy**. For applications that ignore those settings, choose **TUN Mode** if you want Clash to route their traffic. TUN can require system permissions.

![Illustrated guide to importing the subscription and choosing a relay in Clash Verge Rev](./docs/images/en-guide.png)

*Activate the imported profile, then select your relay in VPNGate-Test.*

## Updates, routing and exports

GitHub Actions is scheduled to rebuild the public subscription every **two hours**. If a build fails, the last successful publication stays available. Update the profile in Clash to fetch it. The relay count changes as volunteers join and leave. If a relay times out, test another one from your device.

Each client keeps its own downloaded copy, so the same URL can show different relays when clients last updated at different times. The YAML header records the **source fetch time in UTC and converted relay count** to identify the snapshot. Set subscription refresh to **two hours** in your client. For Clash Mi using GitHub Pages, turn off the preference for the provider's update interval and select a local two-hour interval; the app defaults to 24 hours, and Pages cannot provide the custom update header. The local service and Worker send `profile-update-interval: 2` for clients that support it. Mobile refresh checks depend on app activity or VPN connection and do not guarantee an exact background schedule. Auto/Fallback health checks test existing relays; they do not download a new subscription.

In Rule mode, private destinations and listed Chinese domains go directly. Listed domains outside China use the selected relay. For remaining destinations, Chinese IP ranges go directly and the rest use the relay. The five `RULE-SET` entries refer to downloadable MetaCubeX rule sets, which Mihomo checks every 24 hours. [Rule data](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo)

`VPNGate-Test` lists every converted endpoint, including different transports or ports on the same IP. The first eight entries favor distinct IPv4 /24 networks. Auto and Fallback both use only these first eight candidates (or fewer if the list is shorter) to limit concurrent OpenVPN tunnels at startup.

`VPNGate-Test` starts with the first relay. A manually selected relay stays selected until you change it. For automatic selection, choose `VPNGate-Auto` inside `VPNGate-Test` to compare latency every 15 minutes with a 100 ms switching tolerance. Choose `VPNGate-Fallback` to check availability every 5 minutes and use the first responding relay in list order. Mihomo may probe these groups at startup. Subsequent periodic checks run while the groups are in use. A switch can change your exit country.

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
