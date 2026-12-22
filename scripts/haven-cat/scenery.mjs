// Standard ZIPs are the editable source assets. Keep their original filenames,
// date fields and ordering stable. Loose files are optional replacements.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { zipSync, unzipSync } from 'fflate';
import { modelPacks, texturePacks, MODELS, TEXTURES } from '../../static/haven-cat/assets.js';
import { root } from './assets-list.mjs';
import assert from 'node:assert/strict';

export function scenery(verify) {
  const dir = join(root, 'assets', 'scene');
  const all = new Map();
  if (!verify) mkdirSync(dir, { recursive: true });
  for (const name of Object.keys({ ...modelPacks, ...texturePacks })) {
    const path = join(dir, name + '.zip');
    if (existsSync(path)) {
      for (const [k, data] of Object.entries(unzipSync(readFileSync(path)))) all.set(k, data);
    }
  }
  function build(groups, names, folder, ext, level) {
    assert.deepEqual(Object.values(groups).flat().sort(), [...names].sort(), 'Scenery list mismatch');
    for (const [name, keys] of Object.entries(groups)) {
      const src = {};
      for (const key of keys) {
        const file = folder + '/' + key + ext;
        const input = join(root, 'assets', file);
        const bytes = existsSync(input) ? readFileSync(input) : all.get(file);
        if (!bytes?.length) throw Error('Missing scene asset ' + file);
        src[file] = bytes;
      }
      const path = join(dir, name + '.zip');
      const bytes = zipSync(src, { level, mtime: new Date(2000, 0, 1) });
      if (existsSync(path) && readFileSync(path).equals(bytes)) continue;
      if (verify) throw Error('Stale ' + name + '.zip — run pnpm revision.');
      writeFileSync(path, bytes);
    }
  }
  build(modelPacks, MODELS, 'm', '.glb', 9);
  build(texturePacks, TEXTURES.filter((n) => n !== 'terrace_d'), 't', '.jpg', 0);
}
