// Real browser navigation and real asset completions. Withhold texture
// and model packs to cover slow connections, out-of-order arrivals and retry.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { launch, url } from './browser.mjs';
import { MODELS, TEXTURES, modelPacks, texturePacks } from '../../static/haven-cat/assets.js';

const b = await launch(),
  errors = [];
const shots = process.env.HAVEN_SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const capture = async (p, id) => {
  if (shots) await p.screenshot({ path: shots + '/' + id + '.jpg', quality: 94 });
};
const title = async (p) => {
  await p.waitForSelector('#titleList .chosen', { timeout: 60000 });
  await p.locator('#loading').waitFor({ state: 'hidden' });
  assert.equal(await p.locator('#err').isVisible(), false);
  assert.equal(await p.locator('#hud').isVisible(), false);
};
const main = 'haven-cat.lights.v2',
  second = 'haven-cat.encore.v2',
  active = 'haven-cat.active.v2';
const seed = JSON.stringify({
  edition: 3,
  chapter: 0,
  flags: { met: true },
  name: 'Juniper',
  wallet: { cash: 176, bets: [] },
  seconds: 120,
});
const newPage = async (options = {}) => {
  const p = await b.newPage(options);
  p.setDefaultTimeout(25000);
  p.on('pageerror', (e) => {
    console.error(e.message);
    errors.push(e.stack || e.message);
  });
  return p;
};
const storage = (p) =>
  p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('haven-cat.'))));
