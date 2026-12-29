const regionNames = new Intl.DisplayNames('en', { type: 'region', style: 'short', fallback: 'none' });

const ciphers = new Set(['AES-128-CBC', 'AES-192-CBC', 'AES-256-CBC', 'AES-128-GCM', 'AES-192-GCM', 'AES-256-GCM', 'CHACHA20-POLY1305']);
const authMethods = new Set(['MD5', 'SHA1', 'SHA256', 'SHA384', 'SHA512']);
const connectionDirectives = new Set(['remote', 'proto', 'dev', 'cipher', 'data-ciphers', 'auth']);
const clientOptions = /^(?:client|nobind|persist-key|persist-tun|verb [0-9]+|resolv-retry (?:infinite|[0-9]+))$/;
const certificatePem = /^-----BEGIN CERTIFICATE-----\n[A-Za-z0-9+/=\n]+\n-----END CERTIFICATE-----$/;
const privateKeyPem = /^-----BEGIN ((?:RSA |EC )?PRIVATE KEY)-----\n[A-Za-z0-9+/=\n]+\n-----END \1-----$/;
const utf8 = new TextDecoder('utf-8', { fatal: true });

export const ruleSources = [
  ['private-domain', 'geosite/private', 'domain'],
  ['private-ip', 'geoip/private', 'ipcidr'],
  ['cn-domain', 'geosite/cn', 'domain'],
  ['non-cn-domain', 'geosite/geolocation-!cn', 'domain'],
  ['cn-ip', 'geoip/cn', 'ipcidr'],
];

export function decodeProfile(encoded) {
  if (typeof encoded !== 'string' || !encoded.length || encoded.length > 256 * 1024) {
    throw new Error('OpenVPN profile is empty or exceeds the size limit');
  }
  try {
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return utf8.decode(bytes);
  } catch {
    throw new Error('Could not decode the OpenVPN profile');
  }
}

function parseProfile(encoded) {
  const options = new Map();
  const lines = decodeProfile(encoded).split(/\r\n|\n|\r/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;

    const tag = /^<(ca|cert|key)>$/.exec(line);
    if (tag) {
      const field = tag[1];
      const start = ++i;
      while (i < lines.length && lines[i].trim() !== `</${field}>`) i++;
      if (i === lines.length || options.has(field)) throw new Error(`Incomplete or duplicate certificate or key block: ${field}`);
      options.set(field, lines.slice(start, i).join('\n').trim());
      continue;
    }

    const [field, ...args] = line.split(/\s+/);
    if (clientOptions.test([field, ...args].join(' '))) continue;
    if (!connectionDirectives.has(field)) {
      const label = /^<?[a-z][a-z0-9-]{0,40}>?$/.test(field) ? field : 'unknown directive';
      throw new Error(`Unsupported directive: ${label}`);
    }
    if (options.has(field) || !args.length) throw new Error(`Duplicate directive or missing argument: ${field}`);
    options.set(field, args.join(' '));
  }
  return options;
}

