// Run an actual long approach, then approach the deck from both sides.
// The rail blocks the rat, but the space beneath the seat still fits.
import { launch, url, manualTime } from './browser.mjs';
import assert from 'node:assert/strict';

const browser = await launch();
try {
  const p = await browser.newPage();
  const issues = [];
  p.on('pageerror', (error) => issues.push(error.message));
  await manualTime(p);
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await p.evaluate(async () => {
    const { P, step, action } = window.__game;
    const { walkTo, route } = await import('./paths.js');
    const advance = (n = 1) => step(n, 1 / 30, false);
    const north = [-3.118, 10.753],
      south = [-3.38, 17.921];
    const middle = [-3.38, 15.11, 0.124],
      seat = [-3.38, 16.39, 0.124];
    const walk = ([x, z, y = 0]) => {
      if (!walkTo(x, z)) throw Error('No route');
      for (let i = 0; route.points.length && i < 1900; i++) advance();
      advance(5);
      if (route.points.length || Math.hypot(x - P.pos.x, z - P.pos.z) > 0.19 || Math.abs(P.pos.y - y) > 0.015) {
        throw Error(P.form + ' blocked heading to ' + [x, y, z] + ' at ' + P.pos.toArray());
      }
    };
    P.pos.set(9.53, 0, 44.63);
    P.vel.set(0, 0, 0);
    P.onGround = true;
    advance(22);
    action('KeyT');
    advance(32);
    if (P.form !== 'rat') throw Error('Expected rat');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', bubbles: true }));
    for (const target of [north, middle, seat, south, middle, north]) walk(target);
    action('KeyT');
    advance(32);
    if (P.form !== 'cat') throw Error('Expected cat');
    for (const target of [south, middle, north]) walk(target);
  });
  assert.deepEqual(issues, []);
  console.log('Gazebo paths clear for both forms, including the rat route beneath the bench.');
} finally {
  await browser.close();
}
