// Start invitations in the running campaign, switch during an unfinished
// scene and verify the saved state in a fresh document via the journal.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';

const browser = await launch(),
  errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1168, height: 707 } });
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await continueSave(p);
  const station = async (x, z, y = 0, angle = Math.PI) => {
    return p.evaluate(
      ({ x, y, z, angle }) => {
        const g = __game,
          { P } = g;
        P.pos.set(x, y, z);
        P.stanceHeight = null;
        P.yaw = angle;
        P.vel.set(0, 0, 0);
        P.onGround = true;
        P.vy = 0;
        Object.assign(g.cam, { yaw: angle - Math.PI, pitch: 0.409, dist: 1.29, d: 1.29 });
        g.step(50, 1 / 30, true);
        return g.near;
      },
      { x, y, z, angle },
    );
  };
  const wait = () => p.evaluate(() => __game.step(18, 1 / 30, true));
  const talk = async (key) => {
    await p.keyboard.press(key);
    await p.evaluate(() => {
      const g = __game;
      let i = 0;
      while (g.dialog.open && !g.dialog.options && ++i < 100) {
        g.action('KeyE');
        g.step(1, 1 / 30, false);
      }
      if (i >= 100) throw Error('Conversation loop');
      g.step(5, 1 / 30, true);
    });
  };
  const session = () =>
    p.evaluate(async () => {
      const { journal, story } = await import('./story.js');
      return {
        focus: story.book?.focus,
        all: story.book?.routes || {},
        links: journal.routes.map((x) => x.id),
        title: journal.page?.title,
      };
    });
  const snap = async (name) => {
    if (process.env.SNAPSHOTS)
      await p.screenshot({ path: process.env.SNAPSHOTS + '/' + name + '.jpg', quality: 91 });
  };
  const remove = async () => {
    await p.reload();
    await p.waitForFunction(() => !!window.__game, null, { timeout: 45000 });
    await wait();
  };
  const branch = async (name, back) => {
    await p.keyboard.press('m');
    await wait();
    const button = p.locator('#branches button').filter({ hasText: name });
    if (!(await button.isVisible()) && (await p.locator('#expandLog').isVisible()))
      await p.locator('#expandLog').click();
    assert.ok(await button.isVisible(), name + ' missing from journal');
    await button.click();
    await snap(back);
    await p.keyboard.press('m');
    await wait();
  };
  const captain = () => station(-14.33, -18.133);
  const envelope = () => station(-12.72, 15.82, 0.04, -Math.PI / 2);
  await p.evaluate(exercise, { until: 1 });
  assert.notEqual(await envelope(), 'Read the red envelope');
  await p.evaluate(exercise, { until: 2 });
  assert.equal(await envelope(), 'Read the red envelope');
  await snap('post');
  await talk('e');
  await talk('2');
  assert.deepEqual((await session()).links, ['windows']);
  await p.evaluate(exercise, { until: 3 });
  assert.notEqual(await captain(), 'Meet the street captain');
  await p.evaluate(exercise, { until: 4 });
  const current = await session();
  assert.deepEqual(current.links, ['windows']);
  assert.equal(await captain(), 'Meet the street captain');
  await snap('invitation');
  await talk('e');
  await talk('2');
  assert.deepEqual(await session(), current);
  await talk('e');
  await talk('1');
  const first = await session();
  assert.equal(first.focus, 'quiet');
  assert.deepEqual(first.links, ['windows', 'quiet']);
  assert.ok(first.all.quiet.seed);
  assert.equal(first.all.quiet.beat, 1);
  await station(24.423, 14.571);
  await remove();
  assert.deepEqual(await session(), first);
  await station(-18.427, -11.706);
  await snap('cress');
  await talk('e');
  await talk('1');
  await branch('The Window Society', 'switchback');
  const paused = await session();
  assert.equal(paused.focus, 'windows');
  assert.deepEqual(paused.all.windows, current.all.windows);
  assert.notDeepEqual(paused.all.quiet, first.all.quiet);
  await p.evaluate(exercise, { until: 5 });
  await remove();
  await branch('The Bell War', 'return');
  const again = await session();
  assert.deepEqual(again.all.quiet, paused.all.quiet);
  assert.equal(again.all.windows.episode, 5);
  await remove();
  assert.deepEqual(await session(), again);
  assert.equal(await envelope(), 'Read the red envelope');
  await talk('e');
  await talk('1');
  const startMail = await session();
  assert.equal(startMail.focus, 'letters');
  assert.ok(startMail.all.letters.begun);
  assert.equal(await station(-13.33, 11.45, 0.04, Math.PI), 'Try the dating press');
  await snap('press');
  await talk('e');
  const stamp = await session();
  assert.equal(stamp.all.letters.book.press.heard, 1);
  assert.deepEqual(stamp.all.quiet, again.all.quiet);
  await branch('The Window Society', 'other');
  await remove();
  await branch('Dead Letters', 'resumeMail');
  assert.deepEqual(await session(), stamp);
  await branch('The Bell War', 'resumeQuiet');
  await remove();
  assert.deepEqual((await session()).all, stamp.all);
  assert.deepEqual(errors, []);
  console.log(
    'Story gating, invitation, decline, accept, offscreen update, reload and switching with progress in all three stories passed.',
  );
} finally {
  await browser.close();
}
