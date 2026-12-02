import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProxyList, buildSubscription, decodeProfile, validateServer } from '../public/subscription.mjs';

// These blocks have PEM boundaries for parser tests. The payload is dummy text.
function block(tag, type) {
  return `<${tag}>\n-----BEGIN ${type}-----\nZHVtbXk=\n-----END ${type}-----\n</${tag}>`;
}

function row({ ip = '192.0.2.10', country = 'JP', extra = '', proto = 'tcp-client', remote = ip } = {}) {
  const raw = [
    '# Café settings', 'client', 'dev tun', `proto ${proto}`, `remote ${remote} 443`,
    'cipher AES-128-CBC', 'data-ciphers AES-128-CBC', 'auth SHA1', 'nobind', 'verb 3',
    block('ca', 'CERTIFICATE'), block('cert', 'CERTIFICATE'), block('key', 'PRIVATE KEY'), extra,
  ].join('\r\n');
  return { ip, countryShort: country, configDataBase64: Buffer.from(raw).toString('base64') };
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
  const groupMembers = [...full.yaml.matchAll(/^      - (".*")$/gm)].map(match => JSON.parse(match[1]));
  const proxies = [...list.yaml.matchAll(/^  - name: (".*")$/gm)].map(match => JSON.parse(match[1]));
  assert.deepEqual(groupMembers, names);
  assert.deepEqual(proxies, names);
  assert.match(list.yaml, /proto: "tcp"\n    udp: true/);
  assert.match(list.yaml, /proto: "udp"\n    udp: true/);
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
