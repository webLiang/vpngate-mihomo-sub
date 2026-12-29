import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProxyList, buildSubscription, decodeProfile, validateServer } from '../public/subscription.mjs';

// These blocks have PEM boundaries for parser tests. The payload is dummy text.
function block(tag, type) {
  return `<${tag}>\n-----BEGIN ${type}-----\nZHVtbXk=\n-----END ${type}-----\n</${tag}>`;
}

function row({ ip = '192.0.2.10', country = 'JP', extra = '', proto = 'tcp-client', remote = ip, port = 443 } = {}) {
  const raw = [
    '# Café settings', 'client', 'dev tun', `proto ${proto}`, `remote ${remote} ${port}`,
    'cipher AES-128-CBC', 'data-ciphers AES-128-CBC', 'auth SHA1', 'nobind', 'verb 3',
    block('ca', 'CERTIFICATE'), block('cert', 'CERTIFICATE'), block('key', 'PRIVATE KEY'), extra,
  ].join('\r\n');
  return { ip, countryShort: country, configDataBase64: Buffer.from(raw).toString('base64') };
}

function proxyGroups(yaml) {
  const groups = {};
  const section = yaml.split('\nproxy-groups:\n')[1].split('\nrule-providers:')[0];
  for (const block of section.split(/^  - name: /m).slice(1)) {
    const [name, ...lines] = block.trimEnd().split('\n');
    const properties = lines.slice(0, lines.indexOf('    proxies:')).map(line => line.trim());
    const members = lines.slice(lines.indexOf('    proxies:') + 1).map(line => JSON.parse(line.slice(8)));
    groups[name] = { properties, members };
  }
  return groups;
}

test('page exports and subscription use the same nodes, labels and UDP capability', () => {
  const jp = row();
  const kr = row({ ip: '192.0.2.11', country: 'KR', proto: 'udp' });
  const invalid = row({ remote: '192.0.2.9' });
  const rows = [invalid, jp, kr, jp];
  const list = buildProxyList(rows);
  const full = buildSubscription(rows);
  assert.equal(list.count, 2);
  assert.equal(full.count, list.count);
  assert.deepEqual(full.warnings, list.warnings);
  assert.equal(list.warnings.length, 2);
  assert.ok(full.yaml.includes(list.yaml));

  const names = ['🇯🇵 Japan · 192.0.2.10', '🇰🇷 South Korea · 192.0.2.11'];
  const groups = proxyGroups(full.yaml);
  const proxies = [...list.yaml.matchAll(/^  - name: (".*")$/gm)].map(match => JSON.parse(match[1]));
  assert.deepEqual(groups['VPNGate-Test'].members, [...names, 'VPNGate-Auto', 'VPNGate-Fallback']);
  assert.deepEqual(groups['VPNGate-Auto'].members, names);
  assert.deepEqual(groups['VPNGate-Fallback'].members, names);
  assert.deepEqual(proxies, names);
  assert.match(list.yaml, /proto: "tcp"\n    udp: true/);
  assert.match(list.yaml, /proto: "udp"\n    udp: true/);
});

test('keep alternate ports and transports on the same IP, deduplicating identical endpoints', () => {
  const rows = [row(), row({ port: 1534 }), row({ proto: 'udp' }), row({ proto: 'tcp', country: 'KR' })];
  const list = buildProxyList(rows);
  assert.equal(list.count, 3);
  assert.equal(list.warnings.length, 1);
  assert.match(list.warnings[0], /Duplicate endpoint/);
  const { yaml } = buildSubscription(rows);
  assert.ok(yaml.includes(list.yaml));
  const base = '🇯🇵 Japan · 192.0.2.10';
  const expected = [base, base + ' · TCP 1534', base + ' · UDP 443'];
  const groups = proxyGroups(yaml);
  assert.deepEqual(groups['VPNGate-Test'].members.slice(0, 3), expected);
  assert.deepEqual(groups['VPNGate-Fallback'].members, expected);
  assert.deepEqual(groups['VPNGate-Auto'].members, expected);
});

