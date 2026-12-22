// Build a portable static folder. Only the compiled entry points are used
// here, even when testing the extracted zip from a local HTTP server.
import { execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  rmSync,
  statSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteAssets, root } from './assets-list.mjs';

const output = resolve(process.argv[2] || 'Haven-Cat-web.zip');
if (!/\.zip$/i.test(output)) throw Error('Expected an output path ending in .zip');
execFileSync(process.execPath, [fileURLToPath(new URL('./revision.mjs', import.meta.url)), '--check'], {
  stdio: 'inherit',
});
const source = readFileSync(join(root, 'index.html'), 'utf8');
const version = source.match(/\.\/web\/game\.js\?v=([a-f0-9]+)/)?.[1];
if (!version) throw Error('Website bundle version missing.');
const styles = [...source.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map((m) => m[1]);
const packed = source.replace(
  /<script type="importmap">[\s\S]*?<\/script>\s*<script type="module">[\s\S]*?<\/script>/,
  `<link rel="modulepreload" href="./web/chunk.js?v=${version}">
<link rel="modulepreload" href="./web/game.js?v=${version}">
<script type="module">
  import { startupError } from './startup.js?v=${version}';
  import('./web/game.js?v=${version}').catch(startupError);
</script>`,
);
if (packed.includes('importmap') || packed === source) throw Error('Check the website entry script.');
const files = [
  'credits.html',
  'startup.js',
  'web/chunk.js',
  'web/dev.js',
  'web/game.js',
  'vendor/LICENSE.txt',
  'vendor/meshopt-LICENSE.txt',
  'vendor/fflate-LICENSE.txt',
  'vendor/stb-vorbis-LICENSE.txt',
  ...styles,
  ...siteAssets.map((n) => 'assets/' + n),
];
const scratch = mkdtempSync(join(tmpdir(), 'haven-release-'));
const dir = join(scratch, 'haven-cat');
try {
  mkdirSync(dir);
  writeFileSync(join(dir, 'index.html'), packed);
  for (const name of files) {
    const target = join(dir, name);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(root, name), target);
    if (!statSync(target).size) throw Error('Empty file ' + name);
  }
  for (const file of ['index.html', 'credits.html', ...styles]) {
    const page = readFileSync(join(dir, file), 'utf8');
    for (const [, ref] of page.matchAll(/(?:href="|src="|url\(["']?)([^"'\)?#]+)/g)) {
      if (/^(?:[a-z]+:|\/\/)/i.test(ref)) continue;
      if (!existsSync(resolve(dir, dirname(file), ref))) throw Error(file + ' missing ' + ref);
    }
  }
  const archive = join(scratch, 'release.zip');
  execFileSync('zip', ['-qrX', archive, 'haven-cat'], { cwd: scratch });
  execFileSync('unzip', ['-tq', archive]);
  mkdirSync(dirname(output), { recursive: true });
  copyFileSync(archive, output);
  console.log(
    'Verified',
    basename(output),
    files.length + 1,
    'files,',
    (statSync(output).size / 1048576).toFixed(1),
    'MiB',
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
