// Exercise The House Below from the morning story. Move by actual routes,
// jumps and steering. Only the initial approach to Cantor sets a position.
// ANNEX_URGENT=1 takes Vale below, chooses the lifeline and tests the
// alternative registry and blank-page outcome. Use ANNEX_TRACE=1 to see
// the latest position, movement, and live interaction at each stop.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import { readThread } from '../../static/haven-cat/annex-state.js';
const urgent = process.env.ANNEX_URGENT === '1';
let actions = 0;
async function setupRun(p) {
  await p.evaluate(async () => {
    const { route, walkTo, stopWalk } = await import('./paths.js');
    const { annexFloor } = await import('./annex-space.js');
    const { origin } = await import('./annex-layout.js');
    const oc = window.__game;
    const run = (n, dt = 0.05) => oc.step(n, dt, false);
    function summary() {
      const r = annexFloor()?.current();
      return {
        n: r?.id,
        loc: [r?.px, oc.P.pos.y, r?.pz].map((n) => +n?.toFixed(2)),
        near: oc.near,
        form: oc.P.form,
        reply: oc.dialog.options?.map((q) => q[0]),
        speaking: oc.dialog.open,
      };
    }
    function walk(n, x, z) {
      const a = annexFloor();
      const [u, v] = origin(a.level, n);
      if (!walkTo(u + x, v + z)) return ['no route', n, x, z, summary()];
      let j = 0;
      while (route.points.length && j++ < 3000) run(1);
      if (j >= 3000) {
        stopWalk();
        return ['stuck', n, x, z, summary()];
      }
      run(5);
      return summary();
    }
    const { exportSave } = await import('./story.js');
    Object.assign(window, { run, summary, walk, area: annexFloor, hero: oc.P, lens: oc.cam, exportSave });
    Object.defineProperty(window, 's', { configurable: true, get: () => oc.story.book.routes.annex });
    const p = oc.P;
    p.pos.set(-19.826, 0, 29.46);
    p.vel.set(0, 0, 0);
    p.yaw = Math.PI / 2;
    p.onGround = true;
    p.vy = p.coyote = p.speed = p.bend = p.crouch = p.jumpQueue = 0;
    p.stanceHeight = p.loadJump = p.pounce = null;
    oc.cam.yaw = -Math.PI / 2;
    oc.cam.tgt.copy(p.pos);
    oc.step(24, 1 / 60, true);
  });
  const log = (...args) => {
    if (process.env.ANNEX_TRACE) console.log(...args);
  };
  const tick = async (n = 6) => p.evaluate((n) => run(n), n);
  const here = () => p.evaluate(() => summary());
  const goto = async (n, x, z, need) => {
    const result = await p.evaluate(([n, x, z]) => walk(n, x, z), [n, x, z]);
    log('walk', n, x, z, JSON.stringify(result));
    assert.equal(result.n, n, 'Walk to ' + [n, x, z] + ': ' + JSON.stringify(result));
    if (need) assert.match(result.near || '', new RegExp(need));
    return result;
  };
  const key = async (name, n = 2) => {
    actions++;
    await p.keyboard.press(name);
    await tick(n);
    return here();
  };
  const tap = async (n = 2) => key('e', n);
  const skip = async () => {
    let result = await here();
    for (let i = 0; i < 30 && result.speaking && !result.reply; i++) result = await tap(4);
    return result;
  };
  const use = async (n, x, z, need) => {
    await goto(n, x, z, need);
    await tap();
    await skip();
    await tick(9);
  };
  const hold = async (inputs, n, dt = 0.05) => {
    for (const input of inputs) await p.keyboard.down(input);
    await p.evaluate(([n, dt]) => run(n, dt), [n, dt]);
    for (const input of inputs.toReversed()) await p.keyboard.up(input);
    await tick(6);
    log('held', inputs, n, JSON.stringify(await here()));
  };
  const jog = async (u, v, cap = 221) => {
    const yaw = await p.evaluate(
      ([u, v]) => {
        const q = area().current();
        return Math.atan2(q.px - u, q.pz - v);
      },
      [u, v],
    );
    await p.evaluate((yaw) => {
      hero.yaw = yaw + Math.PI;
      lens.yaw = yaw;
      run(4);
    }, yaw);
    await p.keyboard.down('Shift');
    await p.keyboard.down('w');
    await p.evaluate(
      ([u, v, limit]) => {
        for (let i = 0; i < limit; i++) {
          const q = area().current(),
            dx = q.px - u,
            dz = q.pz - v;
          if (Math.hypot(dx, dz) < 0.178) break;
          lens.yaw = Math.atan2(dx, dz);
          run(1);
        }
      },
      [u, v, cap],
    );
    await p.keyboard.up('w');
    await p.keyboard.up('Shift');
    await tick(6);
    log('jog', u, v, JSON.stringify(await here()));
    return here();
  };
  return { here, tick, goto, key, tap, skip, use, hold, jog };
}
async function play(p) {
  const { here, tick, goto, key, tap, skip, use, hold, jog } = await setupRun(p);
  const check = async (prop) => assert(await p.evaluate((k) => s[k], prop), prop);
  const form = async (name) => {
    if ((await here()).form !== name) await key('t', 27);
    assert.equal((await here()).form, name);
  };

  // Orient the character and view before a jump on a narrow platform.
  const face = async (yaw) =>
    p.evaluate((yaw) => {
      lens.yaw = yaw;
      hero.yaw = yaw + Math.PI;
      run(3);
    }, yaw);
  const stride = async (yaw, count, keys = ['w', 'Shift']) => {
    await face(yaw);
    await hold(keys, count);
  };
  const render = async () => p.evaluate(() => __game.step(1, 1 / 60, true));
  async function audit() {
    const data = await p.evaluate(() => JSON.parse(JSON.stringify(s)));
    assert.deepEqual(readThread(data), data, 'Save changed during validation');
    const info = await p.evaluate(() => __game.continuation.active.info());
    assert(info.tasks.length <= 4);
    if (!info.complete) assert(info.tasks.length);
    assert.equal(info.complete, data.complete);
    return data;
  }

  // Decline, accept, then find both exposure plates.
  {
    assert.match((await here()).near, /Listen at the dumbwaiter/);
    await tap();
    await skip();
    await key('2', 8);
    assert(!(await p.evaluate(() => s)));
    await tap();
    await skip();
    await key('1', 16);
    assert.equal(await p.evaluate(() => __game.story.book.focus), 'annex');
    await use(5, -0.86, 0.313, 'Brine');
    await use(5, -0.64, -1.388, 'Vale');
    await key('3', 10);
    await skip();
    for (const [x, z] of [
      [-2, 2],
      [1, -1],
      [1, 1],
    ])
      await use(4, x * 1.215, z * 1.215, 'mirror');
    await goto(0, -0.686, -3.365, 'shutter');
    await tap();
    await tick(4);
    await goto(0, 2.078, -1.53);
    await p.evaluate(() => {
      lens.yaw = 0;
      hero.yaw = Math.PI;
      run(3);
    });
    await hold(['w', 'Space'], 17);
    await tap();
    await hold(['d'], 37);
    await tap();
    await skip();
    await tick(10);
    assert(await p.evaluate(() => s.image));
    await jog(2.046, -2.549);
    await tap();
    await hold(['s'], 30);
    await use(0, -2.046, -3.365, 'middle');
    assert.equal(await p.evaluate(() => s.portraits), 3);
    await goto(0, -1, -1);
    for (const [x, z] of [
      [-2, 2],
      [2, 0],
      [1, 3],
      [1, -3],
      [-3, -3],
    ])
      await use(1, x * 1.135, z * 1.135, 'mirror');
    await check('sun');
    await use(1, 5.314, 0, 'bolt');
    await audit();
    await render();
  }

  // East
  {
    await form('cat');
    for (const i of [0, 2, 3, 4, 5]) await use(6, -0.819, (i - 2.5) * 1.361, 'Reverse');
    await use(6, -2.96, 0, 'docket');
    await tick(184);
    await skip();
    await tick(10);
    await check('post');
    for (const i of [0, 1, 1, 2, 2, 0, 1, 2, 0, 1, 1, 2, 2, 0]) await use(2, (i - 1) * 2.256, -1.232, 'Draw|Pour');
    await check('mercury');
    for (const i of [0, 1, 3, 4]) await use(3, (i - 2) * 1.611, 0.32, 'Soak|Wring');
    await check('linen');
    await goto(7, 0, -3.51);
    for (const i of [0, 2]) await use(7, -3.846 + i * 1.46, -0.93, 'lift');
    await goto(7, 2.273, -1.772);
    await tick(51);
    await p.evaluate(() => {
      lens.yaw = 0;
      hero.yaw = 0;
      run(3);
    });
    await key('t', 30);
    await hold(['s', 'Shift'], 42);
    await tick(33);
    await p.evaluate(() => {
      lens.yaw = 0;
      hero.yaw = Math.PI / 2;
      run(2);
    });
    await hold(['d', 'Shift'], 25);
    await tap();
    await skip();
    await check('tare');
    await jog(4.493, 4.765);
    await form('cat');
    await audit();
  }

  // South
  {
    await form('cat');
    await goto(9, 0, -1.87, 'speaking');
    await key('f', 18);
    await key('t', 23);
    await key('f', 18);
    await key('t', 24);
    const plug = [3, 5, 4, 0, 2, 1];
    for (let i = 0; i < 6; i++) {
      await use(9, (i - 2.5) * 1.605, 1.911, 'Pick up ' + 'ABCDEF'[i]);
      await use(9, (plug[i] - 2.5) * 1.605, 4.404, 'Plug ' + 'ABCDEF'[i]);
    }
    await use(9, -2.43, -1.619, 'Test');
    await check('relay');
    await goto(9, 0, -1.87, 'speaking');
    await goto(10, -4.447, 0);
    await audit();
  }

  // Dark
  {
    await form('cat');
    await goto(9, -4.457, 0);
    await key('t', 21);
    await p.evaluate(() => {
      lens.yaw = Math.PI / 2;
      hero.yaw = -Math.PI / 2;
      run(4);
    });
    await hold(['w', 'Shift'], 42);
    await key('t', 23);
    for (const [i, n] of [4, 3, 5].entries()) {
      await goto(8, (1 - i) * 1.895, 0.286, 'Advance');
      for (let j = 0; j < n; j++) await tap(6);
    }
    await skip();
    assert(await p.evaluate(() => s.safelight));
    await goto(4, 0, 4.558);
    await audit();
  }

  // Record
  {
    await form('cat');
    await goto(10, -4.848, 1.016);
    await goto(10, -2.211, 1.624);
    await face(0);
    await hold(['w', 'Space'], 16);
    await key('t', 23);
    await face(0);
    await hold(['w', 'Shift'], 21);
    await tap();
    await skip();
    await tick(8);
    await check('brake');
    await face(0);
    await hold(['w', 'Shift'], 20);
    await key('t', 26);
    await face(-Math.PI / 2);
    await hold(['w', 'Space', 'Shift'], 18);
    await face(-Math.PI / 2);
    await hold(['w'], 36);
    await tap();
    await skip();
    await tick(6);
    await check('stylus');
    await goto(10, 0.35, 2.667, 'Listen');
    await key('f', 20);
    await key('f', 22);
    await key('t', 23);
    await key('f', 20);
    await skip();
    await tick(14);
    await check('live');
    await use(11, 0, -0.136, 'lift');
    await key(urgent ? '2' : '1', 6);
    await skip();
    await check('descent');
    await goto(11, 0, 5.06, 'Ride');
    await form('cat');
    await tap(17);
    assert.equal(await p.evaluate(() => area().level), 1);
    await audit();
    await render();
  }

  // Boat
  {
    await form('cat');
    await use(5, -3.588, 4.237, urgent ? 'Vale' : 'Brine');
    await goto(4, 3.528, 5.118);
    await stride(0, 22);
    await stride(Math.PI / 2, 5);
    await stride(0, 23);
    await stride(Math.PI / 2, 25);
    await key('t', 23);
    await stride(Math.PI / 2, 22);
    await stride(Math.PI / 2, 11, ['w', 'Space', 'Shift']);
    await tap();
    await skip();
    await check('keel');
    await stride(-Math.PI / 2, 47);
    await stride(Math.PI, 43);
    await stride(Math.PI, 10, ['w', 'Space', 'Shift']);
    await stride(Math.PI, 37);
    await tick(16);
    await stride(Math.PI, 14);
    await key('t', 26);
    await goto(4, 4.746, 1.729, 'Turn');
    await tap(6);
    await tap(11);
    await tick(42);
    await goto(4, 3.528, 5.118);
    await stride(0, 24);
    await stride(Math.PI / 2, 5);
    await stride(0, 10);
    await stride(Math.PI / 2, 16, ['w', 'Shift', 'Space']);
    await stride(Math.PI / 2, 15, ['w', 'Shift', 'Space']);
    await stride(Math.PI / 2, 25, ['w']);
    await stride(Math.PI / 2, 18, ['w', 'Space']);
    await tap();
    await skip();
    await check('hull');
    await jog(-4.83, 0.413);
    await audit();
    await render();
  }

  // Wind
  {
    await form('cat');
    for (const i of [3, 2, 4, 1, 5, 0, 3, 2])
      await use(0, i < 3 ? -2.971 : (i - 4) * 1.376, i < 3 ? -2.986 + i * 1.296 : -1.411, 'Slide');
    await check('dew');
    await key('t', 27);
    await goto(1, -3.194, -1.49);
    await tick(38);
    await stride(0, 18);
    await tap();
    const points = [
      [-3.137, -3.84],
      [3.137, -3.84],
      [3.137, 3.84],
      [-3.137, 3.84],
    ];
    let hereId = 0;
    for (const i of [1, 0, 2, 0, 1, 0, 3, 0, 1]) {
      for (let k = 0; k < 3 && hereId !== i; k++) {
        const step = (i + 4 - hereId) % 4 > 2 ? -1 : 1,
          next = (hereId + 4 + step) % 4;
        if ((step === 1 && hereId % 2 === 0) || (step === -1 && hereId % 2 === 1)) {
          await jog(...points[hereId]);
          await jog(...points[next]);
        } else {
          await jog(Math.sign(points[hereId][0]) * 3.947, Math.sign(points[hereId][1]) * 3.861);
          await jog(Math.sign(points[hereId][0]) * 3.947, Math.sign(points[next][1]) * 3.861);
        }
        hereId = next;
      }
      const pose = await jog(Math.sign(points[i][0]) * 3.054, Math.sign(points[i][1]) * 3.142);
      assert.match(pose.near || '', /Open|Close/);
      await tap(5);
    }
    await skip();
    await check('wind');
    await jog(4.732, -3.636);
    await form('cat');
    await audit();
  }

  // Canal
  {
    await form('cat');
    const jump = async (yaw) => {
      await face(yaw);
      await hold(['w', 'Space'], 18);
    };
    await use(2, -1.304, -1.165, 'Tow');
    await use(2, -3.343, 1.865, 'Reverse');
    for (const i of [...'245310246531243']) {
      await use(2, (Number(i) - 3) * 1.304, -1.165, 'Tow');
      await tick(8);
    }
    await check('lock');
    await goto(3, -5.147, -0.2);
    await jog(-4.447, -0.184);
    await jump(-Math.PI / 2);
    for (const [from, z] of [
      [-3.518, -0.512],
      [-1.773, 0.052],
      [0, 0.697],
      [1.781, 0.911],
    ]) {
      await jog(from + 0.447, z);
      await jump(-Math.PI / 2);
    }
    await tap();
    await skip();
    await check('span');
    await jog(3.178, 0.174);
    await jog(5.266, 0.102);
    await audit();
    await render();
  }

  // Dye
  {
    await form('cat');
    await use(9, 3.111, -3.244, 'Madder');
    await key('3', 13);
    await skip();
    for (let i = 0; i < 7; i++) await use(9, -1.308 * (i - 3), 1.999, 'tap');
    await use(9, -1.136, -0.722, 'sample');
    await check('forecast');
    for (const i of [0, 2, 3, 4, 6]) await use(9, -1.308 * (i - 3), 1.999, 'tap');
    await use(9, 1.132, -0.722, 'Stop');
    await check('dye');
    await goto(8, 4.847, 0);
    for (const i of [14, 19, 24, 23, 18, 17, 22, 21, 20, 15, 16, 11, 12, 7, 8, 3, 2, 1, 6, 5, 10])
      await jog(1.443 * ((i % 5) - 2), 1.443 * (Math.floor(i / 5) - 2));
    await skip();
    await check('under');
    await jog(-4.692, 0);
    await goto(8, -4.87, 3.118);
    await goto(10, 0.053, -0.462);
    for (const [i, n] of [3, 2, 2, 1, 6, 1].entries()) {
      await goto(10, 1.409 * (2.5 - i), 1.198, 'row ' + (i + 1));
      for (let j = 0; j < n; j++) await tap(4);
    }
    await skip();
    await check('weave');
    await goto(10, 0, -1.292);
    await tick(7);
    await audit();
  }

  // Crane
  {
    await form('cat');
    await goto(6, -4.871, 0);
    await p.evaluate(() => {
      lens.yaw = -Math.PI / 2;
      hero.yaw = Math.PI / 2;
      run(4);
    });
    await hold(['w', 'Space'], 19);
    for (const i of [...'013210321323101032303'].map(Number)) {
      const slot = await p.evaluate(() => s.cart);
      const [dx, dz] = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ][i];
      const pose = await jog(
        ((slot % 5) - 2) * 1.789 + dx * 0.389,
        (Math.floor(slot / 5) - 2) * 1.789 + dz * 0.389,
        18,
      );
      assert.equal(pose.near, 'Ride ' + ['north', 'east', 'south', 'west'][i]);
      await tap(58);
      await skip();
    }
    assert(await p.evaluate(() => s.drum));
    await audit();
  }

  // Pump
  {
    await form('cat');
    await goto(7, -2.531, -0.154, 'piston');
    await p.evaluate(() => {
      lens.yaw = -Math.PI / 2;
      hero.yaw = Math.PI / 2;
      run(4);
    });
    const cams = [
      [0, 3, 6, 9],
      [0, 2, 5, 6, 8, 11],
      [0, 1, 3, 5, 6, 7, 9, 11],
    ];
    for (let stage = 0; stage < 3; stage++) {
      const unit = [0.523, 0.483, 0.431][stage];
      await tap(1);
      let prior = 1;
      for (const k of cams[stage]) {
        const now = Math.round(((k + 2) * unit) / 0.05);
        await tick(now - prior);
        await tap(1);
        prior = now + 1;
      }
    }
    await skip();
    await check('pump');
    await goto(11, 0.099, 1.053);
    await p.evaluate(() => {
      lens.yaw = 0;
      hero.yaw = Math.PI;
      run(4);
    });
    for (const i of [1, 2, 0, 1, 3, 2, 3]) {
      await use(11, (i - 1.5) * 2, 0.053, 'neck|outlet|Charge');
    }
    await check('clear');
    await use(11, 0.943, 2.514, 'Talk');
    await check('landing');
    await goto(11, 3.614, 5.063, 'Ride');
    await tap(15);
    assert.equal(await p.evaluate(() => area().level), 2);
    await audit();
    await render();
  }

  // Library
  {
    await form('cat');
    await use(5, -0.61, -1.401, urgent ? 'Vale' : 'Brine');
    for (const [a, b] of [1, 2, -1, 1, 2, 6, 4, 0].entries()) {
      if (b === -1) continue;
      for (const i of [a, b])
        await use(6, [-4.398, -2.357, 2.357, 4.398][i % 4], i < 4 ? -3.915 : 3.915, 'ribbon|Trace');
    }
    await use(6, 0, -0.729, 'register');
    assert(await p.evaluate(() => s.catalogue));
    await goto(7, -5.073, 0);
    await audit();
    await render();
  }

  // Seed
  {
    await form('cat');
    await goto(4, 0, 3.951);
    let last = Array(12).fill(0);
    for (const row of [
      [0, 0, 0, 0, 1, 2, 1, 1, 1, 2, 2, 2],
      [0, 1, 1, 1, 2, 1, 2, 0, 0, 0, 2, 2],
      [1, 2, 0, 1, 2, 0, 1, 2, 0, 2, 1, 0],
    ]) {
      for (const [i, n] of row.entries()) {
        if (n === last[i]) continue;
        await goto(4, (i - 5.5) * 0.784, 1.056, 'Move');
        for (let j = 0; j < (n - last[i] + 3) % 3; j++) await tap(4);
      }
      await use(4, -3.078, 2.311, 'Weigh');
      last = row;
    }
    await tick(3);
    await use(4, 0, 2.149, 'Name');
    await use(4, (urgent ? -1.5 : -4.5) * 0.784, 1.056, urgent ? 'Name Elder' : 'Name Birch');
    await key(urgent ? '2' : '1', 12);
    await skip();
    assert(await p.evaluate(() => s.seed));
    await goto(8, 0, -5.09);
    await audit();
  }

  // Press
  {
    await form('cat');
    await goto(8, 0, -3.344);
    await tick(7);
    for (const n of [4, 5, 6, 3, 7, 5, 4, 6, 4]) {
      await use(8, (4 - n) * 1.095, 0.136, 'Flip');
    }
    await goto(8, 4.913, 2.823);
    await key('t', 23);
    await jog(2.851, 2.831);
    await tap();
    await jog(-2.851, 2.831);
    await tap();
    await jog(-5.109, 2.831);
    await key('t', 23);
    await goto(8, -2.448, 4.412);
    await p.evaluate(() => {
      hero.yaw = Math.PI / 2;
      lens.yaw = -Math.PI / 2;
      run(4);
    });
    await hold(['w', 'Space'], 18);
    await jog(0, 4.412);
    await tick(13);
    await skip();
    assert(await p.evaluate(() => s.proof));
    await jog(2.717, 4.412);
    await goto(9, -4.959, 0);
    await audit();
  }

  // Chart
  {
    await form('cat');
    const cell = async (i) => goto(9, ((i % 6) - 2.5) * 1.167, (Math.floor(i / 6) - 2.5) * 1.167, 'lug ');
    await goto(9, 0, -4.779);
    for (const i of [0, 7, 14, 21, 28, 35]) {
      await cell(i);
      await key('f', 18);
    }
    assert.equal(await p.evaluate(() => s.axes), 4095);
    await key('t', 21);
    for (const i of [0, 7, 9, 15, 16, 19, 21, 22, 25, 30]) {
      await cell(i);
      await key('f', 18);
    }
    await key('t', 21);
    for (const i of [1, 11, 12, 16, 27, 31, 35]) {
      await cell(i);
      await tap();
    }
    await goto(9, -0.138, -0.832);
    await tick(5);
    await use(9, 4.303, 3.226, 'pressure');
    assert(await p.evaluate(() => s.chart));
    await goto(10, -5.187, 0);
    await audit();
  }

  // Binding
  {
    await form('cat');
    const face = async (yaw) =>
      p.evaluate((yaw) => {
        hero.yaw = yaw;
        lens.yaw = yaw - Math.PI;
        run(4);
      }, yaw);
    const jump = async (yaw, n = 19, sprint = false) => {
      await face(yaw);
      await hold(sprint ? ['w', 'Shift', 'Space'] : ['w', 'Space'], n);
    };
    const eye = async (x, z, i) => {
      await jog(x, z);
      await tap();
      assert.equal(await p.evaluate(() => s.lace), i);
    };
    await goto(10, -4.067, 1.174);
    await jump(0);
    await jog(-4.047, 2.524);
    await jump(0);
    await eye(-4.047, 4.114, 1);
    await key('t', 26);
    await eye(-0.038, 4.114, 2);
    await key('t', 26);
    await jump(Math.PI / 2);
    await eye(3.147, 4.114, 3);
    await jog(3.147, 3.697);
    await jump(Math.PI, 12, true);
    await eye(3.147, 1.626, 4);
    await face(Math.PI);
    await eye(3.147, -2.31, 5);
    await key('t', 26);
    await eye(0.347, -2.31, 6);
    await key('t', 26);
    await jump(-Math.PI / 2, 13, true);
    await eye(-2.446, -2.31, 7);
    await face(0);
    await eye(-2.446, -0.251, 8);
    await jog(-1.395, -0.251);
    await tap();
    await skip();
    assert(await p.evaluate(() => s.binding));
    await jog(-4.347, 0.466);
    await goto(11, -5.128, 0);
    await audit();
    await render();
  }

  // Refuge
  {
    await form('cat');
    await goto(4, 0, -4.671);
    await key('t', 24);
    await goto(0, 0, 4.94);
    await key('t', 24);
    await use(0, 4.979, 0.704, 'bolt');
    await goto(0, -0.132, -1.642);
    await tick(7);
    for (const v of [4, 2, 1, 3]) await use(0, (v - 2.5) * 2.614, -1.243, 'Hang');
    await goto(0, 0.15, 2.058);
    await tap();
    await key('t', 25);
    await tap();
    await skip();
    assert(await p.evaluate(() => s.portrait));
    await goto(0, -2.851, 2.612);
    await tick(8);
    await goto(1, -5.182, 0.064);
    await form('cat');
    await audit();
    await render();
  }

  // Chapel
  {
    await form('cat');
    await goto(1, 1.019, 3.839);
    await tick(6);
    for (const x of [-3.02, 3.041]) for (const z of [-1.573, 1.386, 3.637]) await use(1, x, z, 'part');
    await use(1, 0, 2.082, 'river');
    let rat = false;
    for (const tone of [1, 2, 3, 7, 8, 6, 7, 4, 3, 2, 1, 7, 5, 1]) {
      if (tone > 4 !== rat) {
        await key('t', 25);
        rat = !rat;
      }
      const x = [-2.348, -0.778, 0.778, 2.348][(tone - 1) % 4];
      await goto(1, x, -1.343, 'Try ');
      await key('f', 18);
    }
    await skip();
    assert(await p.evaluate(() => s.root));
    await goto(1, 0, -0.611);
    await tick(12);
    await goto(2, -5.23, 0.079);
    await audit();
  }

  // Archive
  {
    await form('cat');
    await goto(2, 0, 4.913);
    await tick(5);
    const towers = [0, 1, 2, 5, 6, 7, 8, 10, 13, 14];
    const grid = (n) => (n - 1.5) * 1.939;
    const want = [1, 0, 1, 1, 2, 1, 2, 1, 0, 2],
      original = [2, 1, 2, 0, 0, 2, 0, 2, 2, 0];
    for (const [i, n] of towers.entries()) {
      await goto(2, grid(n % 4), grid((n / 4) | 0) + 0.713, 'Raise stack ' + (i + 1));
      for (let k = 0; k < (want[i] + 3 - original[i]) % 3; k++) await tap(8);
    }
    await skip();
    assert(await p.evaluate(() => s.glass));
    await goto(2, 0, -3.467);
    await tick(11);
    await goto(3, -5.217, 0);
    await audit();
  }

  // Kiln
  {
    await form('cat');
    for (const digit of '00010102102132432') {
      await use(3, (Number(digit) - 2) * 2.064, 0.527, 'bellows|Share|tap');
    }
    await skip();
    assert(await p.evaluate(() => s.seal));
    await goto(3, 0, 1.527);
    await tick(5);
    await goto(7, 0, -5.056);
    await audit();
  }

  // Ferry
  {
    await form('cat');
    await goto(7, -5.316, -0.079);
    await p.evaluate(() => {
      lens.yaw = Math.PI * 1.5;
      hero.yaw = Math.PI / 2;
      run(3);
    });
    await jog(-3.524, -0.469);
    await tap();
    for (const [x, z] of [
      [-2.901, -2.958],
      [0, -3.336],
      [2.918, -2.554],
      [2.731, 0.364],
      [-0.039, -0.218],
      [-2.767, 1.273],
      [-2.416, 3.016],
      [0, 3.536],
    ]) {
      await jog(x, z, 47);
    }
    await skip();
    await jog(0, 5.643);
    await goto(11, 0, -5.271);
    assert(await p.evaluate(() => s.ferry));
    await audit();
  }

  // Rescue
  {
    await form('cat');
    const face = async (yaw) =>
      p.evaluate((yaw) => {
        hero.yaw = yaw;
        lens.yaw = yaw - Math.PI;
        run(4);
      }, yaw);
    async function weight(a, b, d) {
      const old = await p.evaluate(() => s.ballast);
      for (const [i, n] of [a, b, d].entries()) {
        if (old[i] === n) continue;
        const x = [-1.968, -0.497, 1.864][i];
        await goto(11, x, -4.815, 'to');
        for (let j = 0; j < (n - old[i] + 3) % 3; j++) await tap(3);
      }
    }
    const up = async () => {
      await goto(11, 0.135, -4.784);
      await jog(0.135, -0.578);
    };
    const down = async () => {
      await jog(0.127, -0.563);
      await jog(0.142, -4.933);
    };
    const vault = async (dir) => {
      await jog(dir * 0.566, -0.582);
      await face((dir * Math.PI) / 2);
      await hold(['w', 'Space'], 17);
      await jog(dir * 2.146, -0.556);
    };
    await use(11, 2.981, -4.021, 'Call');
    await key(urgent ? '1' : '2', 9);
    await skip();
    if (urgent) await check('wet');
    await weight(...(urgent ? [0, 0, 2] : [1, 2, 0]));
    await up();
    await key('t', 25);
    await jog(-2.142, -0.742);
    await tap();
    await skip();
    await check('sling');
    await down();
    await key('t', 24);
    if (!urgent) {
      await weight(1, 0, 1);
      await up();
      await vault(1);
      await face(-0.135);
      await tap();
      await tick(21);
      await skip();
      await check('safe');
      await down();
    }
    await weight(0, 2, 0);
    await up();
    await vault(-1);
    await tap();
    await skip();
    await check('saved');
    await down();
    await use(11, 2.965, -4.021, 'Talk');
    await check('reunion');
    await use(11, 2.984, -4.021, 'Talk');
    if (!urgent) await check('settled');
    await goto(7, 0, 5.15);
    await audit();
    await render();
  }

  // Roll
  {
    await form('cat');
    await use(5, -0.47, -1.101, 'Fen');
    await use(5, -1.832, 1.492, 'Leave');
    await key('t', 22);
    await tap();
    await skip();
    await key(urgent ? '2' : '1', 9);
    await skip();
    await key('1', 8);
    await skip();
    await check('opened');
    assert.equal(await p.evaluate(() => s.end), urgent ? 2 : 1);
    await key('t', 22);
    await goto(5, 4.709, 2.811, 'Rain Office');
    await audit();
    await render();
  }

  // Rain
  {
    await form('cat');
    await use(5, 4.709, 2.811, 'Rain Office');
    assert.equal(await p.evaluate(() => area().level), 3);
    await use(5, -0.379, 1.09, 'Orlo');
    await check('bureau');
    await use(5, 1.212, 1.078, 'Wick');
    await key('2', 10);
    await skip();
    await goto(6, 0, -4.485);
    await jog(0, -1.737);
    await tick(5);
    await tap(84);
    await check('heldRain');
    await key('t', 26);
    await tap(84);
    await check('lostRain');
    await key('t', 26);
    await jog(0, -4.477);
    await goto(5, 0, -0.251);
    await tick(4);
    await use(5, -3.542, -1.112, 'Clip A');
    await use(5, -2.538, -1.112, 'Compare B');
    await check('inquiry');
    await goto(6, -5.047, 0);
    await use(5, 3.496, 4.819, 'Pump Gallery');
    assert.equal(await p.evaluate(() => area().level), 2);
    await use(5, 4.709, 2.811, 'Rain Office');
    await audit();
    await render();
  }

  // Kite
  {
    await form('cat');
    const face = async (yaw) =>
      p.evaluate((yaw) => {
        hero.yaw = yaw;
        lens.yaw = yaw - Math.PI;
        run(5);
      }, yaw);
    const jump = async (yaw, n = 16, sprint = false) => {
      await face(yaw);
      await hold(sprint ? ['w', 'Shift', 'Space'] : ['w', 'Space'], n);
    };
    const peg = async (x, z, label) => {
      await jog(x, z, 77);
      assert.match((await here()).near || '', new RegExp(label));
      await tap(9);
    };
    const R = Math.PI / 2;
    await goto(4, 4.218, 0.329);
    await jog(2.548, 0.511);
    await jog(0.071, 0.726);
    await peg(-0.891, 0.422, 'gazebo');
    await jump(R + 1.022, 13);
    await peg(0.389, -0.671, 'Aumann');
    await face(-2.267);
    await jog(-0.259, -1.221);
    await jog(-1.041, -2.631);
    await jump(-R, 16);
    await peg(-2.022, -2.591, 'Eigenspace');
    await jog(-2.174, -1.483);
    await peg(-2.227, -0.864, 'Corner');
    await jump(0, 12);
    await peg(-1.974, 0.041, 'Darwin');
    await face(-0.193);
    await jog(-2.46, 0.272);
    await jump(0, 10);
    await peg(-2.572, 0.926, 'Cantor');
    await jog(-2.609, 2.148);
    await peg(-1.831, 3.092, 'Garden');
    await jog(1.351, 3.051);
    await peg(1.457, 2.378, 'Fire pit');
    await jog(1.13, 1.964);
    await jump(-R, 15);
    await peg(0.038, 1.956, 'Bayes');
    await face(-2.691);
    await jog(-0.927, 0.768);
    await peg(-0.931, 0.377, 'Close the loop');
    await skip();
    assert(await p.evaluate(() => s.kite));
    await jog(0.047, 0.763);
    await jog(2.274, 0.586);
    await jog(4.195, 0.697);
    await audit();
  }

  // Clock
  {
    await form('cat');
    await goto(0, 0, 2.902);
    await tick(6);
    for (const [i, n] of [2, 4, 6, 7].entries()) {
      await goto(0, (i - 1.5) * 2.219 * 0.711, -1.284, 'Advance');
      for (let j = 0; j < n; j++) await tap(7);
    }
    await tick(18);
    await use(0, 0, 1.051, 'reading');
    assert(await p.evaluate(() => s.almanac));
    await goto(1, -4.75, 0.026);
    await audit();
  }

  // Salt
  {
    await form('cat');
    await use(1, 1.693, 4.322, 'Sedge');
    const seq = [
      [13, 2, 2, 25],
      [19, 1, 1, 21],
      [20, 1, 1, 22],
      [21, 1, 1, 23],
      [10, 0, 2, 22],
      [17, 1, 2, 29],
      [23, 0, 3, 21],
      [22, 0, 3, 20],
      [21, 0, 3, 19],
      [24, 2, 1, 26],
      [25, 0, 0, 13],
      [32, 2, 0, 20],
      [19, 2, 1, 21],
      [7, 0, 2, 19],
      [20, 2, 1, 22],
      [18, 0, 1, 20],
      [19, 0, 1, 21],
      [28, 2, 0, 16],
      [22, 2, 0, 10],
      [20, 0, 1, 22],
      [16, 0, 2, 28],
    ];
    const names = ['plum', 'fern', 'rose'],
      dir = ['north', 'east', 'south', 'west'];
    const step = async ([spot, i, d, next]) => {
      const x = ((spot % 6) - 2.5) * 1.274 + [0, 1, 0, -1][d] * 0.43,
        z = (Math.floor(spot / 6) - 2.5) * 1.274 - 0.142 + [-1, 0, 1, 0][d] * 0.43;
      let q;
      if (spot === 28 || (spot === 16 && next === 28)) {
        if (spot === 28) {
          await goto(1, 0.575, 1.783);
          await goto(1, -0.017, 1.767);
          await p.evaluate(() => {
            hero.yaw = Math.PI / 2;
            lens.yaw = -Math.PI / 2;
            run(4);
          });
          await hold(['w', 'Space'], 14);
        }
        q = await jog(x, z, 43);
      } else q = await goto(1, x, z);
      if (q.near !== 'Push ' + names[i] + ' ' + dir[d]) q = await jog(x, z, 40);
      assert.equal(q.near, 'Push ' + names[i] + ' ' + dir[d]);
      await tap(18);
      assert.equal(await p.evaluate((i) => s.plants[i], i), next);
    };
    await step(seq[0]);
    await use(1, -4.512, 1.927, 'Pull the last');
    await tick(7);
    for (const q of seq) await step(q);
    await skip();
    assert(await p.evaluate(() => s.salt));
    await goto(2, -4.732, 0);
    await audit();
  }

  // Cloud
  {
    await form('cat');
    const wait = async (what, op = 1, n = 216) => {
      const out = await p.evaluate(
        ([what, op, n]) => {
          for (let i = 0; i < n; i++) {
            run(1);
            const r = area().current();
            if (typeof what === 'number' ? r.px * op >= what * op : __game.near?.includes(what)) return summary();
          }
        },
        [what, op, n],
      );
      assert(out, what + ' absent');
    };
    await goto(2, -3.741, -0.941, 'Untie');
    await tick(8);
    await tap(4);
    await key('t', 9);
    await wait('shutter 2');
    await tap(7);
    await wait('shutter 4');
    await tap(7);
    await wait(1.291);
    await key('t', 11);
    await wait('shutter 6');
    await tap(9);
    await wait('shutter 5');
    await tap(11);
    await wait(1.341, -1);
    await key('t', 12);
    await wait('shutter 3');
    await tap(5);
    await key('t', 11);
    await wait('shutter 1');
    await key('f', 8);
    await skip();
    await tick(46);
    assert(await p.evaluate(() => s.cloud));
    await goto(3, -4.833, 0);
    await audit();
  }

  // Head
  {
    await form('cat');
    await use(3, -3.197, -3.661, 'big wheel');
    await check('census');
    await goto(3, -4.302, 0.033);
    await tick(4);
    await key('t', 24);
    await jog(1.328, 0.03);
    await tap(3);
    await skip();
    await key(urgent ? '2' : '1', 13);
    await skip();
    assert.equal(await p.evaluate(() => s.unlisted), urgent ? 2 : 1);
    await jog(-4.131, 0.011);
    await tick(26);
    await skip();
    await check('outside');
    await key('t', 22);
    await use(3, -3.197, -3.661, 'main gate');
    await check('header');
    await goto(7, 0, -4.392);
    await audit();
    await render();
  }

  // Copy
  {
    await form('cat');
    await use(8, -2.268, -1.336, 'cutter');
    for (const [i, n] of [3, 0, 0, 3, 3, 3, 2, 1].entries()) {
      await goto(8, -(i - 3.5) * 0.901, 0.522, 'Turn ' + 'ABCDEFGH'[i]);
      for (let j = 0; j < 4; j++) {
        if ((await p.evaluate((i) => s.tape[i], i)) === n) break;
        await tap(7);
      }
    }
    await goto(8, 0, -1.355, 'Wind the cutter');
    await tick(10);
    await tap(53);
    await tick(124);
    await skip();
    await check('reverse');
    await goto(9, -4.682, 0);
    await audit();
  }

  // Relay
  {
    await form('cat');
    await use(9, 1.499, 0.696, 'copper key');
    await check('remote');
    await goto(9, 0, 0.488, 'Release');
    await tap(94);
    await skip();
    await check('emptyTrial');
    await goto(6, 0, 4.673);
    await jog(0, 1.909);
    for (let i = 0; i < 3; i++) await tap(5);
    assert.equal(await p.evaluate(() => s.cargo), 3);
    await jog(0, 4.536);
    await use(9, 0, 0.48, 'Release');
    await tick(95);
    await skip();
    await check('experiment');
    await tick(10);
    await goto(9, 4.895, 0);
    await audit();
  }

  // Bridge
  {
    await form('cat');
    const xy = (n) => [((n % 4) - 1.5) * 1.879, (Math.floor(n / 4) - 1.5) * 1.879 + 0.658];
    const spot = async (n) => {
      const [x, z] = xy(n);
      const result = await jog(x, z);
      assert(
        Math.hypot(result.loc[0] - x, result.loc[2] - z) < 0.583,
        'Failed to reach ' + JSON.stringify(n) + ' standing at ' + JSON.stringify(result),
      );
    };
    await goto(10, -0.899, -4.272);
    let old = 1;
    const crawl = (a, b) =>
      [
        [4, 8],
        [7, 6],
        [9, 13],
      ].some((pair) => pair.includes(a) && pair.includes(b));
    for (const step of [
      1,
      2,
      3,
      'C',
      2,
      1,
      5,
      'B',
      4,
      8,
      12,
      'D',
      13,
      9,
      5,
      6,
      7,
      'A',
      6,
      2,
      3,
      'C',
      2,
      6,
      10,
      9,
      13,
      14,
    ]) {
      if (typeof step === 'number') {
        if (crawl(old, step)) await form('rat');
        await spot(step);
        old = step;
        continue;
      }
      await form(['B', 'D'].includes(step) ? 'rat' : 'cat');
      assert.match((await here()).near, new RegExp('Press ' + step));
      await tap(17);
    }
    await jog(2.817, 3.157);
    await tap();
    await skip();
    await tick(20);
    assert(await p.evaluate(() => s.brace));
    await goto(10, -0.93, -4.958);
    await form('rat');
    await jog(0, -5.331);
    await jog(0, -6.508);
    assert.equal((await here()).n, 6);
    await jog(-1.233, 4.931);
    await form('cat');
    await audit();
  }

  // Gallery
  {
    await form('cat');
    await use(7, -2.34, 0, 'Fit the brace');
    await check('coupled');
    await tick(5);
    for (let i = 1; i <= 16; i++) {
      const a = (i * Math.PI) / 8;
      await jog(-2.25 * Math.cos(a), -2.25 * Math.sin(a));
      await tick(3);
      assert.equal(await p.evaluate(() => s.winding), i);
      if (i === 4 || i === 12) {
        const sign = i === 4 ? -1 : 1;
        await key('t', 26);
        await jog(0, sign * 3.629);
        await tap(13);
        await jog(0, sign * 2.247);
        await key('t', 26);
      }
    }
    await tap();
    await skip();
    await check('bypass');
    await goto(6, 0, 4.602);
    await jog(0, 1.866);
    await tap(5);
    await jog(0, 4.601);
    await use(9, -1.445, 0.472, 'Set full');
    await goto(9, 0, 0.377, 'Release');
    await tap(92);
    await skip();
    await check('verified');
    await goto(11, -4.847, 0);
    await audit();
    await render();
  }

  // End
  {
    await form('cat');
    await use(11, -3.421, -3.359, 'reserve log');
    await check('storm');
    await goto(11, -3.894, 0.027);
    await tick(8);
    await render();
    const set = async (i) => {
      const z = (i - 1) * 2.487;
      await use(11, -0.289, z, ['Garden', 'Mill', 'Bath'][i]);
    };
    await set(2);
    await use(11, -1.624, -2.467, 'Take back');
    let n = 0;
    for (const x of '012021201202012') {
      await set(+x);
      assert.equal(await p.evaluate(() => s.gates.filter(Boolean).length), ++n);
    }
    await check('primed');
    await goto(10, 4.871, 0.173, 'all-clear');
    await tick(8);
    await render();
    await tap(63);
    await tick(194);
    await check('complete');
    await skip();
    await key('2', 28);
    await skip();
    await check('complete');
    await goto(10, 4.872, -0.836);
    await tick(8);
    await render();
    await use(10, 4.874, -1.163, 'dedication');
    await key('t', 26);
    await jog(4.86, -2.854);
    await tick(8);
    await check('reader');
    await tick(8);
    await render();
    await key('t', 26);
    await p.evaluate(() => {
      lens.yaw = Math.PI;
      hero.yaw = 0;
      run(5);
    });
    await hold(['w', 'Shift', 'Space'], 15);
    await tick(11);
    assert.equal(await p.evaluate(() => s.reader), 3);
    await tick(8);
    await render();
    const final = await audit();
    assert.deepEqual(final.seen, [4095, 4095, 4095, 4095]);
    assert.equal(final.wet, urgent);
    assert(final.safe && final.saved && final.seal && final.portrait && final.reader === 3);
    assert.equal(await p.evaluate(() => __game.story.wallet.cash), dawn.wallet.cash + 50);
    await use(5, 3.666, 4.929, 'Pump Gallery');
    await use(5, -0.467, -1.041, 'Fen');
    await goto(5, -1.389, 3.218, 'Pass the plum');
    await tap(13);
    assert(await p.evaluate(() => __game.continuation.active.frame?.eye?.toArray().every(Number.isFinite)));
    await render();
    await skip();
    await tick(85);
    await check('sharedPlum');
    await use(5, 3.558, 4.938, 'Sluices');
    await use(5, 3.557, 4.917, 'Despatch');
    await use(5, 4.041, 3.003, 'duty');
    await use(5, -0.95, 2.767, 'flowerpot');
    await use(5, 3.033, 4.889, 'Cantor');
    assert(!(await p.evaluate(() => __game.continuation.indoor)));
    const saved = await audit();
    assert.equal(await p.evaluate(() => __game.story.wallet.cash), dawn.wallet.cash + 50);
    assert.deepEqual(await p.evaluate(() => JSON.parse(exportSave()).book.routes.annex), saved);
    return saved;
  }
}
const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 696 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await manualTime(p);
  const source = {
    ...dawn,
    edition: 4,
    book: { phase: 5, focus: 'windows', routes: { windows: { episode: 8, stage: 0, seed: 17 } } },
  };
  await p.addInitScript((seed) => {
    if (!localStorage.length) localStorage.setItem('haven-cat.lights.v2', JSON.stringify(seed));
  }, source);
  await p.goto(url);
  const ready = () => p.waitForFunction(() => !!window.__game, null, { timeout: 90000 });
  await ready();
  const saved = await play(p);
  await p.reload();
  await ready();
  assert.deepEqual(await p.evaluate(() => __game.story.book.routes.annex), saved);
  assert.deepEqual(errors, []);
  console.log(
    'Visited all 48 rooms below Cantor, brought up Fen and the archive, and reloaded after ' +
      actions +
      ' actions.',
  );
} finally {
  await browser.close();
}
