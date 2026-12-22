// The wall is a real route between two public spaces, including before
// the first conversation. Exercise normal, dev, keyboard and touch clients.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { railPlan, newRun, runWall, top, jam, launch as west } from '../../static/haven-cat/mouse-rail.js';
import { holes, inWall, length, wallAt } from '../../static/haven-cat/mouse-path.js';

const ledges = railPlan();
for (const q of holes) {
  const door = wallAt({ x: q.x + q.dx * 0.62, z: q.z + q.dz * 0.62, y: 0 });
  assert.equal(door, q);
  assert.equal(wallAt({ x: q.x - q.dx * 0.62, z: q.z - q.dz * 0.62, y: 0 }), undefined);
}
for (const bad of [-10, 17, NaN, 1.28, '0', undefined]) assert(!inWall({ u: 0.7, door: bad }));
assert(!inWall({ u: Infinity, door: 0 }));
assert(!inWall({ u: length + 0.08, door: 0 }));
for (const rate of [10, 27, 60, 91]) {
  const walk = (r, t, v, down = false, hit = () => {}) => {
    for (let i = 0; i < Math.round(rate * t); i++) runWall(r, ledges, 1 / rate, v, down, hit);
  };
  const r = newRun(ledges, holes[0].u, false, false);
  const chords = new Set();
  walk(r, 41, 0.728, false, (ev, q) => {
    if (q?.pitch) chords.add(q.pitch);
  });
  assert.ok(r.u > 29);
  assert.equal(chords.size, 8);
  walk(r, 29, -1.342);
  assert.ok(r.u < 0.1);
  for (const x of [west, jam]) {
    const q = newRun(ledges, x, true, true);
    assert.equal(q.on?.kind, 'platform');
    walk(q, 0.7, 0, true);
    assert.equal(q.y, 0);
    q.queue = 0.15;
    walk(q, 0.17, 0);
    assert(q.y > 0.12);
    walk(q, 0.53, 0);
    assert.equal(q.y, 0);
  }
  const w = newRun(ledges, 7.22, true, false);
  const platform = w.on;
  assert.equal(platform.kind, 'weight');
  walk(w, 6.3, 0);
  assert.equal(w.on, platform);
  assert.equal(w.y, top(platform, w.u, w.t));
}
console.log('Wall platform physics, crossings, exits, all eight chimes, moving weights and drops passed.');

const b = await launch();
const errors = [];
const fresh = async (touch = false) => {
  const p = await b.newPage({
    viewport: touch ? { width: 393, height: 829 } : { width: 1105, height: 690 },
    isMobile: touch,
    hasTouch: touch,
  });
  p.on('pageerror', (e) => errors.push(e.stack));
  await manualTime(p);
  return p;
};
const boot = async (p) => p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
const state = (p, n = 1, draw = false) =>
  p.evaluate(
    ([n, draw]) => {
      const g = __game;
      g.step(n, 1 / 60, draw);
      const r = g.passage;
      return {
        mode: r.mode,
        near: g.near,
        at: g.P.pos.toArray(),
        form: g.P.form,
        eye: g.P.fp,
        wall: g.P.mouse,
        waiting: g.dialog.open,
        flags: { ...g.flags },
        u: r.state?.u,
        ride: r.state?.ride,
        y: r.state?.y,
      };
    },
    [n, draw],
  );
