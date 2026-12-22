import { launch, manualTime, url } from './browser.mjs';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 397, height: 786 }, hasTouch: true, isMobile: true });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + res.url());
  });
  await manualTime(p);
  await p.goto(url + '?dev#play');
  await p.waitForSelector('#devPanel[open]', { timeout: 60000 });
  assert.equal(await p.locator('[data-group="play"]').getAttribute('aria-pressed'), 'true');
  const menu = p.locator('#devSeries'),
    rows = p.locator('#devList [data-scene]');
  const count = await rows.count();
  const labels = await p.evaluate(async () => {
    const { catalog } = await import('./dev-catalog.js');
    const { investigations, excursions } = await import('./dev-challenges.js');
    const declared = investigations.concat(excursions).map((a) => a[0]);
    const paths = [];
    for (let i = 0; i < 3; i++) {
      const scenes = catalog(i).groups.find((g) => g.key === 'play').list;
      paths.push(scenes.map((s) => s.key));
      for (const task of scenes) {
        if (!task.title || !task.place || !task.series || typeof task.file !== 'function') throw Error(task.key);
        const d = task.file();
        if (!d || (!d.book && task.source)) throw Error(task.key + ' has no active story');
        if (task.source?.startsWith('windows/')) {
          const [, ch, n] = task.source.split('/');
          const w = d.book.routes.windows;
          if (w.episode !== ch - 1 || w.stage !== +n) throw Error(task.key + ' not ready');
        }
      }
    }
    return { declared, paths };
  });
  assert.deepEqual(labels.paths[0], labels.paths[1]);
  assert.deepEqual(labels.paths[0], labels.paths[2]);
  assert.equal(labels.declared.length + 11, count);
  assert.equal(new Set(labels.paths[0]).size, count);
  for (const k of labels.paths[0]) {
    assert.ok(
      existsSync(new URL('../../static/haven-cat/assets/dev/' + k.replace('/', '-') + '.jpg', import.meta.url)),
      k,
    );
  }
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await menu.selectOption('The Night School');
  assert.ok((await rows.count()) >= 5);
  await p.locator('#devSearch').fill('paw telescope');
  assert.equal(await rows.count(), 1);
  await rows.first().tap();
  await p.evaluate(() => __game.step(18, 1 / 30, false));
  assert.match(await p.evaluate(() => __game.near), /north glass/);
  await p.keyboard.press('BracketRight');
  await p.evaluate(() => __game.step(18, 1 / 30, false));
  assert.equal(p.url().split('#')[1], 'play/windows-33-4');
  await p.locator('#devBar .dOpen').tap();
  assert.equal(await menu.inputValue(), 'The Night School');
  await menu.selectOption('');
  await p.locator('#devSearch').fill('glider');
  await p.locator('[data-scene="play/places-air"]').tap();
  await p.evaluate(() => __game.step(30, 1 / 30, true));
  assert.match(await p.evaluate(() => __game.near), /Launch glider/);
  await p.locator('#prompt').tap();
  await p.evaluate(() => __game.step(42, 1 / 30, true));
  assert.ok(await p.evaluate(() => !!__game.cam.device));
  await p.locator('#devBar .dRunway').tap();
  await p.evaluate(() => __game.step(30, 1 / 30, false));
  assert.match(await p.evaluate(() => __game.near), /Launch glider/);
  assert.deepEqual(errors, []);
  console.log(
    count +
      ' Challenges. All jumps resolve on three paths. Story filters, touch, search, next, glider, reset and thumbnails passed.',
  );
} finally {
  await b.close();
}
