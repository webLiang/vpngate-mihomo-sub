import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { openCache } from '../cache.mjs';
import { handleRequest } from '../api.mjs';

// This upstream record can be browsed but has no convertible credentials.
const record = { ip: '192.0.2.1', countryShort: 'JP', configDataBase64: btoa('dev tap') };
const feed = () => ({ fetchedAt: new Date().toISOString(), servers: [record] });

async function cacheFile(t, initial) {
  const dir = await mkdtemp(join(tmpdir(), 'vpngate-mihomo-sub-cache-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, 'servers.json');
  if (initial) await writeFile(file, JSON.stringify(initial));
  return file;
}

const staleFeed = () => ({ ...feed(), fetchedAt: new Date(Date.now() - 600_000).toISOString() });

test('concurrent refreshes share one fetch and a restart reuses the saved snapshot', async t => {
  const file = await cacheFile(t);
  let calls = 0, finish;
  const getSnapshot = await openCache(file, () => {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  });
  const first = getSnapshot();
  const second = getSnapshot(true);
  finish(feed());
  const [a, b] = await Promise.all([first, second]);
  assert.equal(calls, 1);
  assert.equal(a, b);
  const restored = await openCache(file, () => { throw new Error('upstream offline'); });
  assert.deepEqual(await restored(), a);
  // Forced refresh with the upstream offline still returns the previous timestamp.
  assert.deepEqual(await restored(true), a);
});

test('a single update during startup gets the refreshed list when the disk cache is stale', async t => {
  const file = await cacheFile(t, staleFeed());
  const fresh = feed();
  const load = t.mock.fn(async () => fresh);
  const getSnapshot = await openCache(file, load);
  const [startup, client] = await Promise.all([getSnapshot(), getSnapshot()]);
  assert.equal(load.mock.callCount(), 1);
  assert.equal(startup, client);
  assert.equal(client.data.updatedAt, fresh.fetchedAt);
});

test('after five seconds only ordinary updates fall back while the same refresh continues', async t => {
  const stale = staleFeed();
  const file = await cacheFile(t, stale);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let finish;
  const load = t.mock.fn(() => new Promise(resolve => { finish = resolve; }));
  const getSnapshot = await openCache(file, load);
  const ordinary = getSnapshot();
  const forced = getSnapshot(true);
  t.mock.timers.tick(4_999);
  const waiting = Symbol();
  assert.equal(await Promise.race([ordinary, new Promise(resolve => setImmediate(resolve, waiting))]), waiting);
  t.mock.timers.tick(1);
  assert.equal((await ordinary).data.updatedAt, stale.fetchedAt);
  const fresh = feed();
  finish(fresh);
  const refreshed = await forced;
  assert.equal(refreshed.data.updatedAt, fresh.fetchedAt);
  assert.equal(await getSnapshot(), refreshed);
  const restored = await openCache(file, load);
  assert.deepEqual(await restored(), refreshed);
  assert.equal(load.mock.callCount(), 1);
});

test('a failed stale refresh keeps the old snapshot and backs off for 30 seconds', async t => {
  const stale = staleFeed();
  const file = await cacheFile(t, stale);
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const load = t.mock.fn(async () => { throw new Error('upstream offline'); });
  const getSnapshot = await openCache(file, load);
  const fallback = await getSnapshot();
  assert.equal(fallback.data.updatedAt, stale.fetchedAt);
  t.mock.timers.tick(29_999);
  assert.equal(await getSnapshot(), fallback);
  assert.equal(load.mock.callCount(), 1);
  t.mock.timers.tick(1);
  assert.equal(await getSnapshot(), fallback);
  assert.equal(load.mock.callCount(), 2);
});

test('API serves original records and gives subscription clients an error for an empty conversion', async () => {
  const snapshot = { data: { updatedAt: feed().fetchedAt, servers: [record] }, subscription: null };
  const call = (path, method = 'GET') => handleRequest(
    new Request('http://localhost' + path, { method }), () => snapshot, () => new Response(null, { status: 404 })
  );
  assert.deepEqual((await (await call('/api/servers')).json()).servers, [record]);
  assert.deepEqual(await (await call('/api/servers.json')).json(), snapshot.data);
  const head = await call('/api/servers.json', 'HEAD');
  assert.equal(head.status, 200);
  assert.match(head.headers.get('content-type'), /application\/json/);
  assert.equal(await head.text(), '');
  assert.equal((await call('/subscription.yaml')).status, 422);
  assert.equal(await (await call('/api/servers', 'HEAD')).text(), '');
  assert.equal((await call('/api/servers', 'POST')).status, 405);
});

test('subscription responses recommend a two-hour client refresh without changing JSON responses', async () => {
  const updatedAt = new Date().toISOString();
  const snapshot = { data: { updatedAt, servers: [record] }, subscription: { count: 1, yaml: 'mode: rule\n' } };
  const call = (path, method) => handleRequest(
    new Request('http://localhost' + path, { method }), () => snapshot, () => new Response(null, { status: 404 })
  );
  for (const method of ['GET', 'HEAD']) {
    const response = await call('/subscription.yaml', method);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('profile-update-interval'), '2');
    assert.equal(response.headers.get('X-Node-Count'), '1');
    assert.equal(response.headers.get('Last-Modified'), new Date(updatedAt).toUTCString());
    assert.equal(await response.text(), method === 'HEAD' ? '' : snapshot.subscription.yaml);
  }
  assert.equal((await call('/api/servers.json', 'GET')).headers.get('profile-update-interval'), null);
});
