import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const base = resolve('public/assets');
const manifest = JSON.parse(await readFile(resolve(base, 'source-manifest.json'), 'utf8'));
for (let start = 0; start < manifest.assets.length; start += 6) {
  await Promise.all(manifest.assets.slice(start, start + 6).map(async ({ path, url }) => {
    const target = resolve(base, path);
    if (!target.startsWith(base + '\\') && !target.startsWith(base + '/')) throw new Error('Invalid asset path');
    try { await readFile(target); return; } catch { /* Download only missing exports. */ }
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`Asset ${path}: HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (path.endsWith('.png') && ![137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v)) throw new Error(`Asset ${path}: not a PNG`);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes);
    console.log(`${path}: ${bytes.length} bytes`);
  }));
}