function validIPv4(ip) {
  if (typeof ip !== 'string') return false;
  const parts = ip.split('.');
  return parts.length === 4 && parts.every(part => /^(?:0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255);
}

function convert(server) {
  if (!validIPv4(server?.ip)) throw new Error('Invalid server IPv4 address');
  const profile = parseProfile(server.configDataBase64);
  if (profile.get('dev') !== 'tun') throw new Error('Only dev tun is supported');

  const remote = /^(\S+) (\d{1,5})$/.exec(profile.get('remote'));
  if (!remote || remote[1] !== server.ip) throw new Error('remote must specify the listed server IP and a port');
  const port = Number(remote[2]);
  if (port < 1 || port > 65535) throw new Error('remote port is out of range');
  const transport = profile.get('proto');
  if (!['tcp', 'tcp-client', 'udp'].includes(transport)) throw new Error('Unsupported transport protocol');
  const cipher = profile.get('cipher') || profile.get('data-ciphers');
  if (!ciphers.has(cipher) || (profile.has('data-ciphers') && profile.get('data-ciphers') !== cipher)) {
    throw new Error('Unsupported cipher or cipher negotiation list');
  }
  const auth = profile.get('auth') || 'SHA1';
  if (!authMethods.has(auth)) throw new Error('Unsupported auth algorithm');

  const ca = profile.get('ca');
  const cert = profile.get('cert');
  const key = profile.get('key');
  if (!certificatePem.test(ca) || !certificatePem.test(cert) || !privateKeyPem.test(key)) {
    throw new Error('An inline PEM CA, client certificate and private key are required');
  }

  const code = server.countryShort;
  const region = typeof code === 'string' && /^[A-Z]{2}$/.test(code) && code !== 'ZZ' && regionNames.of(code);
  const flag = region ? String.fromCodePoint(...Array.from(code, c => 127397 + c.charCodeAt(0))) : '🌐';
  return {
    name: `${flag} ${region || 'Unknown region'} · ${server.ip}`,
    type: 'openvpn', server: server.ip, port,
    proto: transport === 'tcp-client' ? 'tcp' : transport, udp: true,
    // Mihomo does not apply the server's pushed ping settings. Keep idle
    // VPN Gate sessions alive and let an initial handshake outlive a short request.
    'handshake-timeout': 30, ping: 3, 'ping-restart': 30,
    // Resolve proxied destinations inside the tunnel instead of reusing local DNS answers.
    'remote-dns-resolve': true, dns: ['1.1.1.1', '8.8.8.8'],
    cipher, auth, ca, cert, key,
  };
}

// The backend attaches this result to each API row before serving it to the page.
// Keep platform-specific X.509 parsing out of the module loaded by browsers.
export function validateServer(server, checkCredentials) {
  let proxy;
  try {
    proxy = convert(server);
  } catch (error) {
    return error.message;
  }
  try {
    if (checkCredentials(proxy) !== false) return null;
  } catch {
    // Crypto library errors may contain private-key details.
  }
  return 'CA, client certificate or private key validation failed';
}

function collectProxies(servers) {
  const proxies = new Map();
  const endpoints = new Set();
  const warnings = [];
  for (const server of servers) {
    try {
      if (server?.conversionError) throw new Error(server.conversionError);
      const proxy = convert(server);
      const endpoint = `${proxy.server}:${proxy.port}/${proxy.proto}`;
      if (endpoints.has(endpoint)) throw new Error('Duplicate endpoint. Kept the first entry.');
      endpoints.add(endpoint);
      // Keep the original name for saved selections, but retain alternate ports/transports.
      if (proxies.has(proxy.name)) proxy.name += ` · ${proxy.proto.toUpperCase()} ${proxy.port}`;
      proxies.set(proxy.name, proxy);
    } catch (error) {
      const label = validIPv4(server?.ip) ? server.ip : 'Unknown server';
      warnings.push(`${label} · ${error.message}`);
    }
  }
  return { proxies, warnings };
}

// Mihomo can probe both automatic groups at startup, even with lazy enabled.
// Use the same short list in both so they can reuse the same OpenVPN tunnels.
function relayChoices(proxies) {
  const limit = 8;
  const networks = new Set();
  const preferred = [];
  const remaining = [];
  for (const { name, server } of proxies.values()) {
    const network = server.slice(0, server.lastIndexOf('.'));
    if (preferred.length < limit && !networks.has(network)) {
      networks.add(network);
      preferred.push(name);
    } else {
      remaining.push(name);
    }
  }
  const all = [...preferred, ...remaining].map(name => '      - ' + JSON.stringify(name));
  return { all, automatic: all.slice(0, limit) };
}

// JSON string literals also serve as YAML double-quoted scalars. In particular,
// a certificate with line breaks stays inside its field.
function renderProxies(proxies) {
  const lines = ['proxies:'];
  for (const { name, ...fields } of proxies.values()) {
    lines.push(`  - name: ${JSON.stringify(name)}`);
    for (const [field, value] of Object.entries(fields)) {
      lines.push(`    ${field}: ${JSON.stringify(value)}`);
    }
  }
  return lines;
}

export function buildProxyList(servers) {
  const { proxies, warnings } = collectProxies(servers);
  const yaml = proxies.size ? renderProxies(proxies).join('\n') + '\n' : '';
  return { yaml, count: proxies.size, warnings };
}

export function buildSubscription(servers, { rulesBaseURL, updatedAt } = {}) {
  const { proxies, warnings } = collectProxies(servers);
  if (!proxies.size) throw new Error('No VPN Gate servers can be converted to Mihomo');
  const lines = [];
  if (updatedAt !== undefined) {
    const timestamp = Date.parse(updatedAt);
    if (!Number.isFinite(timestamp)) throw new Error('Invalid VPN Gate snapshot timestamp');
    lines.push('# VPN Gate snapshot (UTC): ' + new Date(timestamp).toISOString());
  }
  lines.push('# OpenVPN relays: ' + proxies.size, 'mode: rule', 'unified-delay: true', ...renderProxies(proxies));
  const { all, automatic } = relayChoices(proxies);
  const probeSettings = [
    '    url: http://cp.cloudflare.com/generate_204', '    expected-status: "204"',
    '    timeout: 15000',
  ];
  const healthCheck = [...probeSettings, '    lazy: true'];
  lines.push(
    'proxy-groups:',
    '  - name: VPNGate-Test', '    type: select', ...probeSettings, '    proxies:',
    ...all, '      - "VPNGate-Auto"', '      - "VPNGate-Fallback"',
    '  - name: VPNGate-Auto', '    type: url-test', '    interval: 900', '    tolerance: 100',
    ...healthCheck, '    proxies:', ...automatic,
    '  - name: VPNGate-Fallback', '    type: fallback', '    interval: 300',
    ...healthCheck, '    proxies:', ...automatic,
  );
  lines.push('rule-providers:');
  for (const [name, source, behavior] of ruleSources) {
    const url = rulesBaseURL
      ? new URL(name + '.mrs', rulesBaseURL).href
      : `https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/${source}.mrs`;
    lines.push(
      `  ${name}:`, '    type: http', '    proxy: DIRECT', `    behavior: ${behavior}`, '    format: mrs',
      `    url: ${JSON.stringify(url)}`,
      `    path: ./ruleset/vpngate/${name}.mrs`, '    interval: 86400',
    );
  }
  lines.push(
    'rules:', '  - RULE-SET,private-domain,DIRECT', '  - RULE-SET,private-ip,DIRECT,no-resolve',
    '  - DOMAIN-SUFFIX,whatismyip.com,VPNGate-Test',
    '  - DOMAIN-SUFFIX,whatismyipaddress.com,VPNGate-Test',
    '  - DOMAIN-SUFFIX,ipify.org,VPNGate-Test',
    '  - DOMAIN-SUFFIX,ipinfo.io,VPNGate-Test',
    '  - RULE-SET,cn-domain,DIRECT', '  - RULE-SET,non-cn-domain,VPNGate-Test',
    '  - RULE-SET,cn-ip,DIRECT', '  - MATCH,VPNGate-Test', '',
  );
  return { yaml: lines.join('\n'), count: proxies.size, warnings };
}