try {
  const p = await fresh();
  await p.goto(url);
  await boot(p);
  await p.evaluate(() => {
    const g = __game;
    g.P.pos.set(-0.78, 0.01, 6.34);
    g.P.yaw = 1.57;
    g.cam.yaw = -1.57;
    g.cam.pitch = 0.21;
  });
  assert.match((await state(p, 27, true)).near, /mouse/);
  await p.keyboard.press('t');
  let a = await state(p, 87, true);
  assert.equal(a.mode, 'inside');
  assert.match(a.near, /Courtyard/);
  assert(!a.flags.transformed);
  await p.keyboard.down('d');
  a = await state(p, 60);
  await p.keyboard.up('d');
  assert.match(a.near, /Bobbin/);
  await p.keyboard.press('e');
  a = await state(p, 40, true);
  assert(a.waiting);
  await p.evaluate(() => {
    while (__game.dialog.open) __game.action('KeyE');
  });
  await p.keyboard.down('d');
  await state(p, 120);
  await p.keyboard.up('d');
  a = await state(p, 30, true);
  assert.match(a.near, /Lounge/);
  const x = a.u;
  await p.reload();
  await boot(p);
  a = await state(p, 23, true);
  assert.equal(a.mode, 'inside');
  assert(a.flags.metBobbin);
  assert(Math.abs(a.u - x) < 0.005);
  await p.keyboard.press('e');
  a = await state(p, 126, true);
  assert.equal(a.wall, false);
  assert(a.at[0] > 0.63 && Math.abs(a.at[2] - 4.13) < 0.035);
  assert.equal(a.form, 'cat');
  for (const q of holes) {
    await p.evaluate(async (j) => {
      const { holes } = await import('./mouse-path.js');
      const g = __game,
        d = holes[j];
      g.passage.restore({ u: d.u, door: j, rat: j % 2 === 1 });
    }, q.id);
    a = await state(p);
    assert(a.near?.includes(q.name));
    await p.keyboard.press('e');
    a = await state(p, 126);
    assert.equal(a.form, q.id % 2 ? 'rat' : 'cat');
    assert(Math.abs(a.at[0] - q.x - 0.736 * q.dx) < 0.03 && Math.abs(a.at[2] - q.z - 0.736 * q.dz) < 0.03);
    assert.match(a.near, /mouse/);
  }
  // A walk from a lower spool to the far platform. Use the same jumps
  // and speed keys as normal play, including the full cart ride.
  await p.evaluate(() => __game.passage.restore({ u: 8.707, high: true, door: 2, left: true }));
  await state(p, 25);
  await p.keyboard.down('Shift');
  await p.keyboard.down('a');
  await p.keyboard.press('Space');
  await state(p, 24);
  await p.keyboard.up('a');
  await p.keyboard.up('Shift');
  a = await state(p, 11, true);
  assert.match(a.near, /peg/);
  await p.keyboard.press('e');
  await p.evaluate(() => {
    while (__game.dialog.open) __game.action('KeyE');
  });
  a = await state(p);
  assert.match(a.near, /together/);
  await p.keyboard.press('e');
  assert((await state(p, 88, true)).ride);
  a = await state(p, 240, true);
  assert(a.flags.bobbinHome);
  assert(Math.abs(a.u - west) < 0.1);
  assert(a.waiting);
  assert(!a.ride);
  await p.evaluate(() => {
    while (__game.dialog.open) __game.action('KeyE');
  });
  await p.keyboard.press('Escape');
  await p.locator('#helpTab').click();
  await p.locator('#home').click();
  a = await state(p, 13, true);
  assert(!a.wall);
  assert.equal(a.form, 'cat');
  assert(!(await p.evaluate(() => __game.story.burrow)));
  await p.close();
  console.log('Real keyboard route, reload, alternate forms, ride, conversation and return home passed.');

  const t = await fresh(true);
  await t.goto(url + '?dev#play/places-walls');
  await boot(t);
  assert.match((await state(t, 24, true)).near, /mouse/);
  await t.locator('#prompt').tap();
  assert.equal((await state(t, 106, true)).mode, 'inside');
  for (const [width, height] of [
    [320, 568],
    [393, 812],
    [812, 393],
    [540, 760],
    [390, 826],
  ]) {
    await t.setViewportSize({ width, height });
    await state(t, 3, true);
    const prompt = await t.locator('#prompt').boundingBox();
    for (const name of ['#stick', '#call', '#leap', '#eyes']) {
      const b = await t.locator(name).boundingBox();
      if (!b) continue;
      assert(
        prompt.x + prompt.width <= b.x ||
          prompt.x >= b.x + b.width ||
          prompt.y + prompt.height <= b.y ||
          prompt.y >= b.y + b.height,
        name + ' overlaps prompt at ' + width + '×' + height,
      );
    }
  }
  await t.locator('#leap').tap();
  assert((await state(t, 12, true)).y > 0.12);
  await state(t, 35, true);
  await t.locator('#prompt').tap();
  a = await state(t, 132, true);
  assert.equal(a.wall, false);
  await t.locator('#prompt').tap();
  await state(t, 83, true);
  await t.keyboard.press('BracketRight');
  a = await state(t, 36, true);
  assert(!a.wall);
  assert.notEqual(t.url().split('#')[1], 'play/places-walls');
  assert(!(await t.evaluate(() => localStorage.getItem('haven-cat.lights.v2'))));
  assert.deepEqual(errors, []);
  console.log('Touch transformation, jump, exit, dev cycling and save isolation passed.');
} finally {
  await b.close();
}
