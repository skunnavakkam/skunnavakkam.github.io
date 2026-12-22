// Follow the same inputs at different rendering rates. In particular, a
// tunnel should keep the rat on screen both entering and leaving the room.
import { launch, manualTime, url } from './browser.mjs';
import assert from 'node:assert/strict';
const b = await launch();
try {
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await manualTime(p);
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 55000 });
  const result = await p.evaluate(async () => {
    const { resetPlayer, swapForm } = await import('./player.js');
    const { camera } = await import('./engine.js');
    const { P, cam, step } = __game;
    const key = (code, down = true) =>
      document.body.dispatchEvent(
        new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
      );
    const report = [];
    for (const hz of [20, 30, 60]) {
      const advance = (n = 1) => step(n, 1 / hz, false);
      const reset = (x = -2.51, z = 7.36, yaw = 0, rat = false) => {
        resetPlayer();
        if (rat) swapForm();
        P.pos.set(x, 0, z);
        P.group.position.copy(P.pos);
        P.yaw = P.bearing = P.group.rotation.y = yaw;
        Object.assign(cam, { yaw: yaw - Math.PI, pitch: 0.31, dist: 1.78, d: 1.78, follow: true });
        cam.tgt.copy(P.pos);
        advance(Math.ceil(hz / 2));
      };
      reset();
      key('ArrowDown');
      advance(Math.round(hz * 1.2));
      key('ArrowDown', false);
      const reverse = Math.abs(cam.yaw + Math.PI);
      const back = 7.36 - P.pos.z;
      reset();
      key('KeyW');
      advance(hz);
      const level = camera.position.y;
      key('Space');
      key('Space', false);
      let jump = 0,
        view = 0,
        paws = 1;
      for (let i = 0; i < hz; i++) {
        advance();
        view = Math.max(view, camera.position.y - level);
        if (P.pos.y > jump) {
          jump = P.pos.y;
          const bones = P.bodies.cat.feet;
          paws = Math.min(...bones.map((f) => f.parent.parent.parent.py - f.py));
        }
      }
      key('KeyW', false);
      reset();
      key('ShiftLeft');
      key('KeyW');
      advance(Math.round(hz * 0.54));
      const brake = P.pos.z;
      key('ShiftLeft', false);
      key('KeyW', false);
      advance(hz);
      const drift = P.pos.z - brake;
      const pass = [];
      for (const dir of [1, -1])
        for (const run of [false, true]) {
          reset(dir > 0 ? -7.328 : -5.94, 30, (dir * Math.PI) / 2, true);
          let min = 1,
            hidden = 0;
          key('KeyW');
          if (run) key('ShiftLeft');
          const stop = dir > 0 ? -5.51 : -7.965;
          for (let i = 0; i < 4 * hz && (stop - P.pos.x) * dir > 0; i++) {
            advance();
            min = Math.min(min, cam.d);
            if (!P.bodies.rat.group.visible) hidden++;
          }
          key('KeyW', false);
          key('ShiftLeft', false);
          pass.push({ dir, run, min, hidden, exit: (P.pos.x - stop) * dir >= 0 });
        }
      report.push({ hz, reverse, back, jump, view, paws, drift, pass });
    }
    return report;
  });
  for (const o of result) {
    console.log(o);
    assert.ok(o.reverse < 0.12 && o.back > 0.62);
    assert.ok(o.jump > 0.48 && o.jump < 0.546 && o.view < 0.34 && o.view > 0.138);
    assert.ok(o.paws > 0.063);
    assert.ok(o.drift >= 0 && o.drift < 0.173);
    for (const t of o.pass) assert.ok(t.exit && t.min > 0.39 && !t.hidden);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
