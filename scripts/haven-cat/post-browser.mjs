// Use real taps on the enamel, interrupt a weigh-in, then restore the file.
import { launch, manualTime, url } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import { caseAt, fruitNo, heavy } from '../../static/haven-cat/post-weigh.js';
import assert from 'node:assert/strict';
const seed = 5764319;
const browser = await launch();
try {
  const p = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 816 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await manualTime(p);
  const start = {
    ...dawn,
    edition: 4,
    book: {
      landing: [5.149, 3.158, 14.093, 0, 0, Math.PI, 0.307],
      phase: 1.467,
      focus: 'windows',
      routes: {
        windows: { episode: 61, stage: 4, seed, decisions: { lampWound: true, linenStop: true, applePost: true } },
      },
    },
  };
  await p.addInitScript((save) => {
    if (!localStorage.length) localStorage.setItem('haven-cat.lights.v2', JSON.stringify(save));
  }, start);
  async function resume() {
    await p.goto(url);
    await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
    const state = await p.evaluate(async () => {
      const g = window.__game;
      const { THREE: T } = await import('./engine.js');
      const { keyX, keyY, faceZ, logZ } = await import('./post-enamel.js');
      const r = g.continuation.active.run;
      window.tick = (n = 1, draw = false) => g.step(n, 1 / 30, draw);
      window.keyOnScreen = (key) => {
        const job = g.cam.device.job;
        const v = job.frame(innerWidth / innerHeight);
        const lens = new T.PerspectiveCamera(v.fov, innerWidth / innerHeight, 0.01, 100);
        lens.position.copy(v.eye);
        lens.lookAt(v.focus);
        lens.updateMatrixWorld();
        const { x, y, z } = r.sites[0].point;
        const u = key === 15 ? 0.444 : key >= 12 ? (key - 13) * 0.422 : keyX(key);
        const h = key === 15 ? 1.18 : key >= 12 ? (job.reading ? 0.2 : 0.106) : keyY(key);
        const point = new T.Vector3(x - u, y + h, z + 0.034 - (job.reading ? logZ : faceZ)).project(lens);
        return [((point.x + 1) * innerWidth) / 2, ((1 - point.y) * innerHeight) / 2].map(Math.round);
      };
      window.info = () => [r.e, r.s, g.cam.device?.job?.book.row, g.cam.device?.job?.book.count, r.d.weighings];
      tick(32, true);
      return [g.near, ...g.P.pos.toArray(), r.e, r.s];
    });
    console.log('At the post office', state);
    assert.equal(state[0], 'Work the balance');
    await p.locator('#prompt').tap();
    await p.evaluate(() => tick(32, true));
  }
  const tap = async (key) => {
    const pt = await p.evaluate((k) => keyOnScreen(k), key);
    await p.touchscreen.tap(...pt);
    await p.evaluate(() => tick(1));
  };
  const info = () => p.evaluate(() => info());
  await resume();
  await tap(14);
  await tap(0);
  await tap(12);
  assert.ok(await p.evaluate(() => __game.cam.device.job.message.includes('readings')));
  for (const [i, row] of ['000022221111', '011100021222', '101202102012'].entries()) {
    await tap(12);
    for (const [j, digit] of [...row].entries()) for (let k = 0; k < +digit; k++) await tap(j);
    assert.equal((await info())[2], row);
    await tap(13);
    if (!i) {
      await resume();
      assert.equal((await info())[2], row);
      await p.setViewportSize({ width: 844, height: 390 });
    }
    await p.evaluate(() => tick(42, true));
    assert.equal((await info())[3], i + 1);
    await tap(15);
    assert.equal(await p.evaluate(() => __game.cam.device.job.reading), true);
    await tap(13);
    assert.equal(await p.evaluate(() => __game.cam.device.job.reading), false);
  }
  const target = caseAt(seed);
  await tap(14);
  await tap(fruitNo(target));
  await tap(heavy(target) ? 14 : 12);
  assert.equal((await info())[4], 3);
  await p.evaluate(() => {
    for (let i = 0; i < 40 && __game.dialog.open; i++) {
      __game.action('KeyE');
      tick(6);
    }
  });
  assert.equal((await info())[1], 5);
  assert.deepEqual(errors, []);
  console.log('Post resumed and solved on portrait and landscape touchscreens.');
} finally {
  await browser.close();
}
