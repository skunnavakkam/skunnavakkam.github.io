// Visit the guest floor from the garden. Only the start of the walk
// is placed directly, all of the later positions require a real route.
import { launch, manualTime, url } from './browser.mjs';
import assert from 'node:assert/strict';
const b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 1066, height: 713 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.stack));
  await manualTime(p);
  await p.goto(url + '?dev#windows/58/5');
  await p.waitForFunction(() => window.__game?.continuation.active?.run?.e === 57, null, { timeout: 60000 });
  p.on('console', (msg) => {
    if (msg.type() === 'log' && process.env.TRACE) console.log(msg.text().slice(0, 270));
  });
  const result = await p.evaluate(async () => {
    const g = __game,
      { cam, P, W, continuation, action, step, dialog } = g,
      r = continuation.active.run;
    const tick = (n = 1) => step(n, 1 / 60, false);
    const k = (code, on) =>
      document.body.dispatchEvent(
        new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }),
      );
    const check = (v, t) => {
      if (!v)
        throw Error(
          t +
            ' at ' +
            P.pos.toArray().map((x) => x.toFixed(3)) +
            ' / ' +
            [P.form, r.e, r.s, g.near, dialog.open, dialog.options?.map((o) => o[0])],
        );
    };
    const done = () => {
      for (let i = 0; i < 120 && dialog.open && !dialog.options; i++) {
        action('KeyE');
        tick(2);
      }
      tick(5);
    };
    const use = (name, option) => {
      tick(7);
      check(g.near?.includes(name), 'No prompt for ' + name);
      console.log('Doing ' + g.near + ' at ' + P.pos.toArray());
      action('KeyE');
      tick(3);
      done();
      if (option) {
        const i = dialog.options?.findIndex((o) => o[0] === option);
        check(i >= 0, 'Missing option ' + option);
        action('Digit' + (i + 1));
        tick(4);
        done();
      }
    };
    const shape = (f) => {
      if (P.form === f) return;
      action('KeyT');
      tick(46);
      check(P.form === f, 'No space for ' + f);
    };
    const walk = (x, z, tol = 0.117) => {
      let last = 999,
        blocked = 0;
      const d = () => Math.hypot(P.pos.x - x, P.pos.z - z);
      for (let t = 0; t < 8 && d() > tol; t++) {
        cam.yaw = Math.atan2(P.pos.x - x, P.pos.z - z);
        k('KeyW', true);
        let n = 0;
        while (d() > tol && n++ < 458) {
          if (d() < last - 0.001) blocked = 0;
          else blocked++;
          last = d();
          if (blocked > 12) break;
          tick();
        }
        k('KeyW', false);
        tick(15);
        blocked = 0;
        last = 999;
      }
      check(d() <= tol + 0.068, 'Blocked going to ' + x + ' ' + z);
      console.log('Walked to ' + x + ', ' + z + ', floor ' + P.pos.y.toFixed(3));
    };
    Object.assign(r.data, { episode: 58, stage: 0, work: {}, decisions: { beaconKey: true, basketDown: true } });
    continuation.sync();
    P.pos.set(2.69, 0, -3.921);
    P.yaw = 1.57;
    P.vel.set(0, 0, 0);
    P.vy = 0;
    P.onGround = true;
    P.stanceHeight = null;
    tick(41);
    check(W.innSash.panel.visible, 'Was unlocked before use');
    use('linen key');
    check(r.d.linenStop && !W.innSash.panel.visible, 'Window blocked');
    walk(4.031, -3.85);
    use('floor', 'rooms');
    tick(225);
    check(Math.abs(P.pos.y - 3.822) < 0.039, 'Middle stop');
    walk(4.14, -1.995);
    walk(4.195, 0.203);
    check(Math.abs(P.pos.y - 3.158) < 0.039, 'Linen room floor');
    use('Gilly');
    use('Gilly', 'sea');
    walk(5.202, 1.023);
    walk(5.201, 5.17);
    walk(3.036, 5.218);
    walk(3.118, 7.593);
    walk(3.989, 7.69);
    use('track');
    walk(3.111, 7.462);
    walk(3.115, 5.221);
    walk(5.241, 5.232);
    walk(5.173, 0.346);
    // There are two ways into Mending. Only a rat fits through the short one.
    walk(5.848, 0.24);
    cam.yaw = -Math.PI * 0.5;
    k('KeyW', true);
    tick(35);
    k('KeyW', false);
    tick(11);
    check(P.pos.x < 6.4, 'Cat passed through a rat gap');
    shape('rat');
    walk(6.984, 0.254);
    walk(8.665, -0.097);
    shape('cat');
    walk(8.68, -0.44, 0.19);
    use('linen tag');
    walk(9.74, 0.386);
    walk(9.707, 5.211);
    walk(9.81, 13.91, 0.13);
    use('light');
    use('Gilly');
    check(r.e === 59 && r.d.lampWound, 'Did not wind lantern');
    walk(9.824, 12.719);
    walk(12.691, 12.788);
    walk(16.316, 12.819);
    use('pillow');
    walk(16.797, 13.304);
    cam.yaw = -Math.PI * 0.5;
    k('KeyW', true);
    tick(5);
    action('Space');
    tick(31);
    k('KeyW', false);
    tick(28);
    check(P.pos.y > 3.676, 'Could not jump on bed');
    use('quilt');
    walk(16.958, 13.496);
    walk(16.152, 12.373);
    walk(16.289, 11.413);
    walk(16.986, 11.074);
    use('wood');
    shape('rat');
    walk(16.993, 9.974);
    use('Pass it back');
    walk(16.296, 8.89);
    use('Marl');
    use('Marl', 'check');
    shape('cat');
    walk(15.681, 7.601);
    use('buckle');
    use('paw inside');
    check(r.e === 60 && r.d.applePip, 'Lost blue card');
    return [r.e, r.d.trainGuess, r.d.payroll];
  });
  assert.deepEqual(result, [60, 'sea', 'check']);
  assert.deepEqual(errors, []);
  console.log(
    'Inn passed. Lift, both rat passages, railway, climb, lighthouse, Rooms 0 and 4 and survey bags reached from the street.',
  );
} finally {
  await b.close();
}
