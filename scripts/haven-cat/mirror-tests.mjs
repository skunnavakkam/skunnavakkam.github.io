// The photograph lives on the rug. These tests use real controls, isolated
// save files and the same camera projection that positions it on screen.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
import { inspect, negative, reflect, readGlass, storeGlass, end } from '../../static/haven-cat/cantor-print.js';

const sets = new Set();
for (let i = 1; i <= 1200; i++) {
  const frame = negative(i * 145679);
  const { top, bottom, points } = frame;
  const fresh = readGlass({ seen: 3, turn: 5 });
  assert.equal(inspect(frame, fresh), 'short');
  const glass = { ...fresh, top, bottom, marks: points.map((p, n) => (n === 0 ? p.left : p.right)) };
  assert.equal(inspect(frame, glass), 'matched');
  for (const { left, right } of points) {
    const [a, b] = reflect(...left, glass);
    assert.ok(Math.hypot(a - right[0], b - right[1]) < 1e-6);
    assert.ok(Math.abs(b) < end);
  }
  assert.equal(inspect(frame, { ...glass, top: top + 30 }), 'tilted');
  assert.equal(
    inspect(frame, { ...glass, marks: [points[0].left, points[0].right, points[1].left] }),
    'uncertain',
  );
  const work = {};
  storeGlass(work, glass);
  assert.equal(inspect(frame, readGlass(work)), 'matched');
  sets.add(
    frame.patches
      .map(({ x }) => x)
      .sort()
      .join(','),
  );
}
assert.equal(sets.size, 6);
const errors = [];
const browser = await launch();
async function run(touch) {
  const context = await browser.newContext(
    touch
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
      : { viewport: { width: 1340, height: 786 } },
  );
  const p = await context.newPage();
  p.on('pageerror', (err) => errors.push(err.message));
  const tick = async (n = 3) => p.evaluate((n) => __game.step(n, 1 / 30), n);
  const key = async (k, n = 5) => {
    await p.keyboard.press(k);
    await tick(n);
  };
  const hit = async (selector, n = 6) => {
    const button = p.locator(selector);
    if (touch) await button.tap();
    else await button.click();
    await tick(n);
  };
  const stand = async () =>
    p.evaluate(() => {
      const g = __game,
        r = g.continuation.active.run;
      const { x, z } = r.sites[0].point;
      g.P.pos.set(x + 0.22, 0.034, z + 0.72);
      g.P.vel.set(0, 0, 0);
      g.P.onGround = true;
      g.P.yaw = Math.PI;
      g.cam.yaw = 0;
      g.cam.pitch = 0.325;
      g.step(25, 1 / 30);
      return g.near;
    });
  const get = () =>
    p.evaluate(() => {
      const g = __game,
        r = g.continuation.active.run,
        cam = g.cam.device?.frame;
      const scale = cam && (innerHeight * 0.00036) / (2 * 0.67 * Math.tan((cam.fov * Math.PI) / 360));
      return {
        w: r.w,
        seed: r.data.seed,
        stage: r.s,
        beside: g.near,
        tool: !!g.cam.device?.pencil,
        dialog: g.dialog.open,
        goal: g.goal?.id,
        msg: document.getElementById('printMessage').textContent,
        mode: document.getElementById('cantorControls').dataset.input,
        pos: g.P.pos.toArray(),
        marks: document.getElementById('markCount').textContent,
        left: innerWidth / 2,
        scale,
        mid: cam && innerHeight / 2 + ((r.sites[0].point.z - cam.focus.z) * scale) / 0.00036,
      };
    });
  const screen = async ([x, y]) => {
    const { left, mid, scale } = await get();
    return [left + x * scale, mid + y * scale];
  };
  const cdp = await context.newCDPSession(p);
  const drag = async (a, b) => {
    const [x, y] = await screen(a);
    const [u, v] = await screen(b);
    if (touch) {
      const send = (type, t) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: t === undefined ? [] : [{ id: 2, x: x + t * (u - x), y: y + t * (v - y) }],
        });
      await send('touchStart', 0);
      await send('touchMove', 0.42);
      await send('touchMove', 1);
      await send('touchEnd');
    } else {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(u, v, { steps: 5 });
      await p.mouse.up();
    }
    await tick();
  };
  const mark = async (a) => {
    const [x, y] = await screen(a);
    if (touch) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await tick();
  };
  await continueSave(p);
  await p.evaluate(exercise, { until: 2, stage: 2, variant: touch ? 1 : 0 });
  await p.evaluate((touch) => {
    const g = __game,
      r = g.continuation.active.run;
    // A save part way through the previous iteration of the mirror.
    Object.assign(r.data, { work: { seen: 3, turn: 5 }, seed: touch ? 330013 : 414077 });
    g.continuation.sync();
    r.save();
  }, touch);
  assert.equal(await stand(), 'Try the pocket mirror');
  assert.equal((await get()).goal, undefined);
  assert.equal(await p.locator('#objective').isVisible(), false);
  assert.equal(await p.locator('#walkKey').isVisible(), false);
  if (!touch) {
    await key('m');
    assert.equal(await p.locator('#list').isVisible(), false);
    assert.ok(await p.locator('#caseQuestion').isVisible());
    await hit('#leadToggle');
    await hit('#list .logItem');
    assert.ok((await get()).goal);
    await key('Escape');
    assert.equal(await p.locator('#objective').isVisible(), true);
    await key('m');
    await hit('#leadToggle');
    await key('Escape');
    assert.equal((await get()).goal, undefined);
  }
  const open = async () => {
    if (touch) await hit('#prompt', 30);
    else await key('e', 30);
    const info = await get();
    assert.ok(info.tool, JSON.stringify(info));
    assert.equal(info.dialog, false);
    return info;
  };
  const info = await open();
  const frame = negative(info.seed);
  const start = readGlass(info.w);
  assert.equal(info.marks, '0/3');
  assert.ok(await p.locator('#checkPrint').isDisabled());
  if (touch) {
    assert.equal(info.mode, 'touch');
    assert.equal(await p.locator('#printLenses').isVisible(), true);
    const zoom = () =>
      p.evaluate(() => document.querySelector('#printLenses canvas').toDataURL('image/jpeg', 0.2).slice(-1000));
    const before = await zoom();
    await drag([-460, -147], [-250, 162]);
    assert.notEqual(await zoom(), before);
    assert.equal((await get()).marks, '0/3');
  }
  const errorsOnPaper = [
    [-229, -171],
    [-620, 286],
    [312, 151],
  ];
  for (const pos of errorsOnPaper) await mark(pos);
  assert.equal((await get()).marks, '3/3');
  await hit('#checkPrint');
  assert.equal((await get()).stage, 2);
  assert.ok((await get()).tool);
  await drag([start.top, -406], [frame.top, -406]);
  await drag([start.bottom, 411], [frame.bottom, 411]);
  const aligned = await get();
  assert.ok(Math.abs(aligned.w.topGrip - frame.top) < 9, JSON.stringify(aligned));
  assert.ok(Math.abs(aligned.w.footGrip - frame.bottom) < 9, JSON.stringify(aligned));
  await hit('#checkPrint');
  assert.ok((await get()).tool);
  assert.equal((await get()).stage, 2);
  for (const pos of errorsOnPaper) await mark(pos);
  assert.equal((await get()).marks, '0/3');
  await hit('#cantorControls [data-key="Space"]');
  await mark(frame.points[0].left);
  const saved = await get();
  assert.equal(saved.w.lifted, true);
  assert.equal(saved.marks, '1/3');
  await hit('#cantorControls [data-key="Escape"]');
  assert.equal((await get()).tool, false);
  await p.reload();
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  assert.equal(await stand(), 'Try the pocket mirror');
  const back = await open();
  assert.deepEqual(back.w, saved.w);
  assert.equal(back.seed, saved.seed);
  assert.equal(back.marks, '1/3');
  if (touch) {
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForFunction(() => innerWidth === 844);
    await tick(35);
    assert.equal(await p.locator('#printLenses').isVisible(), false);
  }
  await mark(frame.points[1].right);
  await mark(frame.points[2].right);
  const complete = await get();
  assert.equal(complete.marks, '3/3', JSON.stringify(complete));
  assert.deepEqual(complete.pos, back.pos);
  await hit('#checkPrint');
  const outcome = await get();
  assert.ok(outcome.dialog, JSON.stringify(outcome));
  assert.equal(outcome.tool, false);
  // Even after a rotation the bottom caption must clear the speaker's name.
  const visiblePrint = () =>
    p.waitForFunction(
      () => {
        const story = __game.continuation.active,
          shot = story.frame;
        if (!shot?.detail) return false;
        const scale = innerHeight / (2 * 0.67 * Math.tan((shot.fov * Math.PI) / 360));
        const z = story.run.sites[0].point.z;
        const bottom = innerHeight / 2 + (z - shot.focus.z + 0.00036 * 494) * scale;
        return bottom < document.getElementById('who').getBoundingClientRect().top - 12;
      },
      null,
      { timeout: 5000 },
    );
  await visiblePrint();
  if (touch) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForFunction(() => innerWidth === 390);
    await tick();
    await visiblePrint();
  }
  for (let i = 0; i < 8 && (await get()).dialog; i++) await key('e');
  assert.equal((await get()).stage, 3);
  assert.deepEqual((await get()).w, {});
  assert.equal((await get()).goal, undefined);
  assert.equal(await p.locator('#cantorControls').isVisible(), false);
  await p.evaluate(exercise, { until: 3, variant: 1 });
  assert.equal(await p.evaluate(() => __game.continuation.active.run.d.ashRecord), touch ? 'both' : 'names');
  await context.close();
}
async function devKeys() {
  const p = await browser.newPage({ viewport: { width: 1024, height: 748 } });
  p.on('pageerror', (err) => errors.push(err.message));
  await manualTime(p);
  await p.goto(url + '?dev#play/windows-3-2');
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  const tick = (n) => p.evaluate((n) => __game.step(n, 1 / 60), n);
  const key = async (k) => {
    await p.keyboard.press(k);
    await tick(18);
  };
  const get = () =>
    p.evaluate(() => {
      const g = __game,
        r = g.continuation.active.run;
      return {
        pos: g.P.pos.toArray(),
        tool: !!g.cam.device?.pencil,
        mode: document.getElementById('cantorControls').dataset.input,
        w: r.w,
        seed: r.data.seed,
      };
    });
  await tick(42);
  await key('e');
  const arrival = await get();
  assert.ok(arrival.tool);
  await p.evaluate(() => {
    window.pad = {
      connected: true,
      axes: [0.85, 0, 0.8, 0.41],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pad], configurable: true });
  });
  await tick(12);
  assert.equal((await get()).mode, 'pad');
  await p.evaluate(() => {
    pad.axes = [0, 0, 0, 0];
    pad.buttons[1].pressed = true;
  });
  await tick(3);
  await p.evaluate(() => {
    pad.buttons[1].pressed = false;
  });
  await tick(3);
  const pressed = await get();
  assert.equal(readGlass(pressed.w).marks.length, 1);
  assert.notEqual(readGlass(pressed.w).top, readGlass(arrival.w).top);
  assert.deepEqual(pressed.pos, arrival.pos);
  await p.keyboard.down('ArrowLeft');
  await tick(10);
  await p.keyboard.up('ArrowLeft');
  await key('e');
  assert.equal((await get()).mode, 'keyboard');
  assert.equal(readGlass((await get()).w).marks.length, 2);
  await key('p');
  assert.equal((await get()).tool, false);
  assert.ok(await p.locator('#journal[open]').isVisible());
  await key('Escape');
  await key('e');
  assert.equal((await get()).tool, true);
  await key('F2');
  assert.equal((await get()).tool, false);
  assert.ok(await p.locator('#devPanel[open]').isVisible());
  assert.equal(await p.evaluate(() => localStorage.getItem('haven-cat.lights.v2')), null);
  await p.close();
}
try {
  await run(false);
  await run(true);
  await devKeys();
  assert.deepEqual(errors, []);
  console.log(
    'Cantor passed six print combinations, map pins, touch, rotation, mouse, saves, controller, keyboard and the dev shortcut.',
  );
} finally {
  await browser.close();
}
