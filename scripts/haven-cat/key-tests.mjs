import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
import { cuts, shared, description, lock } from '../../static/haven-cat/key-cuts.js';
import assert from 'node:assert/strict';
assert.equal(new Set(cuts.map(description)).size, 16);
let worst = 0;
for (const target of cuts) {
  assert.equal(lock({ data: { seed: target * 64 + 1 } }), target);
  for (let first = 0; first < 16; first++) {
    let candidates = cuts.slice(),
      guess = first,
      n = 1;
    while (guess !== target) {
      const rings = shared(target, guess);
      const left = candidates.filter((c) => shared(c, guess) === rings);
      assert.ok(left.length < candidates.length && left.includes(target));
      candidates = left;
      guess = left[0];
      n++;
    }
    worst = Math.max(worst, n);
  }
}
assert.ok(worst <= 6);
console.log('Every cutting can be identified within ' + worst + ' questions on all 256 starts.');
const b = await launch(),
  errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1080, height: 700 }, hasTouch: true });
  p.on('pageerror', (e) => errors.push(e.message));
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  await p.evaluate(() => {
    const g = __game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 50, stage: 1, work: {}, seed: 85, trip: { perch: null } });
    Object.assign(r.d, { teaReply: 'sable', rideReady: true });
    g.continuation.sync();
    r.save();
  });
  const tick = (n) => p.evaluate((n) => __game.step(n, 1 / 30, false), n);
  const show = async () => {
    const act = await p.evaluate(() => {
      const g = __game;
      g.P.pos.set(959.26, 18.06, 5.016);
      g.P.vel.set(0, 0, 0);
      g.P.vy = 0;
      g.P.onGround = true;
      g.step(28, 1 / 30, false);
      return g.near;
    });
    assert.equal(act, 'Study the hanging keys');
    await p.keyboard.press('e');
    await tick(29);
    assert.equal(await p.locator('#bench').isVisible(), true);
  };
  await show();
  const tap = async (i, mouse = false) => {
    const [x, y] = await p.evaluate((i) => {
      const { eye, focus, fov } = __game.cam.device.frame;
      const scale = innerHeight / (2 * Math.tan((fov * Math.PI) / 360) * (eye.x - (941 + 17)));
      return [
        innerWidth / 2 + ((i % 4) - 1.5) * 0.39 * scale,
        innerHeight / 2 - (18.06 + 1.944 - 0.055 + (1.5 - (i >> 2)) * 0.39 - focus.y) * scale,
      ];
    }, i);
    if (mouse) await p.mouse.click(x, y);
    else await p.touchscreen.tap(x, y);
    await tick(48);
    const state = await p.evaluate(() => [
      __game.cam.device?.job.current,
      __game.cam.device?.job.count,
      document.getElementById('benchReply').innerText,
    ]);
    if (cuts[i] === 1) return;
    assert.equal(state[0], i);
    assert.equal(state[1], shared(cuts[i], 1));
    assert.ok(state[2]);
  };
  await tap(0, true);
  await tap(3, true);
  await p.keyboard.press('f');
  await tick(7);
  assert.equal(await p.locator('#bench').isVisible(), false);
  await p.reload();
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await show();
  assert.equal(await p.evaluate(() => __game.continuation.active.run.w.tried), '03');
  for (const [width, height, start, end] of [
    [390, 844, 0, 8],
    [810, 375, 8, 16],
  ]) {
    await p.setViewportSize({ width, height });
    await tick(8);
    for (let i = start; i < end; i++) if (cuts[i] !== 1) await tap(i);
  }
  await tap(cuts.indexOf(1));
  assert.ok(await p.evaluate(() => __game.dialog.open && !__game.cam.device));
  assert.equal(await p.locator('#bench').isVisible(), false);
  await p.evaluate(() => {
    const g = __game;
    for (let i = 0; g.dialog.open && i < 24; i++) {
      for (const name of ['keydown', 'keyup'])
        document.body.dispatchEvent(new KeyboardEvent(name, { code: 'KeyE', bubbles: true }));
      g.step(3, 1 / 30, false);
    }
  });
  assert.equal(await p.evaluate(() => __game.continuation.active.run.s), 2);
  assert.deepEqual(errors, []);
  console.log('Passed all 16 hooks, two pointer types, both orientations, autosave resume, closing and the tin.');
} finally {
  await b.close();
}
