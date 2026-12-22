// Exercise the ordinary story's gates with no developer query or saved side routes.
import { launch } from './browser.mjs';
import { continueSave } from './windows-tests.mjs';
import assert from 'node:assert/strict';
const browser = await launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await continueSave(page);
  const observations = await page.evaluate(async () => {
    const { story, P, continuation, step } = __game;
    const { readBook } = await import('./after-state.js');
    const { episodes } = await import('./windows.js');
    const { arrive } = await import('./annex-floor.js');
    const check = (episode, x, z) => {
      story.book = readBook({ focus: 'windows', phase: 5, routes: { windows: { episode } } });
      continuation.sync();
      arrive({ P, clear() {} }, x, z, Math.PI, 0.02);
      step(16, 1 / 30, false);
      const near = __game.near;
      if (Object.keys(story.book.routes).length !== 1) throw Error('A story was automatically accepted');
      return near;
    };
    return [
      [30, 28.51, 14.18, 'Talk to the wet squirrel'],
      [35, 14.192, 4.098, 'Look in the star case'],
      [56, -3.88, 44.1, 'Look in the apple crate'],
      [62, 26.25, 21.35, 'Open the picnic basket'],
    ].map(([gate, x, z, label]) => ({
      gate,
      reachable: gate <= episodes.length,
      label,
      before: check(gate - 1, x, z),
      after: check(gate, x, z),
    }));
  });
  console.log(observations);
  for (const { gate, reachable, label, before, after } of observations) {
    assert.ok(reachable, 'Story gate ' + gate + ' exceeds the last chapter.');
    assert.notEqual(before, label);
    assert.equal(after, label);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
