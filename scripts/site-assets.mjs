import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const uiFiles = ['index.html', 'style.css', 'app.js', 'i18n.mjs', 'subscription.mjs'];
const guideFiles = ['en', 'zh-CN', 'es', 'hi', 'ar', 'ja', 'ko'].map(locale => `docs/images/${locale}-guide.png`);
export const siteAssets = new Map([
  ...uiFiles.map(file => [file, join(project, 'public', file)]),
  ...guideFiles.map(file => [file, join(project, file)]),
]);

export async function copySiteAssets(output) {
  for (const [file, source] of siteAssets) {
    const dest = join(output, file);
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(source, dest);
  }
}