test('bound startup checks and prioritize different /24s without hiding manual choices', () => {
  const ips = [...Array.from({ length: 12 }, (_, i) => '192.0.2.' + (i + 1)),
    ...Array.from({ length: 9 }, (_, i) => '198.51.' + i + '.1')];
  const names = ips.map(ip => '🇯🇵 Japan · ' + ip);
  const groups = proxyGroups(buildSubscription(ips.map(ip => row({ ip }))).yaml);
  const automatic = [names[0], ...names.slice(12, 19)];
  assert.deepEqual(groups['VPNGate-Auto'].members, automatic);
  assert.deepEqual(groups['VPNGate-Fallback'].members, automatic);
  assert.deepEqual(groups['VPNGate-Test'].members, [
    ...automatic, ...names.slice(1, 12), ...names.slice(19), 'VPNGate-Auto', 'VPNGate-Fallback',
  ]);
  const sameNetwork = proxyGroups(buildSubscription(ips.slice(0, 12).map(ip => row({ ip }))).yaml);
  assert.deepEqual(sameNetwork['VPNGate-Auto'].members, names.slice(0, 8));
});

test('TCP and UDP exports preserve credentials while enabling keepalive and DNS inside the tunnel', () => {
  const rows = [row(), row({ ip: '192.0.2.11', proto: 'udp' })];
  for (const build of [buildProxyList, buildSubscription]) {
    const { yaml, count } = build(rows);
    const section = yaml.slice(yaml.indexOf('proxies:\n')).split('\nproxy-groups:')[0];
    const proxies = section.split(/^  - name: /m).slice(1).map(block =>
      Object.fromEntries([...block.matchAll(/^    ([a-z-]+): (.+)$/gm)]
        .map(([, key, value]) => [key, JSON.parse(value)])));
    assert.equal(count, 2);
    assert.equal(proxies.length, 2);
    for (const [index, proxy] of proxies.entries()) {
      assert.equal(proxy.type, 'openvpn');
      assert.equal(proxy.server, rows[index].ip);
      assert.equal(proxy.port, 443);
      assert.equal(proxy.proto, index === 0 ? 'tcp' : 'udp');
      assert.equal(proxy['handshake-timeout'], 30);
      assert.equal(proxy.ping, 3);
      assert.equal(proxy['ping-restart'], 30);
      assert.equal(proxy['remote-dns-resolve'], true);
      assert.deepEqual(proxy.dns, ['1.1.1.1', '8.8.8.8']);
      assert.equal(proxy.cipher, 'AES-128-CBC');
      assert.equal(proxy.auth, 'SHA1');
      const raw = decodeProfile(rows[index].configDataBase64).replaceAll('\r\n', '\n');
      for (const field of ['ca', 'cert', 'key']) {
        const original = raw.split(`<${field}>\n`)[1].split(`\n</${field}>`)[0];
        assert.equal(proxy[field], original);
      }
    }
  }
});

test('one relay remains the default and automatic groups probe only relay members', () => {
  const { yaml } = buildSubscription([row()]);
  const relay = '🇯🇵 Japan · 192.0.2.10';
  const probe = ['url: http://cp.cloudflare.com/generate_204', 'expected-status: "204"', 'timeout: 15000'];
  assert.deepEqual(proxyGroups(yaml), {
    'VPNGate-Test': { properties: ['type: select', ...probe], members: [relay, 'VPNGate-Auto', 'VPNGate-Fallback'] },
    'VPNGate-Auto': { properties: ['type: url-test', 'interval: 900', 'tolerance: 100', ...probe, 'lazy: true'], members: [relay] },
    'VPNGate-Fallback': { properties: ['type: fallback', 'interval: 300', ...probe, 'lazy: true'], members: [relay] },
  });
  assert.match(yaml, /^unified-delay: true$/m);
});

