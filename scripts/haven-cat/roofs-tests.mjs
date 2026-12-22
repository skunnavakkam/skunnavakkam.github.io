// Traverse the connected rooftops with the actual controls. Place once
// on the balcony, then verify each distance, landing and camera transition.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
const browser = await launch(),
  errors = [];
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await continueSave(page);
  await page.evaluate(exercise, { until: 3 });
  const check = async () =>
    page.evaluate(async () => {
      const { colliders } = await import('./engine.js');
      return [colliders.filter((c) => c.loft).length, __game.P.pos.y, __game.P.form];
    });
  assert.equal((await check())[0], 0);
  await page.evaluate(() => {
    const { continuation } = __game,
      r = continuation.active.run;
    Object.assign(r.data, { episode: 29, stage: 5, work: {} });
    continuation.sync();
  });
  assert.equal((await check())[0], 0);
  await page.evaluate(() => {
    const { continuation } = __game,
      r = continuation.active.run;
    Object.assign(r.data, { episode: 34, stage: 0, work: {} });
    continuation.sync();
    r.save();
  });
  const bounds = (await check())[0];
  assert.ok(bounds >= 30);
  const trips = await page.evaluate(async () => {
    const { P, cam, step, continuation } = __game;
    const tick = (n = 1) => step(n, 1 / 30, false);
    const key = (code, down = true) =>
      document.body.dispatchEvent(
        new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
      );
    function check(ok, text) {
      if (!ok)
        throw Error(
          P.form +
            ' ' +
            text +
            ' at ' +
            P.pos
              .toArray()
              .map((x) => x.toFixed(3))
              .join('/'),
        );
    }
    function walk(x, z, y, { run = false, careful = false, edge = false, n = 800 } = {}) {
      let stop = 0;
      if (run) key('ShiftLeft');
      if (careful) key('KeyC');
      key('KeyW');
      for (let i = 0; i < n; i++) {
        const dx = x - P.pos.x,
          dz = z - P.pos.z;
        if (Math.hypot(dx, dz) < (run ? 0.171 : 0.043)) break;
        cam.yaw = Math.atan2(-dx, -dz);
        const start = P.pos.y;
        tick();
        check(P.pos.y >= start - 0.19, 'fell');
        stop = P.speed < 0.025 ? stop + 1 : 0;
        if (stop > 17) break;
        check(Number.isFinite(cam.d) && cam.d > 0.078, 'camera lost the animal');
      }
      key('KeyW', false);
      key('ShiftLeft', false);
      key('KeyC', false);
      tick(14);
      check(Math.abs(P.pos.y - y) < 0.055 && P.onGround, 'expected landing ' + y);
      const distance = Math.hypot(P.pos.x - x, P.pos.z - z);
      check(edge ? distance > 0.3 : distance < (run ? 0.3 : 0.13), 'missed ' + x + ' ' + z);
    }
    const trips = [];
    for (const form of ['cat', 'rat']) {
      P.pos.set(-7.334, 2.944, 13.74);
      P.vel.set(0, 0, 0);
      P.vy = 0;
      P.loadJump = P.pounce = null;
      P.stanceHeight = null;
      P.onGround = true;
      cam.yaw = 0;
      cam.pitch = 0.32;
      cam.tgt.copy(P.pos);
      tick(25);
      if (form !== P.form) {
        key('KeyT');
        key('KeyT', false);
        tick(23);
      }
      check(P.form === form, 'blocked change');
      walk(-7.334, 11.16, 3.521);
      walk(-6.06, 11.16, 3.521, { careful: true, edge: true });
      walk(-7.334, 11.16, 3.521);
      walk(-7.334, 8.681, 3.983);
      walk(-13.216, 8.673, 6.101);
      walk(-13.26, 13.72, 8.562);
      trips.push(P.pos.y);
      walk(-9.43, 13.74, 8.562);
      walk(-4.69, 13.67, 6.736);
      walk(1.057, 13.735, 7.289);
      walk(1.12, 12.79, 7.289);
      walk(3.32, 10.36, 7.85);
      walk(5.029, 7.57, 8.899);
      walk(5.84, 6.74, 8.899);
      walk(6.18, 8.076, 8.899);
      walk(9.355, 8.238, 8.899);
      walk(9.355, 11.994, 6.236);
      walk(7.513, 11.99, 6.236);
      walk(7.534, 9.613, 6.236);
      walk(5.073, 9.184, 6.236);
      walk(5.079, 6.747, 6.243);
      walk(5.491, 11.954, 6.236);
      walk(9.35, 11.949, 6.236);
      walk(9.35, 8.212, 8.899);
      walk(5.84, 8.184, 8.899);
      walk(5.84, 6.74, 8.899);
      walk(2.34, 9.774, 8.014);
      walk(1.057, 13.74, 7.289);
      walk(-11.13, 13.74, 8.562);
      walk(-13.26, 13.72, 8.562);
      walk(-13.26, 8.62, 6.101);
      walk(-7.342, 8.612, 3.983);
      walk(-7.342, 13.62, 2.944);
      walk(-7.334, 8.681, 3.983);
      walk(-13.216, 8.673, 6.101);
      walk(-13.26, 13.72, 8.562);
      trips.push(P.pos.y);
    }
    continuation.active.run.save();
    tick();
    return trips;
  });
  assert.deepEqual(trips, [8.562, 8.562, 8.562, 8.562]);
  await page.reload();
  await page.waitForFunction(() => !!window.__game);
  assert.deepEqual(await check(), [bounds, 8.562, 'rat']);
  const slot = async (i) => {
    await page.keyboard.press('p');
    await page.locator('[data-slot="' + i + '"] button.sf-main').click();
    await page.evaluate(() => __game.step(15, 1 / 30, true));
  };
  await slot(1);
  assert.equal((await check())[0], 0);
  const sheets = async () => {
    await page.keyboard.press('m');
    await page.waitForSelector('#map:visible');
    const button = page.locator('#floorSwitch');
    const list = [];
    if (await button.isVisible())
      for (let k = 0; k < 4; k++) {
        list.push(await button.innerText());
        await button.click();
      }
    await page.keyboard.press('m');
    return list;
  };
  assert.deepEqual(await sheets(), []);
  await slot(0);
  assert.deepEqual(await sheets(), ['Roofs', 'Loft', 'Ground', 'Roofs']);
  assert.deepEqual(await check(), [bounds, 8.562, 'rat']);
  assert.deepEqual(errors, []);
  console.log(
    'Roof contact passed. Two forms, four climbs, guarded edges, four crossings, the loft, descent, reload and slot changes.',
    bounds,
    'contacts',
  );
} finally {
  await browser.close();
}