const pause = async (p) => {
  await p.keyboard.press('Escape');
  await p.locator('#journal[open]').waitFor();
  await p.locator('#toTitle').click();
  await title(p);
};
try {
  const p = await newPage({ viewport: { width: 1440, height: 876 } });
  const { promise: finishModel, resolve: letModel } = Promise.withResolvers();
  const { promise: finishImage, resolve: letImage } = Promise.withResolvers();
  const count = async (images, models) =>
    p.waitForFunction(
      ([images, models]) => {
        const line = document.getElementById('loadCount').textContent;
        return line.includes(images + ' textures') && line.includes(models + ' models');
      },
      [images + ' / ' + TEXTURES.length, models + ' / ' + MODELS.length],
    );
  await p.addInitScript(() => {
    window.changes = [];
    addEventListener('DOMContentLoaded', () => {
      const bar = document.getElementById('loadTrack');
      new MutationObserver(() => changes.push(+bar.getAttribute('aria-valuenow'))).observe(bar, {
        attributes: true,
        attributeFilter: ['aria-valuenow'],
      });
    });
    const start = AudioBufferSourceNode.prototype.start;
    window.music = [];
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer?.duration > 38 && !this.loop && args[2] > 32) music.push(this);
      return start.apply(this, args);
    };
  });
  await p.route('**/assets/scene/house.zip*', async (route) => {
    await finishModel;
    await route.continue();
  });
  await p.route('**/assets/scene/normals.zip*', async (route) => {
    await finishImage;
    await route.continue();
  });
  await p.goto(url + '?release', { waitUntil: 'domcontentloaded' });
  await count(TEXTURES.length - texturePacks.normals.length, MODELS.length - modelPacks.house.length);
  assert.ok(await p.locator('#loading').isVisible());
  assert.equal(await p.locator('#titleScreen').isVisible(), false);
  assert.deepEqual(await storage(p), {});
  await p.waitForTimeout(280);
  await capture(p, 'loading');
  letImage();
  await count(TEXTURES.length, MODELS.length - modelPacks.house.length);
  assert.ok(+(await p.locator('#loadTrack').getAttribute('aria-valuenow')) < 100);
  await p.keyboard.press('Enter');
  assert.equal(await p.locator('#hud').isVisible(), false);
  letModel();
  await title(p);
  const values = await p.evaluate(() => changes);
  assert.equal(values.at(-1), 100);
  assert.ok(values.length >= 8 && values.every((n, i) => n >= 0 && n <= 100 && (!i || n >= values[i - 1])));
  console.log(
    'Asset gates released in order. Overall progress',
    values.length,
    'samples ending',
    values.slice(-6),
  );
  await capture(p, 'title');
  assert.ok(!(await p.locator('#continueGame').isVisible()));
  assert.equal(await p.evaluate(() => document.activeElement.id), 'newGame');
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#filesPage');
  assert.equal(await p.locator('#filesPage .empty').count(), 4);
  assert.ok(!(await p.locator('#mapTab').isVisible()));
  await p.keyboard.press('Escape');
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#helpPage');
  await capture(p, 'settings');
  await p.locator('#tracking').click();
  await p.locator('#assist').click();
  await p.locator('#resume').click();
  await p.locator('#themeMusic').click();
  await p.waitForFunction(() => window.music.length === 1);
  assert.equal(await p.locator('#themeMusic').getAttribute('aria-pressed'), 'true');
  await p.evaluate(
    () =>
      (window.music[0].onended = () => {
        window.faded = true;
      }),
  );
  assert.deepEqual(await storage(p), {});
  await p.keyboard.press('Home');
  await p.keyboard.press('Enter');
  await p.waitForSelector('body.play');
  await p.waitForFunction(() => window.faded);
  assert.ok(JSON.parse((await storage(p))[main]).chapter === 0);
  await pause(p);
  assert.match(await p.locator('#continueInfo').innerText(), /File 1/);
  const before = await storage(p);
  await p.waitForTimeout(1050);
  await p.keyboard.press('f');
  await p.keyboard.press('q');
  assert.deepEqual(await storage(p), before);
  await p.locator('#newGame').click();
  await p.locator('#hud').waitFor();
  const after = await storage(p);
  assert.equal(after[main], before[main]);
  assert.equal(after[active], '1');
  assert.ok(after[second]);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await title(p);
  assert.match(await p.locator('#continueInfo').innerText(), /File 2/);
  await p.locator('#titleFiles').click();
  await p.locator('[data-slot="0"] .sf-main').click();
  await p.locator('#hud').waitFor();
  assert.equal((await storage(p))[active], '0');
  await p.close();
  console.log('Menu, audio teardown, no autosave at title, new file, return, resume and file switch passed.');

  const t = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await t.addInitScript(
    ([main, seed]) => {
      localStorage.setItem(main, seed);
      window.pad = [];
      Object.defineProperty(navigator, 'getGamepads', {
        configurable: true,
        value: () => [{ connected: true, axes: [0, 0], buttons: pad }],
      });
    },
    [main, seed],
  );
  await t.goto(url);
  await title(t);
  assert.deepEqual(await storage(t), { [main]: seed });
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [667, 375],
    [1024, 1000],
    [768, 1024],
  ]) {
    await t.setViewportSize({ width, height });
    await t.waitForTimeout(180);
    const layout = await t.evaluate(() => {
      const buttons = [...document.querySelectorAll('#titleList > :not([hidden]),#themeMusic')];
      return buttons.map((el) => {
        const rect = el.getBoundingClientRect();
        return [
          el.id,
          rect.top >= 0 &&
            rect.bottom <= innerHeight &&
            rect.left >= 0 &&
            rect.right <= innerWidth &&
            el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)),
        ];
      });
    });
    assert.ok(
      layout.every(([_, ok]) => ok),
      width + 'x' + height + ' ' + JSON.stringify(layout),
    );
    await capture(t, 'menu-' + width);
  }
  await t.setViewportSize({ width: 390, height: 844 });
  await t.locator('#titleSettings').tap();
  await t.locator('#helpPage').waitFor();
  const aboveFold = () =>
    t.evaluate(() => {
      const box = document.getElementById('helpPage').getBoundingClientRect();
      return ['musicVolume', 'tracking', 'quality'].every((id) => {
        const r = document.getElementById(id).getBoundingClientRect();
        return r.top >= box.top && r.bottom <= box.bottom;
      });
    });
  assert.ok(await aboveFold());
  await capture(t, 'phone-settings');
  await t.locator('#helpPage').evaluate((page) => (page.scrollTop = page.scrollHeight));
  await t.locator('#close').tap();
  await t.locator('#titleSettings').tap();
  assert.ok(await aboveFold());
  await t.locator('#resume').tap();
  await t.locator('#titleFiles').tap();
  await t.locator('[aria-label="Import into file 2"]').tap({ trial: true });
  await t.locator('#close').tap();
  assert.deepEqual(await storage(t), { [main]: seed });
  // Returning from the file picker keeps that button selected.
  await t.keyboard.press('Home');
  await t.waitForSelector('#continueGame.chosen');
  const pad = (k, down) =>
    t.evaluate(
      ([k, down]) => {
        pad[k] = { pressed: down };
      },
      [k, down],
    );
  await pad(13, true);
  await t.waitForSelector('#newGame.chosen');
  await pad(13, false);
  await pad(12, true);
  await t.waitForSelector('#continueGame.chosen');
  await pad(12, false);
  await pad(0, true);
  await t.waitForSelector('body.play');
  await t.waitForTimeout(240);
  assert.deepEqual(await t.evaluate(() => [__game.P.pos.y, __game.P.onGround, __game.story.wallet.cash]), [
    0,
    true,
    176,
  ]);
  await pad(0, false);
  await t.keyboard.press('Escape');
  await t.locator('#toTitle').waitFor();
  await capture(t, 'phone-pause');
  await t.locator('#toTitle').tap();
  await title(t);
  await t.locator('#continueGame').tap();
  await t.locator('#hud').waitFor();
  await t.close();
  console.log('Responsive layouts, untouched named save, controller, no phantom jump and touch passed.');

  const r = await newPage({ viewport: { width: 966, height: 640 } });
  await r.route('**/assets/scene/animals.zip*', (route) => route.fulfill({ status: 503, body: 'Unavailable' }));
  await r.goto(url + '?release', { waitUntil: 'domcontentloaded' });
  await r.waitForSelector('#err button', { timeout: 50000 });
  assert.ok(!(await r.locator('#titleScreen').isVisible()));
  assert.deepEqual(await storage(r), {});
  await capture(r, 'failed');
  await r.unroute('**/assets/scene/animals.zip*');
  await r.locator('#err button').click();
  await title(r);
  await r.close();
  const safe = await newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await safe.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Storage unavailable');
      },
    });
  });
  await safe.goto(url + '?release');
  await title(safe);
  assert.match(await safe.innerText('#titleNotice'), /Temporary/);
  assert.equal(await safe.locator('#continueGame').isVisible(), false);
  await capture(safe, 'temporary');
  await safe.locator('#newGame').tap();
  await safe.waitForSelector('body.play');
  await pause(safe);
  assert.ok(await safe.locator('#continueGame').isVisible());
  await capture(safe, 'temporary-continue');
  await safe.close();
  console.log('Temporary session and return with blocked storage and reduced motion passed.');
  assert.deepEqual(errors, []);
  console.log('Missing model and actual retry passed.');
} finally {
  await b.close();
}
