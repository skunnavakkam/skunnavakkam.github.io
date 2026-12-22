// Follow the route with alternate experiments and several deliberately
// unsuccessful attempts. No choice should instantly give the answer away.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
import { readThread } from '../../static/haven-cat/windows-state.js';

for (const [episode, stage, work, expect] of [
  [1, 2, { done1: true }, 2],
  [1, 2, { done0: true }, 3],
  [2, 1, { done0: true }, 2],
  [2, 1, { done1: true }, 2],
  [2, 2, { topGrip: 47 }, 2],
  [2, 5, { done0: false }, 5],
]) {
  const data = readThread({ episode, stage, work, notes: ['0.2.0'] });
  assert.equal(data.stage, expect);
  assert.deepEqual(data.work, expect === stage ? work : {});
  assert.deepEqual(data.notes, ['0.2.0']);
}
const browser = await launch();
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1300, height: 810 } });
  p.on('pageerror', (e) => errors.push(e.message));
  await continueSave(p);
  const tick = (n = 4) => p.evaluate((n) => __game.step(n, 1 / 30, false), n);
  const key = async (k = 'e', n) => {
    await p.keyboard.press(k);
    await tick(n);
  };
  const state = () =>
    p.evaluate(() => {
      const g = __game,
        r = g.continuation.active.run;
      return {
        e: r.e,
        s: r.s,
        w: r.w,
        d: r.d,
        notes: r.data.notes,
        form: g.P.form,
        label: g.near,
        goal: g.goal?.title,
        dialog: g.dialog.open,
        flight: !!g.cam.device?.positions,
        places: r.sites.map((s) => s.at),
      };
    });
  const next = async (until, stage = 0) => p.evaluate(exercise, { until, stage });
  const finish = async () => {
    for (let i = 0; i < 24 && (await state()).dialog; i++) await key();
    assert.equal((await state()).dialog, false);
  };
  const stand = async (x, z) =>
    p.evaluate(
      ([x, z]) => {
        const { P, step } = __game;
        P.pos.set(x, 0.042, z);
        P.vel.set(0, 0, 0);
        P.onGround = true;
        P.speed = P.vy = 0;
        P.loadJump = P.pounce = null;
        step(29, 1 / 30, false);
        return __game.near;
      },
      [x, z],
    );
  await next(1, 2);
  assert.equal(await stand(-5.82, 33.66), 'Look through the weave');
  if ((await state()).form === 'rat') await key('t', 45);
  assert.equal((await state()).form, 'cat');
  await key('f');
  assert.ok((await state()).dialog);
  await finish();
  assert.equal((await state()).s, 2);
  await key();
  await finish();
  assert.equal((await state()).s, 3);
  assert.equal((await state()).d.heardKeys, undefined);
  assert.equal((await state()).label, 'Listen');
  await key('t', 48);
  assert.equal((await state()).form, 'rat');
  await key('f', 12);
  await finish();
  assert.equal((await state()).s, 3);
  await key('t', 48);
  await key('f', 12);
  await finish();
  assert.equal((await state()).s, 4);
  await next(2, 2);
  const before = await state();
  assert.ok(before.notes.includes('2.1.0'));
  assert.ok(!before.notes.includes('2.1.1'));
  assert.deepEqual(before.places, ['cantor', 'cabinet', 'brass']);
  for (let i = 0; i < 2; i++) {
    assert.equal(await stand(-21.857, 23.7), 'Examine the brass frame');
    await key();
    await finish();
    assert.equal((await state()).s, 2);
    assert.equal((await state()).notes.length, before.notes.length + 1);
  }
  await next(3, 6);
  const fly = async () => {
    assert.equal(await stand(-3.566, 42.74), 'Let Pearl fly');
    await key();
    assert.ok((await state()).flight);
  };
  const land = async () => {
    await tick(119);
    assert.equal((await state()).flight, false);
    assert.equal((await state()).dialog, true);
    await finish();
  };
  await fly();
  await key('Escape');
  assert.equal((await state()).s, 6);
  assert.equal((await state()).w.flights, undefined);
  await fly();
  await land();
  assert.equal((await state()).s, 6);
  assert.equal((await state()).w.tries, 1);
  assert.equal(await stand(-2.66, 42.832), 'Lower the brass lamp');
  await key();
  await key();
  await fly();
  await land();
  assert.equal((await state()).s, 6);
  const partial = (await state()).w;
  await p.reload();
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await tick(30);
  assert.deepEqual((await state()).w, partial);
  assert.equal(await stand(-2.66, 42.832), 'Raise the brass lamp');
  await key();
  assert.equal(await stand(-4.47, 42.837), 'Raise the green lamp');
  await key();
  // The two comparisons can be made on different flights.
  await fly();
  await land();
  assert.equal((await state()).s, 7);
  await next(4, 1);
  const ring = async () => {
    assert.equal(await stand(2.31, -1.049), 'Ring the book bell');
    await key();
  };
  for (let i = 1; i < 5; i++) {
    await ring();
    assert.equal((await state()).w.prefix, '2'.repeat(i));
  }
  await ring();
  const repeated = await state();
  assert.equal(repeated.s, 1);
  assert.equal(repeated.w.prefix, '');
  assert.equal(repeated.w.lastPhrase, '22222');
  assert.equal(repeated.goal, undefined);
  await next(5);
  assert.deepEqual(errors, []);
  console.log(
    'Old checkpoints, the blind, both prints, Pearl across multiple flights and full bell phrases passed.',
  );
} finally {
  await browser.close();
}
