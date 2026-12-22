// Play both sides of the correspondence through the running sequel.
import { continueSave, exercise } from './windows-tests.mjs';
import { path, alternate, parse } from './letters-journeys.mjs';
import { launch } from './browser.mjs';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

async function fixture() {
  const { P, cam, step, dialog, action } = __game;
  const eng = await import('./engine.js');
  const { advance } = await import('./hud.js');
  const { plan } = await import('./paths.js');
  const { covers, touches } = await import('./shapes.js');
  const { readThread } = await import('./letters.js');
  const { rounds, mailbag } = await import('./letters-state.js');
  const { places } = await import('./letters-places.js');
  const { openPost } = await import('./letters-office.js');
  const { story, journal } = await import('./story.js');
  const cash = story.wallet.cash;
  const ctx = {
    group: eng.scene.getObjectByName('Dead Letters').children[0],
    get active() {
      return story.book.focus === 'letters';
    },
    get state() {
      return story.book.routes.letters ?? readThread();
    },
    set state(v) {
      story.book.routes.letters = v;
    },
    follow() {
      journal.follow('letters');
    },
    leave() {
      journal.follow('windows');
    },
  };
  const hold = (n = 3) => step(n, 1 / 45, false);
  const place = (x, y, z, yaw = 0) => {
    Object.assign(P, {
      yaw,
      stanceHeight: null,
      busy: 0,
      resting: false,
      onGround: true,
      vy: 0,
      jumpQueue: 0,
      crouch: 0,
      coyote: 0,
      loadJump: null,
      pounce: null,
    });
    P.pos.set(x, y, z);
    P.vel.set(0, 0, 0);
    cam.tgt.copy(P.pos);
    hold(12);
    return P.pos.toArray();
  };
  function press(key) {
    for (const event of ['keydown', 'keyup'])
      document.body.dispatchEvent(new KeyboardEvent(event, { code: key, cancelable: true, bubbles: true }));
    hold(2);
  }
  function next() {
    for (let i = 0; i < 128 && dialog.open && !dialog.options; i++) advance();
    hold();
    return dialog.options?.map((o) => o[1]) || null;
  }
  function setCase(index, patch = {}) {
    const state = readThread();
    state.begun = true;
    for (const [i, id] of rounds.flatMap((r) => r.slice(1)).entries()) {
      if (i < index) state.book[id].end = 1;
      if (patch[id]) Object.assign(state.book[id], patch[id]);
    }
    ctx.state = readThread(state);
    ctx.follow();
    hold(2);
  }
  function shot(name, camPos) {
    const [x, y, z, yaw] = places[name];
    window.__shot = camPos || [x + Math.sin(yaw) * 1.32, y + 0.738, z + Math.cos(yaw) * 1.32, x, y + 0.205, z];
    place(x + 1.86, 0.04, z + 1.651);
    step(1, 0.016, true);
    const data = eng.canvas.toDataURL('image/jpeg', 0.94);
    delete window.__shot;
    return data;
  }
  function probe() {
    const out = {};
    for (const [k, [x, y, z]] of Object.entries(places)) {
      const hits = eng.colliders
        .filter((c) => covers(c, x, z) && c.top > y - 0.095)
        .map((c) => [c.x1, c.z1, c.x2, c.z2, c.bot, c.top].map((n) => +n.toFixed(3)));
      const route = plan(x, z).at(-1);
      out[k] = { floor: y, hits, dist: route ? +Math.hypot(route[0] - x, route[1] - z).toFixed(3) : null };
    }
    return out;
  }
  function finite() {
    ctx.group.traverse((o) => {
      if (
        [...o.position.toArray(), ...o.rotation.toArray().slice(0, 3), ...o.scale.toArray()].some(
          (n) => !Number.isFinite(n),
        )
      )
        throw Error('Invalid postal transform at ' + o.parent?.name + ' ' + o.name);
    });
  }
  function journey(cases) {
    let turn = 0;
    function check(ok, msg) {
      if (!ok) throw Error(msg + ' at ' + P.pos.toArray() + ' in ' + P.form);
    }
    function approach(where, form) {
      if (form && P.form !== form) {
        press('KeyT');
        hold(43);
        // A rat can stand in a narrow gap or under a chair that a cat
        // cannot. Move to the open lawn before trying the reverse change.
        if (P.form !== form) {
          place(-15.98, 0, 38.3);
          press('KeyT');
          hold(43);
        }
        check(P.form === form, 'Could not change shape before ' + where);
      }
      const site = L.sites().find((e) => e.where === where);
      check(!!site, 'Missing station ' + where + ' available ' + L.sites().map((e) => e.where));
      const [x, , z, yaw] = site.point;
      let found = false;
      // Start each probe on a clear part of the approach. Contact and
      // standing height are resolved by actual game physics before use.
      for (const r of [0.51, 0.381, 0.667, 0.772, 0.207]) {
        for (let i = 0; i < 12; i++) {
          const theta = yaw + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI) / 6;
          const ox = x + Math.sin(theta) * r,
            oz = z + Math.cos(theta) * r;
          const oy = where === 'stage' ? 0.301 : where === 'shelf' ? 1.732 : 0.032;
          const fat = P.form === 'rat' ? 0.06 : 0.162,
            high = P.form === 'rat' ? 0.12 : 0.355;
          if (eng.colliders.some((c) => c.bot < oy + high && c.top > oy + 0.051 && touches(c, ox, oz, fat)))
            continue;
          place(ox, oy, oz, theta + Math.PI);
          if (__game.near === site.label) {
            found = true;
            break;
          }
        }
        if (found) break;
      }
      check(found, 'Cannot reach ' + where + ' at ' + site.point + ' (' + site.label + '), saw ' + __game.near);
    }
    for (const [id, end, actions] of cases) {
      for (const [raw, { where, form, call, choices }] of actions) {
        if (raw === 'post/1' && id === 'press' && ctx.active) continue;
        approach(where, form);
        if (call) hold(52);
        press(call ? 'KeyF' : 'KeyE');
        next();
        for (const i of choices) {
          check(
            !!dialog.options?.[i - 1],
            'No response ' +
              i +
              ' for ' +
              raw +
              ' at ' +
              turn +
              ' · ' +
              JSON.stringify(dialog.options) +
              ' · ' +
              JSON.stringify(dialog.lines?.slice(-2)),
          );
          press('Digit' + i);
          next();
        }
        if (dialog.options?.[0]?.[0] === 'stay') {
          press('Digit1');
          next();
        }
        check(!dialog.open, 'Unexpected question at ' + raw + ' · ' + JSON.stringify(dialog.options));
        finite();
        turn++;
      }
      check(
        ctx.state.book[id].end === end,
        'Wrong outcome for ' + id + ' · ' + JSON.stringify(ctx.state.book[id]),
      );
    }
    return { turn, ...mailbag(ctx.state) };
  }
  Object.assign(window, {
    L: {
      journey,
      finite,
      ctx,
      places,
      advance,
      action,
      hold,
      plan,
      eng,
      covers,
      touches,
      mailbag,
      place,
      press,
      next,
      shot,
      probe,
      setCase,
      sites() {
        const o = openPost(ctx);
        o.sync();
        return o.stops();
      },
      earnings: () => story.wallet.cash - cash,
    },
  });
  hold();
}

