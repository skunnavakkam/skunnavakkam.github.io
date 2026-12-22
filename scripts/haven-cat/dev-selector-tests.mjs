// Exercise the actual selection controls and player prompts on desktop and touch.
// Browser contexts are disposable. The ordinary save slots must stay unchanged.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';

const browser = await launch();
try {
  for (const touch of [false, true]) {
    const p = await browser.newPage({
      viewport: touch ? { width: 360, height: 780 } : { width: 1160, height: 686 },
      hasTouch: touch,
      isMobile: touch,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await manualTime(p);
    await p.goto(url + '?dev');
    await p.waitForFunction(() => window.__game, null, { timeout: 70000 });
    p.setDefaultTimeout(8000);
    const before = await p.evaluate(() => ({ ...localStorage }));
    const press = (sel) => (touch ? p.locator(sel).tap() : p.locator(sel).click());
    const use = () => (touch ? press('#prompt') : p.keyboard.press('e'));
    const open = () => (touch ? press('#devBar .dOpen') : p.keyboard.press('F2'));
    const group = (id) => press('[data-group="' + id + '"]');
    const scene = (id) => press('[data-scene="' + id + '"]');
    const tick = (n = 15) =>
      p.evaluate((n) => {
        const g = __game;
        g.step(n, 1 / 30, true);
        return {
          key: location.hash.slice(1),
          near: g.near,
          flight: document.body.dataset.flight,
          wall: g.passage.mode,
          cart: g.story.book?.routes?.annex?.cart,
          x: g.P.pos.x,
          yaw: g.cam.yaw,
          d: g.cam.d,
        };
      }, n);
    const pictures = () =>
      p.locator('#devList img').evaluateAll(async (images) => {
        for (const img of images) img.loading = 'eager';
        await Promise.all(images.map((img) => img.decode()));
        return images.every((img) => img.naturalWidth >= 160 && img.naturalHeight >= 90);
      });
    const row = p.locator('#devList [data-scene]');
    const search = p.locator('#devSearch');

    assert(await pictures());
    // Quick jumps have their own titles. A single moment can be listed in
    // Quick jumps, Challenges and its own story, but needs one search hit.
    for (const [q, target] of [
      ['The reunion', 'windows/49/0'],
      ['At the Lanterns', 'windows/49/0'],
      ['Launch the glider', 'places/air'],
      ['House mouse', 'places/walls'],
      ['The Swallowtail Reel', 'chorus/15'],
    ]) {
      await search.fill(q);
      assert.equal(await row.first().getAttribute('data-scene'), target, q);
    }
    for (const q of ['The hanging keys', 'Drive the tram', 'The Swallowtail Reel']) {
      await search.fill(q);
      assert.equal(await row.count(), 1, q);
    }
    await group('play');
    if (!touch) assert.equal(await p.evaluate(() => document.activeElement.dataset.group), 'play');
    const inventory = await p.evaluate(async () => {
      const { catalog, historyCount } = await import('./dev-catalog.js');
      const courses = (i) => catalog(i).groups.find((g) => g.key === 'play').list;
      const list = courses(0);
      const keys = list.map((s) => s.key);
      return {
        keys,
        unique: new Set(list.map((s) => s.source || s.key)).size,
        series: list.find((s) => s.key === 'play/annex-22').series,
        stable: Array.from({ length: historyCount }, (_, i) =>
          courses(i)
            .map((s) => s.key)
            .join(),
        ).every((k) => k === keys.join()),
      };
    });
    const keys = await row.evaluateAll((rows) => rows.map((b) => b.dataset.scene));
    assert(keys.length >= 226);
    assert.deepEqual(keys, inventory.keys);
    assert.equal(keys.length, inventory.unique);
    assert(inventory.stable);
    assert(await pictures());

    // Enter a wall, change scene inside it, launch during the next visit
    // and replay. A free flight and its challenge alias need the same controls.
    await search.fill('house mouse');
    if (touch) await scene('play/places-walls');
    else await search.press('Enter');
    assert.match((await tick()).near, /mouse/i);
    await use();
    assert.equal((await tick(65)).wall, 'inside');
    await open();
    await group('quick');
    await scene('places/air');
    assert.equal((await tick()).flight, 'runway');
    await use();
    assert.equal((await tick(28)).flight, 'glide');
    await press('#devBar .dRunway');
    assert.equal((await tick()).flight, 'runway');
    await open();
    await group('play');
    await search.fill('launch the glider');
    await scene('play/places-air');
    assert.equal((await tick()).flight, 'runway');
    await use();
    assert.equal((await tick(20)).flight, 'glide');
    await open();
    await p.locator('#devSeries').selectOption(inventory.series);
    const series = await row.evaluateAll((rows) => rows.map((b) => b.dataset.scene));
    await scene('play/annex-22');
    const start = await tick();
    assert(!start.flight);
    assert.equal(start.near, 'Ride east');
    assert.equal(start.cart, 10);
    await use();
    const end = await tick(99);
    assert.equal(end.cart, 14);
    assert(end.x > start.x + 7);
    await press('#devBar .dNav:nth-child(3)');
    assert.equal((await tick()).key, series[series.indexOf(start.key) + 1]);
    await open();
    await p.locator('#devSeries').selectOption('');
    await scene('play/annex-18');
    const arrival = await tick(2);
    const still = await tick(152);
    assert(still.d > 1.1 && Math.abs(arrival.yaw - still.yaw) < 0.01, 'The camera moved inside the lectern.');
    assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), before);
    assert.deepEqual(errors, []);
    console.log(
      touch ? 'Touch' : 'Desktop',
      keys.length,
      'pictures, aliases, story paths, wall, glider, carriage and stationary camera passed.',
    );
    await p.close();
  }
} finally {
  await browser.close();
}
