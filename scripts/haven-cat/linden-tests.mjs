// Test the public doors, the two journal pages and an interruption
// between pinning a piece of evidence and offering it to the reporter.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
const browser = await launch(),
  errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1152, height: 732 } });
  p.on('pageerror', (e) => {
    console.error(e);
    errors.push(e.message);
  });
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  await p.evaluate(() => {
    const g = __game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 41, stage: 3, work: {} });
    r.d.teaReply = 'teacher';
    g.continuation.sync();
    r.save();
  });
  await p.evaluate(exercise, { until: 43, stage: 2, variant: 1 });
  const first = await p.evaluate(async () => {
    const g = __game,
      r = g.continuation.active.run;
    const tick = (n) => g.step(n, 1 / 30, false),
      tap = (k) => {
        for (const t of ['keydown', 'keyup'])
          document.body.dispatchEvent(new KeyboardEvent(t, { code: k, cancelable: true, bubbles: true }));
        tick(3);
      };
    if (!g.continuation.indoor || r.d.orderSlips !== '120') throw Error('Delivery route ' + r.d.orderSlips);
    const s = r.sites[0];
    g.P.pos.set(s.point.x - 0.31, 0.083, s.point.z + 0.55);
    g.P.vel.set(0, 0, 0);
    g.P.onGround = true;
    g.P.vy = 0;
    tick(27);
    if (g.near !== s.label) throw Error(g.near + ' at paper stall instead of ' + s.label);
    tap('KeyE');
    for (let n = 0; g.dialog.open && n < 8; n++) tap('KeyE');
    tap('KeyE');
    tick(18);
    if (!r.w.tags || r.w.seen !== 1) throw Error(JSON.stringify(r.w));
    r.save();
    return structuredClone([r.d.orderSlips, r.w, r.data.notes, g.near]);
  });
  await p.reload();
  await p.waitForFunction(() => !!window.__game);
  const after = await p.evaluate(() => {
    const g = __game,
      r = g.continuation.active.run;
    g.step(20, 1 / 30, false);
    return [r.d.orderSlips, r.w, r.data.notes, g.near];
  });
  assert.deepEqual(after, first);
  await p.keyboard.press('m');
  const floor = p.locator('#floorSwitch');
  assert.equal(await p.locator('#jt').textContent(), 'Linden Street');
  assert.equal((await floor.textContent()).trim(), 'Street');
  await floor.click();
  assert.equal((await floor.textContent()).trim(), 'Top floor');
  await p.locator('#close').click();
  const points = await p.evaluate(async () => {
    const { route, walkTo } = await import('./paths.js');
    const { blockX, flatFloor } = await import('./street-chart.js');
    const g = __game,
      hero = g.P;
    const info = [];
    for (const [x, z, t] of [
      [-19.301, 35.408, 0],
      [4.156, 15.66, 0],
      [18.823, 42.438, 0],
      [8.082, 17.176, 1],
      [6.186, 6.12, 1],
      [14.978, 6.1, 1],
      [20.362, 5.996, 1],
      [16.932, 15.059, 1],
      [20.512, 11.771, 1],
    ]) {
      if (t && hero.pos.y < 16) {
        hero.pos.set(blockX + 22.381, flatFloor, 11.91);
        hero.onGround = true;
        hero.vy = 0;
        hero.vel.set(0, 0, 0);
        g.step(18, 1 / 30, false);
      }
      if (!walkTo(x + blockX, z)) throw Error('No path ' + [x, z]);
      let ticks = 0;
      while (route.points.length && ticks++ < 3217) g.step(1, 1 / 30, false);
      const q = hero.pos;
      const off = Math.hypot(q.x - blockX - x, q.z - z);
      if (off > 0.29 || !hero.onGround || Math.abs(q.y - (t ? flatFloor : 0.081)) > 0.032)
        throw Error('Missed ' + [x, z] + ' at ' + [q.x - blockX, q.y, q.z]);
      info.push(+off.toFixed(3));
    }
    return info;
  });
  await p.setViewportSize({ width: 390, height: 855 });
  await p.keyboard.press('m');
  assert.equal((await floor.textContent()).trim(), 'Top floor');
  await floor.click();
  assert.equal((await floor.textContent()).trim(), 'Street');
  assert.deepEqual(errors, []);
  console.log(
    'Tested delivery order and recovering marked evidence, two map pages and nine walks. Arrival errors in metres',
    points,
  );
} finally {
  await browser.close();
}
