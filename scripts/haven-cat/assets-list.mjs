// Paths relative to static/haven-cat/assets. The offline export and website
// use identical scenery and recordings, including the on-demand decoder.
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { modelPacks, texturePacks, MUSIC, VOICES, AMBIENCE } from '../../static/haven-cat/assets.js';
export const root = fileURLToPath(new URL('../../static/haven-cat/', import.meta.url));
export const scenery = [
  't/terrace_d.jpg',
  ...Object.keys({ ...modelPacks, ...texturePacks }).map((pack) => 'scene/' + pack + '.zip'),
];
export const gameFiles = [
  ...scenery,
  'prints/left.jpg',
  'prints/right.jpg',
  'prints/shutter.jpg',
  'rat.png',
  'cat.png',
  'audio/foley.mp3',
  'audio/vorbis.js',
  ...MUSIC.map((name) => 'audio/' + name + '.ogg'),
  ...[...VOICES, ...AMBIENCE].flatMap((name) => ['audio/' + name + '.mp3', 'audio/' + name + '.ogg']),
  ...readdirSync(join(root, 'assets/dev'))
    .filter((name) => name.endsWith('.jpg'))
    .sort()
    .map((name) => 'dev/' + name),
];
export const siteAssets = [
  ...gameFiles,
  'courtyard.jpg',
  ...readdirSync(join(root, 'assets/font'))
    .filter((name) => /\.(txt|woff2)$/.test(name))
    .sort()
    .map((name) => 'font/' + name),
];
