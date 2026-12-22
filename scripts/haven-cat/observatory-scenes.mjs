// Open each actual rehearsal via the mobile scene picker. Follow a
// touch with a fixed-time draw so all paints happen in one clean page.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { scenes } from '../../static/haven-cat/dev-observatory.js';
import { dawn } from './windows-tests.mjs';
const browser = await launch();
const snapshots = !!process.env.OBS_SHOTS;
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await manualTime(p);
  p.setDefaultTimeout(6800);
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.stack);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 181));
  });
  const goto = async (page) => {
    await p.goto(page);
    await p.waitForFunction(() => !!window.__game, null, { timeout: 55000 });
  };
  const original = {
    ...dawn,
    edition: 4,
    book: { focus: 'observatory', phase: 5, routes: { windows: { episode: 41 }, observatory: scenes[8].data } },
  };
  const alternate = {
    ...original,
    book: { ...original.book, routes: { windows: { episode: 41 }, observatory: scenes[23].data } },
  };
  const lastReel = {
    ...original,
    book: {
      ...original.book,
      routes: {
        windows: { episode: 41 },
        observatory: { ...scenes[28].data, showPart: 2, arrival: 'caught', ticket: 'crew' },
      },
    },
  };
  const seeds = {
    'haven-cat.lights.v2': JSON.stringify(original),
    'haven-cat.encore.v2': JSON.stringify(alternate),
    'haven-cat.slot3.v2': JSON.stringify(lastReel),
    'haven-cat.active.v2': '0',
  };
  await p.addInitScript((before) => {
    if (!localStorage.length) Object.assign(localStorage, before);
  }, seeds);
  const dev = new URL(url);
  dev.search = '?dev';
  await goto(dev.href);
  const draw = async (n = 14, show = snapshots) =>
    p.evaluate(
      ({ n, show }) => {
        const g = __game;
        g.step(n, 1 / 30, show);
        const s = g.story.book?.routes.observatory;
        const b = document.querySelector('#prompt').getBoundingClientRect();
        return [
          s?.step,
          g.near,
          g.P.pos.toArray().map((n) => +n.toFixed(2)),
          g.cam.device?.kind ?? null,
          !!g.dialog.open,
          s?.inside,
          Array.from([b.x, b.y, b.width, b.height], (x) => Math.round(x)),
        ];
      },
      { n, show },
    );
  const shot = async (tag) => {
    if (snapshots) await p.screenshot({ path: 'mobile-' + tag + '.jpg', quality: 85 });
  };
  const expected = [
    'Talk to Oona',
    'Talk to Brindle',
    'lamp wheels',
    'Sit on',
    'floor mirror',
    'Talk to Oona',
    'Talk to Kestrel',
    'shutter wheel',
    'transit',
    'orrery',
    'Talk to Kestrel',
    'sound box',
    'flag',
    'Stop the stars',
    'Talk to Kestrel',
    'Talk to Oona',
    'Show Oona',
    'Talk to Oona',
    'three of them',
    'Talk to Kestrel',
    'star punch',
    'horn',
    'Wind for',
    'West horn',
    'Give Oona',
    'Talk to Brindle',
    'padded crate',
    'brass strips',
    'Open the house',
    'Talk to Oona',
    'light on the water',
  ];
  const touch = await p.context().newCDPSession(p);
  async function swipe(dx, dy) {
    const event = (type, t) =>
      touch.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: t === null ? [] : [{ x: 190 + dx * (t - 0.5), y: 396 + dy * (t - 0.5), id: 1 }],
      });
    await event('touchStart', 0);
    for (let j = 1; j <= 8; j++) await event('touchMove', j / 8);
    await event('touchEnd', null);
    await draw(7, false);
  }
  let absent = 0;
  for (const [i, scene] of scenes.entries()) {
    if (i) await p.keyboard.press('F2');
    if (!i) await p.locator('[data-group="observatory"]').tap();
    await p.locator('[data-scene="observatory/' + (i + 1) + '"]').tap();
    const status = await draw();
    console.log(i, scene.title, JSON.stringify(status));
    const [n, near, , , , inside, box] = status;
    if (!inside || n !== i || !near?.toLowerCase().includes(expected[i].toLowerCase())) {
      absent++;
      console.log('Missing ' + expected[i]);
      continue;
    }
    assert.ok(box[2] <= 393, 'wide prompt');
    if (i === 0 || i === 1 || i === 4 || i === 6 || i === 10 || i === 15 || i === 19 || i === 29 || i === 30)
      await shot(i + '-before');
    if (i === 27) {
      await p.locator('#prompt').tap();
      await draw(24);
      await shot('brass');
      await p.locator('#responses [data-reply="story"]').tap();
      assert.equal((await draw(40))[0], 28);
      assert.equal(await p.evaluate(() => __game.story.book.routes.observatory.credit), 'story');
      await shot('theatre');
      continue;
    }
    if (![0, 1, 2, 3, 4, 6, 7, 8, 9, 16, 17, 18, 20, 22, 24, 26, 28, 29, 30].includes(i)) continue;
    await p.locator('#prompt').tap();
    const used = await draw(26);
    console.log('used', i, JSON.stringify(used));
    await shot(i);
    if (used[3]) {
      const displayed = await p.evaluate(() => {
        const rect = (sel) => {
          const b = document.querySelector(sel).getBoundingClientRect();
          return [b.x, b.y, b.right, b.bottom];
        };
        return [rect('#seagate .caption'), rect('#prompt'), rect('#seagate footer button:last-child')];
      });
      const [main, prompt, back] = displayed;
      assert.ok(
        main[3] < prompt[1] && prompt[3] < back[1] && main[0] >= -0.5 && main[2] <= 390.5,
        JSON.stringify(displayed),
      );
      if (i === 2 || i === 8) {
        if (i === 2) await swipe(80, 63);
        else await swipe(135, -192);
        await p.locator('#prompt').tap();
        const after = await draw(7, false);
        assert.equal(after[0], i + 1, JSON.stringify(after));
        assert.equal(after[3], null);
        continue;
      }
      if (i === 16) {
        await swipe(24, -24);
        await p.locator('#prompt').tap();
        await draw(4, false);
        assert.match(await p.locator('#seagate .caption strong').innerText(), /light is in/);
        await p.locator('#seagate footer button:first-child').tap();
        await draw(4, false);
        assert.match(await p.locator('#seagate .caption strong').innerText(), /watches/);
      }
      await p.locator('#seagate footer button:last-child').tap();
      assert.equal((await draw(3, false))[3], null);
    }
  }
  assert.equal(absent, 0, 'Inactive scene landings');
  // Legibility, target separation and hit testing at both orientations.
  await p.keyboard.press('F2');
  await p.locator('[data-scene="observatory/17"]').tap();
  await draw(12, false);
  await p.locator('#prompt').tap();
  for (const [width, height] of [
    [320, 568],
    [601, 336],
    [915, 412],
    [512, 365],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    // A resize clears WebGL's drawing buffer. Let both asynchronous
    // viewport events run before drawing the next manual frame.
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    );
    const refreshed = await draw(17);
    assert.equal(refreshed[3], 'rail');
    const hits = await p.evaluate(() => {
      const elements = ['#seagate footer button:first-child', '#prompt', '#seagate footer button:last-child'];
      return elements.map((sel) => {
        const el = document.querySelector(sel),
          b = el.getBoundingClientRect();
        return [
          el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)),
          b.left,
          b.top,
          b.right,
          b.bottom,
          b.width,
          b.height,
        ];
      });
    });
    const overlaps = (a, b) =>
      Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.5 && Math.min(a[4], b[4]) - Math.max(a[2], b[2]) > 0.5;
    for (const item of hits) {
      assert.ok(
        item[0] &&
          item[1] >= 0 &&
          item[2] >= 0 &&
          item[3] <= width + 0.25 &&
          item[4] <= height + 0.25 &&
          item[5] >= 44 &&
          item[6] >= 44,
        JSON.stringify([width, height, hits]),
      );
    }
    assert.ok(!overlaps(hits[0], hits[1]) && !overlaps(hits[1], hits[2]), JSON.stringify([width, height, hits]));
    await shot('controls-' + width);
  }
  await p.locator('#seagate footer button:last-child').tap();
  await draw(3, false);
  assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), seeds);
  assert.deepEqual(errors, []);
  console.log('All ' + scenes.length + ' Sea Gate rehearsals, touch controls, storage protection passed');

  // Dev previews above use no normal save slot. Open the same hill in
  // two regular slots, then leave through the host's explicit Home action.
  const file = async (slot) => {
    await p.keyboard.press('KeyP');
    await p.locator('#filesPage [data-slot="' + slot + '"] button.sf-main').tap();
  };
  const check = async (slot, step, inside) => {
    const [i, near, pos, , , here] = await draw(9, false);
    const details = await p.evaluate(() => [
      __game.story.slot,
      __game.continuation.indoor,
      !!__game.story.book?.routes?.observatory?.perch,
    ]);
    assert.equal(i, step, JSON.stringify([slot, step, inside, near, pos, details]));
    assert.equal(here, inside);
    assert.deepEqual(details, [slot, inside, inside]);
    if (!inside) {
      assert.ok(pos[0] < 50);
      return;
    }
    assert.ok(near?.includes(expected[i]), JSON.stringify([i, near, pos]));
    assert.ok(
      Math.hypot(...pos.map((v, j) => v - scenes[i].data.perch[j])) < 0.185,
      JSON.stringify([pos, scenes[i].data.perch]),
    );
  };
  await goto(url);
  await check(0, 8, true);
  // Change slots while looking through a telescope.
  await p.locator('#prompt').tap();
  assert.equal((await draw(9, false))[3], 'scope');
  await file(1);
  await check(1, 23, true);
  await file(0);
  await check(0, 8, true);
  await goto(url);
  await check(0, 8, true);
  await p.keyboard.press('Escape');
  await p.locator('#helpTab').tap();
  await p.locator('#home').tap();
  await check(0, 8, false);
  await goto(url);
  await check(0, 8, false);
  await file(1);
  await check(1, 23, true);
  assert.deepEqual(errors, []);
  console.log('Two real saves, reloads and deliberate departures passed');
  // Close the page during the last conversation. The physical ticket
  // and the apprentice's last line must still be there after a reload.
  await file(2);
  const cue = async () => {
    const [i, near] = await draw(7, false);
    assert.equal(i, 28);
    assert.match(near, /next cue/);
    await p.locator('#prompt').tap();
    return draw(33);
  };
  assert.equal((await cue())[3], 'show');
  for (let i = 0; i < 3; i++) {
    await p.locator('#prompt').tap();
    await draw(12, false);
  }
  const stored = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('haven-cat.slot3.v2')).book.routes.observatory);
  const waiting = await stored();
  assert.equal(waiting.step, 28);
  assert.equal(waiting.showPart, 3);
  await goto(url);
  assert.equal((await cue())[4], true);
  await shot('ticket');
  const before = await p.evaluate(() => __game.story.wallet.cash);
  for (let i = 0; i < 17; i++) {
    const point = await p.evaluate(() => (__game.dialog.open ? __game.dialog.index : -1));
    if (point === -1) break;
    if (point === 5) await shot('cup');
    await p.locator('#dialog').tap();
    await draw(61);
  }
  const [step, , , , talking] = await draw(8, false);
  assert.equal(step, 29);
  assert.equal(talking, false);
  assert.equal((await stored()).step, 29);
  assert.equal(await p.evaluate(() => __game.story.wallet.cash), before + 3);
  assert.deepEqual(errors, []);
  console.log('Last cue survives a reload and pays once');
} finally {
  await browser.close();
}
