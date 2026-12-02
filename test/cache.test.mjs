import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { openCache } from '../cache.mjs';
import { handleRequest } from '../api.mjs';

// This upstream record can be browsed but has no convertible credentials.
const record = { ip: '192.0.2.1', countryShort: 'JP', configDataBase64: btoa('dev tap') };
const feed = () => ({ fetchedAt: new Date().toISOString(), servers: [record] });

test('concurrent refreshes share one fetch and a restart reuses the saved snapshot', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'vpngate-mihomo-sub-cache-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, 'servers.json');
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