test('snapshot metadata identifies the source batch without changing relay credentials', () => {
  const servers = [row()];
  const first = buildSubscription(servers, { updatedAt: '2026-12-02T17:12:00+08:00' });
  const same = buildSubscription(servers, { updatedAt: '2026-12-02T09:12:00Z' });
  const next = buildSubscription(servers, { updatedAt: '2026-12-02T11:12:00Z' });
  assert.equal(first.yaml, same.yaml);
  assert.match(first.yaml, /^# VPN Gate snapshot \(UTC\): 2026-12-02T09:12:00\.000Z\n# OpenVPN relays: 1\n/);
  assert.notEqual(first.yaml, next.yaml);
  assert.equal(first.yaml.slice(first.yaml.indexOf('\n')), next.yaml.slice(next.yaml.indexOf('\n')));
  assert.throws(() => buildSubscription(servers, { updatedAt: 'invalid\nmode: direct' }), /Invalid VPN Gate snapshot timestamp/);
});

test('static subscriptions resolve all rule sets on the hosting domain and subpath', () => {
  const base = 'https://sub.example.com/vpn/rules/revision/';
  const { yaml } = buildSubscription([row()], { rulesBaseURL: base });
  const urls = [...yaml.matchAll(/^    url: (".*")$/gm)].map(match => JSON.parse(match[1]));
  assert.deepEqual(urls, ['private-domain', 'private-ip', 'cn-domain', 'non-cn-domain', 'cn-ip']
    .map(name => base + name + '.mrs'));
});

test('subscription ships five providers, refresh interval and ordered rule targets', () => {
  const { yaml } = buildSubscription([row()]);
  const providers = ['private-domain', 'private-ip', 'cn-domain', 'non-cn-domain', 'cn-ip'];
  for (const name of providers) assert.ok(yaml.includes(`path: ./ruleset/vpngate/${name}.mrs`));
  assert.equal(yaml.match(/interval: 86400/g).length, 5);
  assert.equal(yaml.match(/format: mrs/g).length, 5);
  assert.deepEqual(yaml.split('\nrules:\n')[1].trim().split(/\n/).map(line => line.trim()), [
    '- RULE-SET,private-domain,DIRECT', '- RULE-SET,private-ip,DIRECT,no-resolve',
    '- DOMAIN-SUFFIX,whatismyip.com,VPNGate-Test', '- DOMAIN-SUFFIX,whatismyipaddress.com,VPNGate-Test',
    '- DOMAIN-SUFFIX,ipify.org,VPNGate-Test', '- DOMAIN-SUFFIX,ipinfo.io,VPNGate-Test',
    '- RULE-SET,cn-domain,DIRECT', '- RULE-SET,non-cn-domain,VPNGate-Test',
    '- RULE-SET,cn-ip,DIRECT', '- MATCH,VPNGate-Test',
  ]);
});

test('unsupported authentication or connection requirements cannot silently disappear', () => {
  for (const extra of ['<tls-auth>\npartial\n</tls-auth>', 'auth-user-pass secret.txt',
    'remote-cert-tls server', 'verify-x509-name example name', 'remote 192.0.2.12 1194',
    'key-direction 1', 'ca /tmp/example.pem']) {
    const bad = row({ extra });
    assert.equal(buildProxyList([bad]).yaml, '');
    assert.throws(() => buildSubscription([bad]), /No VPN Gate servers can be converted/);
  }
});

test('server certificate checks are reflected in browser exports and subscriptions', () => {
  const server = row();
  assert.equal(validateServer(server, proxy => proxy.ca.includes('CERTIFICATE')), null);
  const conversionError = validateServer(server, () => { throw new Error('private parser diagnostic'); });
  assert.equal(conversionError, 'CA, client certificate or private key validation failed');
  const bad = { ...server, conversionError };
  assert.equal(buildProxyList([bad]).count, 0);
  assert.throws(() => buildSubscription([bad]), /No VPN Gate servers can be converted/);
});

test('malformed input affects only its row, UTF-8 previews round trip', () => {
  const server = row();
  assert.match(decodeProfile(server.configDataBase64), /# Café settings\r\n/);
  assert.throws(() => decodeProfile('???'), /Could not decode/);
  assert.throws(() => decodeProfile('/w=='), /Could not decode/);
  const { warnings, count } = buildProxyList([null, { ...server, configDataBase64: '???' }, server]);
  assert.equal(count, 1);
  assert.equal(warnings.length, 2);
  assert.match(buildProxyList([row({ country: 'ZZ' })]).yaml, /🌐 Unknown region/);
});
