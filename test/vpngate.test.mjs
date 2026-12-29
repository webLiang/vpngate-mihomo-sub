import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchServers, parseVpnGateCSV } from '../vpngate.mjs';

const header = '#HostName,IP,Score,Ping,Speed,CountryLong,CountryShort,NumVpnSessions,Uptime,TotalUsers,TotalTraffic,LogType,Operator,Message,OpenVPN_ConfigData_Base64';
const prefix = 'example,192.0.2.10,100,-,2000000,Japan,JP,3,60000,15,1024,2weeks,';
const config = btoa('client\n');
const csv = (...rows) => ['\uFEFF*vpn_servers', header, ...rows, '*'].join('\r\n');

test('parse quoted commas, escaped quotes, multiline fields and CRLF', () => {
  const input = csv(`${prefix}"Example, Ltd.","Line ""1"",\r\nline 2",${config}`);
  const [server] = parseVpnGateCSV(input);
  assert.deepEqual(server, {
    hostName: 'example', ip: '192.0.2.10', score: 100, ping: 0, speed: 2000000,
    countryLong: 'Japan', countryShort: 'JP', numSessions: 3, uptime: 60000,
    totalUsers: 15, totalTraffic: 1024, logType: '2weeks', operator: 'Example, Ltd.',
    message: 'Line "1",\r\nline 2', configDataBase64: config,
  });
});

test('recover unquoted commas in Message and skip incomplete records', () => {
  const input = csv('invalid,row', `${prefix}Test,Missing config,`, `${prefix}Test,a,b,c,${config}`);
  const servers = parseVpnGateCSV(input);
  assert.equal(servers.length, 1);
  assert.equal(servers[0].message, 'a,b,c');
  assert.equal(servers[0].configDataBase64, config);
});

test('a listed server without an OpenVPN profile cannot become a relay', () => {
  const disabled = prefix.replace('192.0.2.10', '192.0.2.11');
  const input = csv(
    `${disabled}Test,No OpenVPN,`,
    `${disabled}Test,No OpenVPN,-`,
    `${prefix}Test,OpenVPN,${config}`,
  );
  assert.deepEqual(parseVpnGateCSV(input).map(server => server.ip), ['192.0.2.10']);
  assert.throws(() => parseVpnGateCSV(csv(`${disabled}Test,No OpenVPN,`)), /no valid servers/);
});

test('reject unexpected upstream responses instead of caching an empty feed', () => {
  assert.throws(() => parseVpnGateCSV('<html>Unavailable</html>'), /header/);
  assert.throws(() => parseVpnGateCSV('#HostName,IP'), /missing expected/);
  assert.throws(() => parseVpnGateCSV(csv()), /no valid servers/);
  assert.throws(() => parseVpnGateCSV(csv(`${prefix}Example,"unfinished`)), /quoted field/);
});

test('fetchServers returns a dated snapshot on success', async t => {
  const timeout = t.mock.method(AbortSignal, 'timeout');
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://www.vpngate.net/api/iphone/');
    assert.ok(options.signal instanceof AbortSignal);
    return new Response(csv(`${prefix}Example,Message,${config}`));
  });
  const snapshot = await fetchServers();
  assert.equal(timeout.mock.calls[0].arguments[0], 120_000);
  assert.equal(snapshot.count, 1);
  assert.equal(snapshot.servers[0].countryShort, 'JP');
  assert.equal(snapshot.fetchedAt, new Date(snapshot.fetchedAt).toISOString());
});

test('fetchServers reports a non-200 upstream status', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('Unavailable', { status: 503 }));
  await assert.rejects(fetchServers(), { status: 503, message: /503/ });
});
