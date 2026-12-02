import { mkdtemp, mkdir, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { copySiteAssets } from './site-assets.mjs';

const wrangler = fileURLToPath(new URL('../.wrangler/', import.meta.url));
await mkdir(wrangler, { recursive: true });
const staging = await mkdtemp(join(wrangler, 'build-assets-'));
const assets = join(wrangler, 'site-assets');
try {
  await copySiteAssets(staging);
  await rm(assets, { recursive: true, force: true });
  await rename(staging, assets);
} finally {
  await rm(staging, { recursive: true, force: true });
}
