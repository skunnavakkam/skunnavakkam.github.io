// Interrupt real interactions, then change files with the keyboard and touch.
// The only storage used here belongs to a new disposable browser context.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import { scenes as observatory } from '../../static/haven-cat/dev-observatory.js';
import { scenes as quiet } from '../../static/haven-cat/dev-quiet.js';
import { scenes as shore } from '../../static/haven-cat/dev-shore.js';
import { scenes as annex } from '../../static/haven-cat/dev-annex.js';

const opening = {
  edition: 3,
  chapter: 1,
  flags: { met: true, notice: true, visit: true, cheese2: true, gavecheese2: true },
  seconds: 38,
  landing: [16.711, 0, 4.234, 0, -2.9, 0.1, 0.19],
};
const later = (focus, data, extra = {}) => ({
  ...dawn,
  edition: 4,
  book: { focus, phase: 5, routes: { windows: { episode: 41 }, [focus]: data, ...extra } },
});
const files = {
  'haven-cat.lights.v2': opening,
  'haven-cat.encore.v2': later('observatory', observatory[8].data, { quiet: quiet[12].data }),
  'haven-cat.slot3.v2': later('shore', shore[18].data),
  'haven-cat.slot4.v2': later('annex', annex[10].data),
};
const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: 1042, height: 690 }, hasTouch: true });
  await manualTime(p);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(11000);
  await p.addInitScript((files) => {
    if (!localStorage.length)
      for (const [key, value] of Object.entries(files)) localStorage.setItem(key, JSON.stringify(value));
  }, files);
  const step = (n = 4) =>
    p.evaluate((n) => {
      const g = __game;
      g.step(n, 1 / 30, false);
      return {
        near: g.near,
        slot: g.story.slot,
        seconds: Math.floor(g.story.seconds),
        form: g.P.form,
        pos: g.P.pos.toArray().map((v) => +v.toFixed(3)),
        device: !!g.cam.device,
        anchor: !!g.cam.anchored,
        indoor: g.continuation.indoor,
        wall: g.passage.mode,
        heading: g.story.book?.routes.observatory?.heading,
      };
    }, n);
  const place = async (pose) => {
    await p.evaluate(([x, y, z, yaw]) => {
      const { P, cam } = __game;
      P.pos.set(x, y, z);
      P.vel.set(0, 0, 0);
      P.vy = 0;
      P.onGround = true;
      P.yaw = yaw;
      cam.yaw = yaw - Math.PI;
    }, pose);
    return step();
  };
  const key = async (name, n) => {
    await p.keyboard.press(name);
    return step(n);
  };
  const load = async (again = true) => {
    if (again) await p.reload();
    else await p.goto(url);
    await p.waitForFunction(() => !!window.__game, null, { timeout: 65000 });
    return step();
  };
  const select = async (i) => {
    await p.keyboard.press('p');
    await p.locator('#filesPage [data-slot="' + i + '"] button.sf-main').tap();
    const state = await step();
    assert.equal(state.slot, i);
    return state;
  };
  const home = async () => {
    await p.keyboard.press('p');
    await p.locator('#helpTab').tap();
    await p.locator('#home').tap();
    const { indoor, anchor, device, wall } = await step();
    assert.deepEqual({ indoor, anchor, device, wall }, { indoor: false, anchor: false, device: false, wall: '' });
  };
  const follow = async (title) => {
    await p.keyboard.press('m');
    await p.locator('#branches button').filter({ hasText: title }).tap();
    return key('Escape');
  };

  // Stop on the first winning frame, before the camera leaves the bells.
  assert.match((await load(false)).near, /Ring for service/);
  await key('e');
  await p.evaluate(() => {
    const g = __game;
    for (let tick = 0; tick < 1200 && !g.flags.echo; tick++) {
      const { phase, queue, idx } = g.currentEvent().status;
      if (phase === 'echo') {
        const code = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'][queue[idx]];
        for (const event of ['keydown', 'keyup'])
          document.body.dispatchEvent(new KeyboardEvent(event, { code, bubbles: true, cancelable: true }));
      }
      g.step(1, 1 / 30, false);
    }
    if (!g.flags.echo || !g.currentEvent()) throw Error('Missed the winning frame');
  });
  await load();
  assert.deepEqual(await p.evaluate(() => __game.inv), { cheese: 1, delivered: 1 });

  // Switch in the short run out of the wall. The animal should resume
  // just outside the lounge, in its original form.
  await key('t', 26);
  assert.match((await place([0.736, 0, 4.13, -1.57])).near, /mouse/);
  const hidden = await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    return JSON.parse(localStorage.getItem('haven-cat.lights.v2')).landing;
  });
  assert.deepEqual(hidden.slice(0, 4), [0.736, 0, 4.13, 1]);
  assert.equal((await key('e', 61)).wall, 'inside');
  const exit = await key('e', 12);
  assert.equal(exit.wall, 'emerge');
  await p.keyboard.press('p');
  await p.keyboard.press('ArrowDown');
  assert.match((await key('Enter')).near, /transit/);
  const device = await key('e', 28);
  assert.ok(device.device);
  await p.keyboard.down('ArrowRight');
  const moved = await step(14);
  await p.keyboard.up('ArrowRight');
  assert.notEqual(moved.heading, device.heading);
  const lounge = await select(0);
  assert.equal(lounge.form, 'rat');
  assert.deepEqual(lounge.pos, [0.736, 0, 4.13]);
  assert.ok(!lounge.device && lounge.seconds >= exit.seconds);
  assert.equal((await select(1)).heading, moved.heading);

  // Journal navigation out of a wall can restore a completely different
  // world. Never leave two movement controllers attached to the player.
  await follow('The Bell War');
  await place([-0.79, 0, 6.34, 1.53]);
  assert.equal((await key('e', 61)).wall, 'inside');
  const hill = await follow('The Last Showing');
  assert.ok(!hill.wall && hill.indoor);
  assert.match(hill.near, /transit/);
  assert.equal(await p.evaluate(() => __game.story.burrow), null);

  // An older House Below file starts on campus until the lift is used.
  assert.ok(!(await select(3)).indoor);
  assert.match((await place([-19.799, 0, 29.455, 1.58])).near, /dumbwaiter/);
  assert.ok((await key('e', 42)).indoor);
  await place(annex[10].pose);
  const drum = await key('t', 30);
  assert.match(drum.near, /Brake the drum/);
  await select(2);
  assert.match((await place(shore[18].pose)).near, /Board Sunday/);
  const helm = await key('e', 42);
  assert.ok(helm.device && helm.anchor);
  for (const current of [await select(3), await load()]) {
    assert.ok(current.indoor && !current.device && !current.anchor);
    assert.equal(current.form, 'rat');
    assert.equal(current.near, drum.near);
    assert.deepEqual(current.pos, drum.pos);
  }
  await home();
  const boat = await select(2);
  assert.ok(boat.device && boat.anchor);
  await home();
  assert.ok(!(await select(3)).indoor);
  assert.ok(!(await select(2)).indoor);

  // A blocked write must show up while the player can still export.
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('No space', 'QuotaExceededError');
    };
  });
  await step(61);
  await p.keyboard.press('p');
  assert.match(await p.locator('#saved').textContent(), /Temporary/);
  assert.match(await p.locator('#filesPage .sf-status').textContent(), /Export/);
  assert.deepEqual(errors, []);
  console.log(
    'Switched and reloaded across a win, wall exit, transit, gallery and helm. Home and quota checks passed.',
  );
} finally {
  await browser.close();
}