export async function onCampus(work) {
  const browser = await launch();
  const errors = [];
  try {
    const page = await browser.newPage({ hasTouch: true, viewport: { width: 1016, height: 618 } });
    page.on('pageerror', (e) => {
      errors.push(e);
      console.log('Page error', e.message, e.stack);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text());
    });
    await continueSave(page);
    await page.evaluate(exercise, { until: 3 });
    await page.evaluate(fixture);
    const shot = async (label, name, cam) => {
      const b64 = await page.evaluate(([name, pos]) => L.shot(name, pos), [name, cam]);
      await writeFile(label + '.jpg', Buffer.from(b64.split(',')[1], 'base64'));
    };
    await work(page, shot);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

// Walk through the actual slats in both directions with the live input
// handler. No fixture positioning after entering the mouth of the lane.
async function carryThroughGap(page) {
  const preset = await page.evaluate(() => {
    L.setCase(19);
    L.place(-10.21, 0.02, 19.17);
    return __game.P.form;
  });
  async function press(key) {
    await page.keyboard.press(key);
    await page.evaluate(() => L.next());
  }
  async function walk(dir, steps) {
    await page.evaluate((dir) => {
      __game.cam.yaw = (-dir * Math.PI) / 2;
      L.hold(1);
    }, dir);
    await page.keyboard.down('w');
    await page.keyboard.down('Shift');
    await page.evaluate((n) => L.hold(n), steps);
    await page.keyboard.up('w');
    await page.keyboard.up('Shift');
    return page.evaluate(() => {
      L.hold(10);
      L.finite();
      return __game.P.pos.x;
    });
  }
  if (preset === 'rat') {
    await press('t');
    await page.evaluate(() => L.hold(45));
  }
  await press('e');
  await page.evaluate(() => L.place(-14.97, 0.018, 18.35, -Math.PI / 2));
  assert.ok((await walk(-1, 55)) > -15.75, 'Cat cannot walk through the low opening');
  await press('t');
  await page.evaluate(() => L.hold(35));
  assert.ok((await walk(-1, 132)) < -20.23, 'Small form enters the fenced strip');
  for (const key of ['e', '1', 'e', 'e', '1']) await press(key);
  assert.equal(await page.evaluate(() => L.ctx.state.book.rescue.tow), 1);
  await walk(1, 103);
  await press('e');
  assert.equal(await page.evaluate(() => L.ctx.state.book.rescue.tow), 2);
  assert.ok((await walk(1, 42)) > -15.62, 'Small form returns through the same slats');
  await press('e');
  assert.equal(await page.evaluate(() => L.ctx.state.book.rescue.tow), 3);
}
async function touchChecks(page) {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.evaluate(() => {
    L.setCase(0, { press: { heard: 1, paper: 1 } });
    L.place(-13.018, 0, 11.28);
    __game.step(1, 0.016, true);
  });
  await page.locator('#prompt').tap();
  await page.locator('#responses button').first().tap();
  assert.equal(
    await page.evaluate(() => {
      L.next();
      return L.ctx.state.book.press.wager;
    }),
    2,
  );
  await page.evaluate(() => {
    L.setCase(23, { home: { heard: 1, accepted: 1, signed: 3, tested: 1 } });
    L.place(-12.67, 0.04, 15.8, -Math.PI / 2);
    __game.step(1, 0.016, true);
  });
  await page.locator('#prompt').tap();
  for (const [width, height] of [
    [320, 568],
    [667, 320],
  ]) {
    await page.setViewportSize({ width, height });
    const answers = await page.evaluate(() =>
      [...document.querySelectorAll('#responses button')].map((button) => {
        const { left, top, right, bottom } = button.getBoundingClientRect();
        return (
          left >= 0 &&
          top >= 0 &&
          bottom <= innerHeight &&
          right <= innerWidth &&
          button.scrollWidth <= button.clientWidth + 1
        );
      }),
    );
    assert.deepEqual(answers, [true, true, true, true]);
  }
  await page.locator('#responses button').first().tap();
  await page.evaluate(() => L.next());
  await page.locator('#responses button').nth(1).tap();
  assert.equal(await page.evaluate(() => L.ctx.active), false);
  await page.evaluate(() => {
    L.ctx.follow();
    const test = __game.continuation.active;
    L.ctx.leave();
    test.dispose();
  });
  assert.equal(await page.evaluate(() => L.ctx.group.children.length), 0);
}
async function run(page, shot) {
  const use = async (key) => {
    await page.keyboard.press(key);
    return page.evaluate(() => L.next());
  };
  const near = await page.evaluate(() => {
    L.place(-12.644, 0.04, 15.75, -Math.PI / 2);
    return __game.near;
  });
  assert.match(near, /red envelope/);
  assert.deepEqual(await use('e'), ['Open the envelope', 'Leave it for now']);
  await use('1');
  assert.equal(await page.evaluate(() => L.ctx.active), true);
  if (process.env.LETTERS_PROBE) {
    const result = await page.evaluate(() => L.probe());
    await writeFile('contacts.json', JSON.stringify(result, null, 2));
  }
  if (process.env.LETTERS_SHOTS) {
    for (const name of ['post', 'dial', 'slip', 'vent', 'fan', 'vane', 'bleed', 'pica', 'crib', 'red'])
      await shot('postal-' + name, name);
    await shot('postal-cups', 'white', [-20, 0.947, 25.863, -20.52, 0.05, 22.53]);
    await page.evaluate(() => L.setCase(3));
    await shot('postal-flint', 'pillow');
    await shot('postal-guitar', 'guitar');
  }
  const start = process.env.LETTERS_FROM ? Number(process.env.LETTERS_FROM) : 0;
  if (start || process.env.LETTERS_SHOTS) await page.evaluate((i) => L.setCase(i), start);
  const cases = (process.env.LETTERS_OTHER ? alternate : path)
    .slice(start)
    .map(([id, end, text]) => [id, end, text.split(' ').map((step) => [step, parse(step)])]);
  const result = await page.evaluate((cases) => L.journey(cases), cases);
  if (!start) assert.equal(await page.evaluate(() => L.earnings()), 54);
  await carryThroughGap(page);
  await touchChecks(page);
  console.log('Night post opened with E, choice and save verified in the live world.', result);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await onCampus(run);
