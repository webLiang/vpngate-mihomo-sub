import { handleRequest, makeSnapshot, ttlSeconds } from './api.mjs';
import { fetchServers } from './vpngate.mjs';

export default {
  async fetch(request, env, ctx) {
    const cache = caches.default;
    const key = new Request(new URL('/__vpngate-mihomo-sub_snapshot_v2', request.url));
    async function getSnapshot(force) {
      if (!force) {
        const hit = await cache.match(key);
        if (hit) return hit.json();
      }
      const snapshot = makeSnapshot(await fetchServers());
      ctx.waitUntil(cache.put(key, Response.json(snapshot, {
        headers: { 'Cache-Control': 'public, max-age=' + ttlSeconds },
      })));
      return snapshot;
    }
    return handleRequest(request, getSnapshot, req => env.ASSETS.fetch(req));
  },
};
