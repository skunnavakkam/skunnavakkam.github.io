// Real input on the paper rolls, and the moving door's physical clearance.
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
import { rolls, matches, agrees, slide } from '../../static/haven-cat/intervals.js';
import assert from 'node:assert/strict';
let ambiguous = 0,
  trials = 0;
for (let k = 0; k < 64; k++) {
  const { bands, places, late, early } = rolls(k << 7);
  const { up, down, fits } = matches(bands);
  assert.deepEqual(fits, [places]);
  assert.ok(up.length > 1 && down.length > 1);
  assert.equal(places[0] + 12, late);
  assert.equal(places[1] + 8, early);
  assert.ok(late > early && early > 4);
  for (let x = 0; x <= slide; x++)
    for (let y = 0; y <= slide; y++) {
      ++trials;
      if (!agrees(bands[0], 0, bands[1], x) || !agrees(bands[0], 0, bands[2], y)) continue;
      if (!agrees(bands[1], x, bands[2], y)) {
        ambiguous++;
        continue;
      }
      assert.deepEqual([x, y], places);
    }
}
console.log(
  'Checked',
  trials,
  'roll alignments. Comparing the two short strips rules out',
  ambiguous,
  'additional matches.',
);
const b = await launch(),
  errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1120, height: 713 }, hasTouch: true });
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  const tick = (n) => p.evaluate((n) => __game.step(n, 1 / 30, false), n);
  const state = () =>
    p.evaluate(() => {
      const g = __game,
        r = g.continuation.active.run;
      return {
        e: r.e,
        s: r.s,
        x: r.w.first,
        y: r.w.second,
        locked: g.cam.device?.job?.locked,
        notice: g.cam.device?.job?.notice,
        dialog: g.dialog.open,
        form: g.P.form,
        near: g.near,
        pos: g.P.pos.toArray(),
        height: r.city.b.trial.height,
      };
    });
  const snap = async (name) => {
    if (!process.env.SHOTS) return;
    await p.evaluate(() => __game.step(1, 1 / 30, true));
    await p.screenshot({ path: process.env.SHOTS + name + '.jpg', quality: 92 });
  };
  const key = async (k, n = 4) => {
    await p.keyboard.press(k);
    await tick(n);
  };
  const reload = async () => {
    await p.reload();
    await p.waitForFunction(() => window.__game, null, { timeout: 60000 });
    await tick(24);
  };
  const close = async () => {
    for (let j = 0; j < 20 && (await state()).dialog; j++) await key('e');
    assert.ok(!(await state()).dialog);
  };
  const seed = 14 << 7;
  await p.evaluate((seed) => {
    const g = __game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 51, stage: 5, work: {}, seed, trip: { perch: null } });
    Object.assign(r.d, { teaReply: 'sable', rideReady: true });
    g.continuation.sync();
    r.save();
  }, seed);
  const study = async () => {
    await p.evaluate(() => {
      const g = __game;
      g.P.pos.set(953.84, 18.06, 7.65);
      g.P.vel.set(0, 0, 0);
      g.P.onGround = true;
      g.P.vy = 0;
      g.step(29, 1 / 30, false);
    });
    assert.equal((await state()).near, 'Fit the paper rolls');
    await key('e', 24);
    assert.equal(await p.locator('#bench').isVisible(), true);
  };
  await study();
  const at = async (j, x) =>
    p.evaluate(
      ([j, x]) => {
        const { eye, focus, fov } = __game.cam.device.frame;
        const scale = innerHeight / (2 * Math.tan((fov * Math.PI) / 360) * (eye.x - 941 - 11.701 - 0.18));
        return [
          innerWidth / 2 + scale * (0.087 + x),
          innerHeight / 2 - scale * (18.06 + 1.433 + (1 - j) * 0.301 - focus.y),
          scale * 0.094,
        ];
      },
      [j, x],
    );
  await snap('reader');
  const [x, y, u] = await at(1, -0.144);
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + u * 3, y, { steps: 5 });
  await p.mouse.up();
  await tick(11);
  assert.equal((await state()).x, 3);
  await p.setViewportSize({ width: 390, height: 844 });
  await tick(5);
  await p.touchscreen.tap(...(await at(2, -1.114)).slice(0, 2));
  await tick(4);
  assert.equal((await state()).y, 6);
  await p.setViewportSize({ width: 813, height: 392 });
  await tick(4);
  await p.touchscreen.tap(...(await at(1, -1.114)).slice(0, 2));
  await tick(4);
  assert.equal((await state()).x, 2);
  await key('f');
  await reload();
  assert.deepEqual([(await state()).x, (await state()).y], [2, 6]);
  await study();
  await key('ArrowLeft');
  await key('ArrowLeft');
  assert.equal((await state()).x, 0);
  await key('ArrowDown');
  await key('ArrowRight');
  assert.equal((await state()).y, 7);
  await key('Space', 1);
  assert.ok((await state()).locked);
  await key('Space', 4);
  assert.ok(!(await state()).locked);
  await key('e', 172);
  assert.match((await state()).notice, /Two notes/);
  await snap('clash');
  const {
    places: [d, porch],
  } = rolls(seed);
  for (let i = 7; i > porch; i--) await key('ArrowLeft');
  await key('ArrowUp');
  for (let i = 0; i < d; i++) await key('ArrowRight');
  await p.locator('#bench [data-key=KeyE]').tap();
  await tick(169);
  assert.equal((await state()).dialog, true);
  await close();
  assert.equal((await state()).s, 6);
  console.log(
    'Paper reader passed. Drag, both touch orientations, keys, reload, stop, clash and successful playback.',
  );
  await p.setViewportSize({ width: 1080, height: 706 });
  await p.evaluate(() => {
    const g = __game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 52, stage: 6, work: {} });
    r.d.latch = 'small';
    g.continuation.sync();
    r.city.b.trial.reset();
    Object.assign(g.P, { onGround: true, vy: 0, yaw: Math.PI / 2 });
    g.P.pos.set(961.42, 18.06, 5.123);
    g.P.vel.set(0, 0, 0);
    g.cam.yaw = -Math.PI / 2;
    g.cam.tgt.copy(g.P.pos);
    g.step(23, 1 / 30, false);
    r.save();
  });
  const walk = async (n, dir = 'w') => {
    await p.keyboard.down(dir);
    await tick(n);
    await p.keyboard.up(dir);
    await tick(13);
    const s = await state();
    console.log(s.form, s.pos, s.height, s.near);
    return s;
  };
  await snap('smallCat');
  const cat = await walk(82);
  assert.equal(cat.form, 'cat');
  assert.ok(cat.pos[0] < 962.75 && cat.pos[0] > 962.327);
  await walk(8, 's');
  await key('t', 26);
  assert.equal((await state()).form, 'rat');
  await p.evaluate(() => {
    __game.P.yaw = Math.PI / 2;
    __game.cam.yaw = -Math.PI / 2;
    __game.cam.pitch = 0.099;
  });
  await snap('smallRat');
  const rat = await walk(87);
  assert.ok(rat.pos[0] > 963.08 && rat.pos[0] < 963.66);
  assert.equal(rat.near, 'Tug the little loop');
  await snap('inside');
  await p.evaluate(() => __game.continuation.active.run.save());
  await reload();
  assert.equal((await state()).near, 'Tug the little loop');
  await key('e', 30);
  await snap('loop');
  await close();
  await tick(45);
  assert.equal((await state()).s, 7);
  assert.equal((await state()).height, 0.664);
  await p.evaluate(() => {
    __game.cam.yaw = Math.PI / 2;
  });
  assert.ok((await walk(92)).pos[0] < 962.645);
  assert.deepEqual(errors, []);
  console.log(
    'Cat blocked, rat crawled through by keyboard, saved under door, reached release and left through the raised door.',
  );
} finally {
  await b.close();
}
