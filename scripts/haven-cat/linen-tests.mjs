// A round trip from the rug through both sides of the dormer. Check
// the gate, the moving floor, a paused trip, and calling it back empty.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
const browser = await launch(),
  errors = [];
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await continueSave(page);
  await page.evaluate(exercise, { until: 1 });
  for (const form of ['cat', 'rat']) {
    await page.evaluate(async (form) => {
      const { continuation, cam, W, P, step, action } = __game;
      const r = continuation.active.run;
      const check = (ok, msg) => {
        if (!ok) throw Error(msg + ' ' + [P.pos.toArray(), P.form, W.laundry.height, __game.near].join(' / '));
      };
      const tick = (n = 1) => step(n, 1 / 30, false);
      function place(x, z, y, angle) {
        P.pos.set(x, y, z);
        P.yaw = Math.PI + angle;
        P.onGround = true;
        P.stanceHeight = null;
        P.vy = 0;
        P.vel.set(0, 0, 0);
        cam.yaw = angle;
        cam.tgt.copy(P.pos);
        tick(32);
      }
      const key = (code, on) =>
        document.body.dispatchEvent(
          new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }),
        );
      const hold = (code, done, m = 470) => {
        key(code, true);
        let i = 0;
        while (!done() && i++ < m) tick();
        key(code, false);
        tick(8);
        check(done(), 'Cannot walk to landing');
      };
      function travel(target) {
        check(__game.near?.startsWith('Ride'), 'No ride');
        action('KeyE');
        tick(38);
        check(W.laundry.riding, 'Unexpected stop');
        const y0 = P.pos.y;
        action('Escape');
        tick(35);
        check(P.pos.y === y0, 'Lift continued under journal');
        action('Escape');
        tick(4);
        for (let n = 0; n < 150 && W.laundry.riding; n++) {
          tick();
          check(Math.abs(P.pos.y - (W.laundry.height + 0.022)) < 0.006 && P.onGround, 'Left platform');
        }
        check(Math.abs(P.pos.y - target) < 0.018 && !W.laundry.riding, 'Did not disembark');
        tick(10);
      }
      if (form !== P.form) {
        action('KeyT');
        tick(39);
      }
      check(P.form === form, 'Transform');
      Object.assign(r.data, { episode: 37, stage: 8, work: {}, decisions: {} });
      continuation.sync();
      place(4.04, 2.79, 6.237, 0);
      key('KeyW', true);
      tick(135);
      key('KeyW', false);
      tick(4);
      check(P.pos.z > 1.19 && !W.laundry.open, 'Broke into the linen passage');
      r.data.episode = 38;
      r.data.stage = 0;
      r.d.linen = true;
      continuation.sync();
      tick(5);
      hold('KeyW', () => P.pos.z < -3.811);
      travel(0.094);
      const left = () => P.pos.x < 2.831;
      cam.yaw = 0;
      hold('KeyA', left);
      check(P.pos.y < 0.018, 'Held above ground');
      cam.yaw = -Math.PI / 2;
      hold('KeyW', () => P.pos.x > 3.835);
      travel(6.258);
      cam.yaw = Math.PI;
      hold('KeyW', () => P.pos.z > 2.021);
      check(Math.abs(P.pos.y - 6.236) < 0.016, 'Sill snag');
      place(2.812, -3.981, 0.001, -Math.PI / 2);
      check(__game.near === 'Ring for the basket', 'No call at ground');
      action('KeyE');
      tick(130);
      check(W.laundry.height < 0.11 && left() && P.pos.y < 0.05, 'Empty descent');
      place(4.031, -2.617, 6.236, 0);
      check(__game.near === 'Ring for the basket', 'No call at window');
      action('KeyE');
      tick(135);
      check(W.laundry.height > 6.212, 'Empty return');
      hold('KeyW', () => P.pos.z < -3.85);
      travel(0.094);
      r.save();
      step(3, 1 / 30, true);
    }, form);
    await page.reload();
    await page.waitForFunction(() => !!window.__game);
    const back = await page.evaluate(() => {
      __game.step(9, 1 / 30, false);
      return [__game.P.form, __game.near, __game.W.laundry.height];
    });
    assert.deepEqual(back, [form, 'Ride up to the loft', 0.072]);
  }
  assert.deepEqual(errors, []);
  console.log(
    'Laundry basket passed in both forms. Locked sash, two-way travel, walking off, pause, empty returns and reload.',
  );
} finally {
  await browser.close();
}
