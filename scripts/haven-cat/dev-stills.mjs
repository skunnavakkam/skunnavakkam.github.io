// Capture the game's own views. The web build streams only the thumbnails
// actually on screen in the Challenges list. No user profile is involved.
import { launch, manualTime, url } from './browser.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const destination =
  process.env.DIR || fileURLToPath(new URL('../../static/haven-cat/assets/dev/', import.meta.url));
mkdirSync(destination, { recursive: true });
const match = new RegExp(process.argv[2] || '.');
const b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 848, height: 490 } });
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await manualTime(p);
  await p.goto(url + '?dev');
  await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
  const scenes = await p.evaluate(async () => {
    const { catalog } = await import('./dev-catalog.js');
    const { renderer } = await import('./engine.js');
    const g = __game;
    const c = document.createElement('canvas'),
      ctx = c.getContext('2d', { alpha: false });
    c.width = 286;
    c.height = 164;
    ctx.imageSmoothingQuality = 'high';
    window.photo = (key, frames) => {
      history.replaceState(null, '', '#' + key);
      dispatchEvent(new PopStateEvent('popstate'));
      if (document.getElementById('devPanel').open) throw Error('Missing ' + key);
      g.step(18, 1 / 30, false);
      const interaction = g.near;
      if (frames) {
        g.action('KeyE');
        if (key === 'play/rhythm') {
          g.step(4, 1 / 30, false);
          g.action('KeyE');
        }
        g.step(frames, 1 / 30, false);
      }
      g.step(1, 1 / 30, true);
      ctx.drawImage(renderer.domElement, 0, 0, c.width, c.height);
      return [interaction, c.toDataURL('image/jpeg', 0.81).split(',')[1]];
    };
    return catalog()
      .groups.find((g) => g.key === 'play')
      .list.map((s) => s.key);
  });
  const moments = {
    'places-walls': 67,
    rhythm: 48,
    bowling: 34,
    echo: 32,
    pantry: 22,
    cups: 31,
    ribbon: 22,
    breaker: 30,
    climb: 39,
    flame: 15,
    'windows-3-2': 42,
    'windows-32-2': 42,
    'windows-36-2': 37,
    'windows-46-1': 46,
    'windows-51-1': 39,
    'windows-52-5': 42,
    'windows-62-4': 49,
  };
  for (const key of scenes) {
    if (!match.test(key)) continue;
    const id = key.slice(5);
    const frames = moments[id] ?? 0;
    const [label, img] = await p.evaluate(([k, n]) => window.photo(k, n), [key, frames]);
    console.log(key, label, Math.round(img.length * 0.75));
    writeFileSync(join(destination, key.replace('/', '-') + '.jpg'), Buffer.from(img, 'base64'));
  }
  if (errors.length) throw Error(errors.join('\n'));
} finally {
  await b.close();
}
