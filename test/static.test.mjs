import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import timers from 'node:timers/promises';
import zlib from 'node:zlib';
import { buildStatic } from '../scripts/build-static.mjs';
import { copySiteAssets, siteAssets } from '../scripts/site-assets.mjs';

async function outputDirectory(t) {
  const output = await mkdtemp(join(tmpdir(), 'vpngate-static-'));
  t.after(() => rm(output, { recursive: true, force: true }));
  return output;
}

function ruleResponse(url, revision = 1) {
  const header = Buffer.alloc(14);
  header.write('MRS\x01');
  header[4] = String(url).includes('/geoip/') ? 1 : 0;
  header.writeBigInt64BE(BigInt(revision), 5);
  return new Response(zlib.zstdCompressSync(header));
}

function serverResponse(profile) {
  return new Response([
    '#HostName,IP,Score,Ping,Speed,CountryLong,CountryShort,NumVpnSessions,Uptime,TotalUsers,TotalTraffic,LogType,Operator,Message,OpenVPN_ConfigData_Base64',
    'example,192.0.2.25,10,20,300,Japan,JP,1,2,3,4,none,test,test,' + Buffer.from(profile).toString('base64'),
  ].join('\n'));
}

test('a failed upstream refresh preserves the last published subscription', {
  skip: !zlib.zstdDecompressSync,
}, async t => {
  const output = await outputDirectory(t);
  const subscription = join(output, 'subscription.yaml');
  await writeFile(subscription, 'last successful subscription');
  const wait = t.mock.method(timers, 'setTimeout', async () => {});
  t.mock.method(globalThis, 'fetch', async url => String(url).includes('www.vpngate.net')
    ? new Response('unavailable', { status: 503 }) : ruleResponse(url));
  await assert.rejects(buildStatic('https://example.com/project/', output), /503/);
  assert.deepEqual(wait.mock.calls.map(call => call.arguments[0]), [1000, 2000]);
  assert.equal(await readFile(subscription, 'utf8'), 'last successful subscription');
});

test('only the failed rule is retried after a 503 and an interrupted response body', {
  skip: !zlib.zstdDecompressSync,
}, async t => {
  const output = await outputDirectory(t);
  const profile = await testProfile(t);
  if (!profile) return;
  const wait = t.mock.method(timers, 'setTimeout', async () => {});
  let attempts = 0;
  const requests = t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('www.vpngate.net')) return serverResponse(profile);
    if (String(url).endsWith('/geosite/cn.mrs')) {
      attempts++;
      if (attempts === 1) return new Response('unavailable', { status: 503 });
      if (attempts === 2) return new Response(new ReadableStream({
        start(controller) { controller.error(new TypeError('terminated')); },
      }));
    }
    return ruleResponse(url);
  });
  const result = await buildStatic('https://example.com/', output);
  assert.equal(result.rules, 5);
  assert.equal(result.count, 1);
  assert.equal(attempts, 3);
  assert.equal(requests.mock.callCount(), 8);
  assert.deepEqual(wait.mock.calls.map(call => call.arguments[0]), [1000, 2000]);
});

test('permanent rule errors and malformed MRS data are rejected immediately', {
  skip: !zlib.zstdDecompressSync,
}, async t => {
  const output = await outputDirectory(t);
  const wait = t.mock.method(timers, 'setTimeout', async () => {});
  let badRule = new Response('not found', { status: 404 });
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('www.vpngate.net')) return serverResponse('client');
    return String(url).endsWith('/geosite/cn.mrs') ? badRule : ruleResponse(url);
  });
  await assert.rejects(buildStatic('https://example.com/', output), /cn-domain \(HTTP 404\)/);
  badRule = new Response(zlib.zstdCompressSync(Buffer.alloc(14)));
  await assert.rejects(buildStatic('https://example.com/', output), /Invalid MRS/);
  assert.equal(wait.mock.callCount(), 0);
});

test('refuses to publish other files from a previously used output directory', {
  skip: !zlib.zstdDecompressSync,
}, async t => {
  const output = await outputDirectory(t);
  await writeFile(join(output, 'notes.txt'), 'unrelated file');
  await assert.rejects(buildStatic('https://example.com/project/', output), /Unexpected file/);
});

test('copies the site, translation module and all guides with the same relative URLs', async t => {
  const output = await outputDirectory(t);
  await copySiteAssets(output);
  for (const [file, source] of siteAssets) {
    assert.deepEqual(await readFile(join(output, file)), await readFile(source));
  }
  assert.ok(siteAssets.has('index.html') && siteAssets.has('i18n.mjs'));
  for (const locale of ['en', 'zh-CN', 'es', 'hi', 'ar', 'ja', 'ko']) {
    const image = await readFile(join(output, 'docs/images', locale + '-guide.png'));
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  }
});

async function testProfile(t) {
  const fixture = await outputDirectory(t);
  // Generate throwaway credentials so the fixture exercises the actual converter.
  const certFile = join(fixture, 'cert.pem');
  const keyFile = join(fixture, 'key.pem');
  const cert = spawnSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
    '-subj', '/CN=example.test', '-keyout', keyFile, '-out', certFile,
  ]);
  if (cert.error?.code === 'ENOENT') return t.skip('OpenSSL is required to generate a test certificate');
  assert.equal(cert.status, 0, 'OpenSSL should generate the temporary test certificate');
  const pem = (await readFile(certFile, 'utf8')).trim();
  const key = (await readFile(keyFile, 'utf8')).trim();
  return [
    'client', 'dev tun', 'proto udp', 'remote 192.0.2.25 1194', 'cipher AES-128-CBC',
    '<ca>', pem, '</ca>', '<cert>', pem, '</cert>', '<key>', key, '</key>',
  ].join('\n');
}

test('an existing subscription fetches revised rule bytes from a fresh Pages deployment', {
  skip: !zlib.zstdDecompressSync,
}, async t => {
  const profile = await testProfile(t);
  if (!profile) return;
  const first = await outputDirectory(t);
  const second = await outputDirectory(t);
  let revision = 1;
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('www.vpngate.net')) return serverResponse(profile);
    return ruleResponse(url, revision);
  });
  const base = 'https://example.com/pages/';
  await buildStatic(base, first);
  revision = 2;
  await buildStatic(base, second);
  for (const output of [first, second]) {
    const snapshot = JSON.parse(await readFile(join(output, 'api/servers.json'), 'utf8'));
    const subscription = await readFile(join(output, 'subscription.yaml'), 'utf8');
    assert.ok(subscription.startsWith('# VPN Gate snapshot (UTC): ' + new Date(snapshot.updatedAt).toISOString() + '\n'));
    assert.match(subscription, /^# OpenVPN relays: 1$/m);
  }
  const urls = async dir => [...(await readFile(join(dir, 'subscription.yaml'), 'utf8'))
    .matchAll(/^    url: (".*")$/gm)].map(match => JSON.parse(match[1]));
  const oldURLs = await urls(first);
  assert.equal(oldURLs.length, 5);
  assert.deepEqual(oldURLs, await urls(second));
  for (const url of oldURLs) {
    assert.ok(url.startsWith(base + 'rules/'));
    const path = url.slice(base.length);
    assert.match(path, /^rules\/[a-z-]+\.mrs$/);
    const current = zlib.zstdDecompressSync(await readFile(join(second, path)));
    assert.equal(current.readBigInt64BE(5), 2n);
  }
  assert.equal((await readFile(join(second, 'index.html'), 'utf8')).includes('<html'), true);
});
