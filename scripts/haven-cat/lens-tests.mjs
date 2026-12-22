import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';

const browser = await launch(),
  errors = [];
try {
  const context = await browser.newContext({
    viewport: { width: 393, height: 762 },
    isMobile: true,
    hasTouch: true,
  });
  const p = await context.newPage();
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  const tick = async (n = 4) => p.evaluate((n) => __game.step(n, 1 / 30, true), n);
  await p.evaluate(() => {
    const { continuation, P, step } = __game;
    const r = continuation.active.run;
    Object.assign(r.data, { episode: 31, stage: 2, work: {} });
    continuation.sync();
    r.ctx.sun(3);
    P.pos.set(-16.578, 8.562, 12.87);
    P.vel.set(0, 0, 0);
    P.vy = 0;
    P.onGround = true;
    P.stanceHeight = null;
    step(223, 1 / 30, false);
    r.save();
  });
  await tick(14);
  const tap = async (selector) => {
    await p.locator(selector).tap({ timeout: 5000 });
    await tick(19);
  };
  const cdp = await context.newCDPSession(p);
  const drag = async (x, y) => {
    const dispatch = (type, opts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: opts });
    const point = (i) => [{ id: 1, x: 200 + i * x, y: 361 + i * y }];
    await dispatch('touchStart', point(0));
    await dispatch('touchMove', point(0.33));
    await dispatch('touchMove', point(1));
    await dispatch('touchEnd', []);
    await tick();
  };
  const inspect = () =>
    p.evaluate(() => [
      __game.near,
      __game.cam.device?.az || null,
      __game.cam.device?.alt || null,
      __game.continuation.active.run.w.chart0 ?? 0,
      __game.P.pos.toArray(),
    ]);
  await tap('#prompt');
  assert.equal((await inspect())[1], 82);
  const pos = (await inspect())[4];
  await drag(-69, 11);
  const after = await inspect();
  assert.equal(after[0], 'Mark Cinder', JSON.stringify(after));
  assert.deepEqual(after[4], pos);
  await tap('#prompt');
  assert.equal((await inspect())[3], 1);
  await tap('#scope .brassStrip button');
  assert.equal((await inspect())[1], null);
  await p.reload();
  await p.waitForFunction(() => !!window.__game);
  await tick(16);
  assert.equal((await inspect())[3], 1);
  await tap('#prompt');
  await drag(-69, 11);
  assert.equal((await inspect())[0], 'Read Cinder');
  await p.keyboard.press('p');
  await tick();
  assert.equal((await inspect())[1], null);
  assert.ok(await p.locator('#journal[open]').isVisible());

  await p.keyboard.press('Escape');
  await tick();
  await p.evaluate(() => {
    const { P, continuation, step } = __game,
      r = continuation.active.run;
    Object.assign(r.data, {
      episode: 35,
      stage: 2,
      work: { slideX: 120, slideY: 61, flipGlass: true, turnGlass: true },
    });
    r.d.trapOpen = true;
    continuation.sync();
    P.pos.set(7.39, 6.246, 6.21);
    P.vel.set(0, 0, 0);
    P.vy = 0;
    P.onGround = true;
    P.stanceHeight = null;
    step(62, 1 / 30, false);
    r.save();
  });
  await tick(10);
  const lens = () =>
    p.evaluate(() => {
      const { P, cam, continuation } = __game;
      const o = continuation.active.run.step.problem.plates;
      return { slot: o?.place, open: !!cam.device, pos: P.pos.toArray() };
    });
  await tap('#prompt');
  const mounted = await lens();
  assert.ok(mounted.open);
  await tap('#plateControls [data-key="KeyV"]');
  await tap('#plateControls [data-key="Space"]');
  await drag(-18, -12);
  const moved = await lens();
  assert.deepEqual(moved.pos, mounted.pos);
  assert.equal(moved.slot.turn, false);
  assert.equal(moved.slot.flip, false);
  assert.ok(moved.slot.x < 77 && moved.slot.x > 32 && moved.slot.y < 40);
  await tap('#plateControls [data-key="KeyF"]');
  assert.equal((await lens()).open, false);
  await p.reload();
  await p.waitForFunction(() => !!window.__game);
  await tick(14);
  const saved = await lens();
  assert.equal(saved.slot.x, Math.round(moved.slot.x));
  assert.equal(saved.slot.y, Math.round(moved.slot.y));
  await tap('#prompt');
  await p.setViewportSize({ width: 760, height: 392 });
  await p.waitForFunction(async () => (await import('./engine.js')).camera.aspect > 1.8);
  await tick(26);
  await tick(4);
  const visible = await p.evaluate(() => {
    const a = document.getElementById('view');
    const b = document.createElement('canvas');
    const g = b.getContext('2d');
    __game.step(1, 1 / 30, true);
    g.drawImage(a, 0, 0, 300, 150);
    let lit = 0;
    const data = g.getImageData(79, 63, 134, 22).data;
    for (let i = 0; i < data.length; i += 4) if (data[i] > 208 && data[i + 1] > 160) lit++;
    return lit;
  });
  assert.ok(visible > 900, 'Stale frame after rotating phone, lit pixels ' + visible);
  const k = (1.05 * 1000) / 392;
  await drag(-saved.slot.x / k, -saved.slot.y / k);
  const aligned = await lens();
  assert.ok(Math.abs(aligned.slot.x) < 9 && Math.abs(aligned.slot.y) < 9, JSON.stringify(aligned));
  await tap('#prompt');
  for (let i = 0; i < 8 && (await p.locator('#dialog').isVisible()); i++) await tap('#dialog');
  assert.equal((await lens()).open, false);
  assert.equal(await p.evaluate(() => __game.continuation.active.run.s), 3);
  assert.deepEqual(errors, []);
  console.log(
    'Touch sighting, record, put down, reload, menu, projection, glass, alignment and orientation passed.',
  );
} finally {
  await browser.close();
}
