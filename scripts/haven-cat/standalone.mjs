// Optional export. The website itself can be served without any build step.
import { readFileSync, writeFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { gameFiles, root as game } from './assets-list.mjs';

const { build } = createRequire(import.meta.url)('esbuild');
const read = (path) => readFileSync(resolve(game, path), 'utf8');
const mime = {
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.js': 'text/javascript',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
};
const encoded = (path) => readFileSync(resolve(game, path)).toString('base64');
const inline = (path) => 'data:' + mime[extname(path)] + ';base64,' + encoded(path);
const withImages = (s) =>
  s.replace(/(assets\/[a-z0-9_./-]+\.(?:png|jpg|woff2))(?:\?v=[a-z0-9]+)?/g, (_, file) => inline(file));
const licenses = [];
const credits = withImages(read('credits.html'))
  .replace(/href="((?:assets|vendor)\/[^"]+\.txt)"/g, (_, file) => {
    const id = 'license' + licenses.length;
    const content = read(file).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    licenses.push('<pre style="white-space:pre-wrap;font-size:.83rem" id="' + id + '">' + content + '</pre>');
    return 'href="#' + id + '"';
  })
  .replace(/<footer>[\s\S]*?<\/footer>/, licenses.join('\n'));
const files = gameFiles.map((path) => [path, mime[extname(path)], encoded('assets/' + path)]);

const init = `
  import {embedded} from './assets.js';
  for (const [path, type, data] of ${JSON.stringify(files)}) {
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data), c=>c.charCodeAt(0));
    embedded.set(path,URL.createObjectURL(new Blob([bytes],{type})));
  }
  document.querySelector('footer a').href = URL.createObjectURL(new Blob([${JSON.stringify(credits)}],{type:'text/html'}));
  import {startupError} from './startup.js';
  import('./game.js').catch(startupError);
`;
const { outputFiles } = await build({
  stdin: { contents: init, resolveDir: game },
  alias: { three: resolve(game, 'vendor/three.module.min.js') },
  platform: 'browser',
  define: { __HAVEN_PACKED__: 'true' },
  format: 'esm',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
  write: false,
});
// Keep the credits and licenses readable offline, without opening file URLs.
const script = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = withImages(
  read('index.html')
    .replace(/<meta (?:property="og:|name="twitter:)[^>]*>/g, '')
    .replace(/<link\b[^>]*\brel="(?:preload|modulepreload|stylesheet)"[^>]*>/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(
      '</head>',
      () =>
        '<style>' +
        Array.from(read('index.html').matchAll(/<link rel="stylesheet" href="([^?"]+)/g), (m) => read(m[1])).join(
          '\n',
        ) +
        '</style>\n</head>',
    ),
)
  .replace('href="credits.html"', 'href="#"')
  .replace('</body>', () => '<script type="module">' + script + '</script>\n</body>');
const out = resolve(process.argv[2] || 'Haven-Cat.html');
writeFileSync(out, html);
if (process.argv[3]) writeFileSync(resolve(process.argv[3]), credits);
console.log('Wrote', out, 'with', files.length, 'embedded game files');
