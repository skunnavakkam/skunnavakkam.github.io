// Visit Linden Street through the mailbag. Walk each flight, with no
// interpolation or repositioning between the paving and the apartment door.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';

const browser = await launch(),
  errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1100, height: 680 } });
  p.on('pageerror', (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on('console', (e) => {
    if (process.env.TRACE || e.type() === 'error') console.log(e.text().slice(0, 333));
  });
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  await p.evaluate(() => {
    const g = __game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 41, stage: 3, work: {} });
    r.d.teaReply = 'sable';
    g.continuation.sync();
    r.save();
  });
  await p.evaluate(exercise, { until: 41, stage: 4 });
  const position = () =>
    p.evaluate(() => [
      __game.continuation.indoor,
      __game.P.form,
      ...__game.P.pos.toArray().map((x) => +x.toFixed(2)),
    ]);
  const reload = async () => {
    await p.reload();
    await p.waitForFunction(() => window.__game);
    await p.evaluate(() => __game.step(4, 1 / 30, true));
  };
  const initial = await position();
  assert.equal(initial[0], true);
  await reload();
  assert.deepEqual(await position(), initial);
  const paths = await p.evaluate(async () => {
    const g = __game,
      p = g.P;
    const { blockX, levels } = await import('./street-chart.js');
    const { backStair: d } = await import('./street-escape.js');
    const { plan } = await import('./paths.js');
    const stats = [];
    function check(ok, why) {
      if (!ok)
        throw Error(
          why +
            ' ' +
            JSON.stringify([
              p.form,
              +(p.pos.x - blockX).toFixed(3),
              +p.pos.y.toFixed(3),
              +p.pos.z.toFixed(3),
              g.cam.d,
            ]),
        );
    }
    const key = (code, down = true) =>
      document.body.dispatchEvent(
        new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
      );
    const tick = (n = 1, draw = false) => g.step(n, 1 / 30, draw);
    check(plan(blockX + 7.056, 20.59).length > 0, 'No street route');
    const walk = (X, z, y) => {
      const x = X + blockX;
      const dist = () => Math.hypot(p.pos.x - x, p.pos.z - z);
      let stopped = 0,
        bad = 0;
      key('KeyW');
      for (let n = 0; n < 670; n++) {
        if (dist() < 0.053) break;
        g.cam.yaw = Math.atan2(p.pos.x - x, p.pos.z - z);
        tick();
        check(Number.isFinite(g.cam.d), 'camera distance');
        if (g.cam.d < 0.088) bad++;
        else bad = 0;
        check(bad < 17, 'lost sight');
        if (p.speed < 0.022) stopped++;
        else stopped = 0;
        if (stopped > 18) break;
      }
      key('KeyW', false);
      tick(13);
      check(dist() < 0.151, 'missed ' + X + ',' + z);
      check(Math.abs(p.pos.y - y) < 0.037 && p.onGround, 'expected landing at ' + y);
    };
    const left = d.low - 0.905,
      right = d.high + 0.967;
    const landing = (i) => (i % 2 === 1 ? right : left);
    const line = (i) => (i % 2 === 1 ? d.near : d.far);
    const at = (i, z) => walk(landing(i), z, levels[i]);
    for (const form of ['cat', 'rat']) {
      if (form !== p.form) {
        key('KeyT');
        key('KeyT', false);
        tick(23);
      }
      check(p.form === form, 'change');
      if (form === 'cat') {
        // Find the near end of the bottom flight from a clear spot on the road.
        p.pos.set(blockX + 9.917, 0, 24.063);
        p.group.position.copy(p.pos);
        p.vel.set(0, 0, 0);
        p.onGround = true;
        p.vy = 0;
        tick(18);
        walk(9.493, d.near, levels[0]);
      }
      for (let j = 1; j < 7; j++) {
        console.log('Climb ' + j + ' ' + form);
        at(j - 1, line(j));
        at(j, line(j));
        stats.push(+p.pos.y.toFixed(2));
      }
      walk(9.638, d.far, 18.06);
      walk(9.638, 19.136, 18.06);
      if (form === 'rat') break;
      walk(9.638, d.far, 18.06);
      for (let j = 6; j > 0; j--) {
        console.log('Descent ' + j);
        at(j, line(j));
        at(j - 1, line(j));
      }
    }
    tick(4, true);
    g.continuation.active.run.save();
    return stats;
  });
  assert.equal(paths.length, 12);
  const onHigh = await position();
  assert.equal(onHigh[1], 'rat');
  assert.equal(onHigh[3], 18.06);
  await reload();
  assert.deepEqual(await position(), onHigh);
  const slot = async (i) => {
    await p.keyboard.press('p');
    await p.locator('[data-slot="' + i + '"] button.sf-main').click();
    await p.evaluate(() => __game.step(9, 1 / 30, true));
  };
  await slot(1);
  assert.equal((await position())[0], false);
  await slot(0);
  assert.deepEqual(await position(), onHigh);
  // Call an empty lift from upstairs, ride down as a rat, transform,
  // then ride up with a cat. Keep the boarding and exit walks continuous.
  const ride = async (down) =>
    p.evaluate(async (down) => {
      const g = __game,
        p = g.P,
        r = g.continuation.active.run,
        lift = r.city.lift;
      const { blockX, flatFloor } = await import('./street-chart.js');
      const key = (code, down = true) =>
        document.body.dispatchEvent(
          new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
        );
      const wait = (n) => g.step(n, 1 / 30, false);
      const tap = (k) => {
        key(k);
        key(k, false);
        wait(5);
      };
      const where = () =>
        [p.form, +lift.height.toFixed(3), +(p.pos.x - blockX).toFixed(3), +p.pos.y.toFixed(3), g.near].join(' ');
      const check = (ok, word) => {
        if (!ok) throw Error(word + ' ' + where());
      };
      const walk = (way, n) => {
        key('KeyW');
        for (let i = 0; i < n; i++) {
          g.cam.yaw = (-way * Math.PI) / 2;
          wait(1);
        }
        key('KeyW', false);
        wait(12);
      };
      if (down) {
        p.pos.set(blockX + 22.417, flatFloor, 11.992);
        p.vel.set(0, 0, 0);
        p.onGround = true;
        p.vy = 0;
        wait(21);
        check(/Ring/.test(g.near), 'Upstairs call');
        tap('KeyE');
        wait(121);
        check(!lift.moving && Math.abs(lift.height - flatFloor) < 0.01, 'Arrival');
        walk(1, 101);
      } else {
        walk(-1, 32);
        tap('KeyT');
        wait(32);
        check(p.form === 'cat', 'Boarding with cat');
      }
      check(/Ride/.test(g.near), 'Ready to ride');
      tap('KeyE');
      for (let i = 0; i < 18; i++) {
        wait(10);
        check(Math.abs(lift.height - p.pos.y) < 0.011 && p.onGround, 'Left car');
        if (i === 7) tap('KeyT');
      }
      check(!lift.moving && Math.abs(lift.height - (down ? 0.113 : flatFloor)) < 0.01, 'Landing');
      check(p.form === (down ? 'rat' : 'cat'), 'Unexpected transformation');
      if (down) {
        walk(1, 116);
        check(p.pos.x > blockX + 26.12, 'Exit to alley');
        walk(-1, 75);
      } else {
        walk(1, 67);
        check(p.pos.x - blockX < 25.376 && Math.abs(p.pos.y - flatFloor) < 0.02, 'Unsupported edge of cage');
        walk(-1, 120);
        check(p.pos.x < blockX + 22.812 && Math.abs(p.pos.y - flatFloor) < 0.02, 'Exit to hall');
      }
      r.save();
    }, down);
  await ride(true);
  await ride(false);
  const inHall = await position();
  await reload();
  assert.deepEqual(await position(), inHall);
  assert.equal(await p.evaluate(() => __game.continuation.active.run.city.lift.height), 18.06);
  // Each louver leads to the greenhouse in both directions. The cat must
  // stop at the glass and the rat must land fully clear of the workbench legs.
  await p.evaluate(async () => {
    const g = __game,
      p = g.P;
    const { blockX } = await import('./street-chart.js');
    const key = (code, down = true) =>
      document.body.dispatchEvent(
        new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
      );
    const wait = (n) => g.step(n, 1 / 30, false);
    for (const form of ['rat', 'cat']) {
      if (p.form !== form) {
        key('KeyT');
        key('KeyT', false);
        wait(22);
      }
      if (p.form !== form) throw Error('transformation');
      for (const [x, z, d] of [
        [14.62, 41.563, 1],
        [25.62, 39.45, -1],
        [25.62, 43.68, -1],
      ]) {
        p.pos.set(blockX + x - d * 1.02, 0.081, z);
        p.vel.set(0, 0, 0);
        p.onGround = true;
        p.vy = 0;
        p.yaw = (d * Math.PI) / 2;
        p.group.position.copy(p.pos);
        wait(11);
        for (const way of form === 'cat' ? [1] : [1, -1]) {
          key('KeyW');
          for (let j = 0; j < 113; j++) {
            g.cam.yaw = (-d * way * Math.PI) / 2;
            wait(1);
          }
          key('KeyW', false);
          wait(13);
          const dx = (p.pos.x - x - blockX) * d * way;
          if ((form === 'cat' ? dx > -0.233 : dx < 0.79) || Math.abs(p.pos.y - 0.081) > 0.019)
            throw Error('louver ' + JSON.stringify([form, x, z, way, dx, p.pos.toArray()]));
        }
      }
    }
  });
  await p.keyboard.press('m');
  await p.locator('#helpTab').click();
  await p.locator('#home').click();
  await p.evaluate(() => __game.step(21, 1 / 30, true));
  assert.equal((await position())[0], false);
  assert.deepEqual(errors, []);
  console.log(
    'Return post, both forms, twelve ascents, six descents, saved perches, slots, cage, louvers and home passed.',
  );
} finally {
  await browser.close();
}
