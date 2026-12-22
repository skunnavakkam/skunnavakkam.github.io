// Walk up to each control on the real campus in a disposable local session.
// Travel between props is shortened, interaction and choices use the real HUD.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { parse, cookUntil, burnt, host, breakfast } from './supper-paths.mjs';
const browser = await launch();
const problems = [];
const mobile = !!process.env.SUPPER_TOUCH;
const route = [cookUntil, burnt, host][Number(process.env.SUPPER_ROUTE ?? 0)];
assert.ok(route, 'Valid route indices are 0, 1 and 2');
try {
  const page = await browser.newPage(
    mobile
      ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
      : { viewport: { width: 1140, height: 780 } },
  );
  await manualTime(page);
  page.on('pageerror', (error) => {
    problems.push(String(error));
    console.log('ERROR', String(error));
  });
  page.on('console', (event) => {
    if (event.type() === 'error') problems.push(event.text().slice(0, 240));
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await page.evaluate(async () => {
    const { story, flags, startQuest, P, cam, step, continuation: cont, dialog } = __game;
    const { readBook } = await import('./after-state.js'),
      { readThread } = await import('./supper-state.js');
    const { openKitchen } = await import('./supper-kitchen.js');
    const { angle } = await import('./supper-places.js');
    const { advance } = await import('./hud.js');
    const { colliders } = await import('./engine.js');
    const { covers, touches } = await import('./shapes.js');
    const { plan } = await import('./paths.js');
    const { FORMS } = await import('./player.js');
    Object.assign(flags, {
      met: true,
      notice: true,
      paid: true,
      visit: true,
      stage: true,
      fire: true,
      climb: true,
      gavecheese1: true,
      gavecheese2: true,
      gavecheese3: true,
    });
    startQuest(5);
    story.book = readBook({ focus: 'windows', routes: { windows: { episode: 15 } } });
    cont.sync();
    const pool = () => story.book.routes.supper;
    const dry = openKitchen({
      P,
      get state() {
        return pool() ?? readThread();
      },
      get active() {
        return story.book.focus === 'supper';
      },
    });
    function move(x, y, z, heading) {
      P.pos.set(x, y, z);
      P.vel.set(0, 0, 0);
      P.vy = 0;
      P.onGround = true;
      P.busy = 0;
      P.stanceHeight = null;
      P.yaw = heading;
      cam.yaw = heading - Math.PI;
      cam.tgt.copy(P.pos);
      step(13, 1 / 45, false);
    }
    // Re-use the real two-jump access routes to the old hiding spots.
    // Also walk under the daybed and back out instead of putting a
    // transformed actor through a solid tabletop.
    const key = (code, down = true) =>
      document.body.dispatchEvent(
        new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
      );
    const tap = (code) => {
      key(code);
      key(code, false);
    };
    function walk(x, z, jump = false) {
      key('KeyW');
      const d = () => Math.hypot(x - P.pos.x, z - P.pos.z);
      let tookOff = false;
      for (let i = 0; i < 260 && d() > 0.065; i++) {
        cam.yaw = Math.atan2(P.pos.x - x, P.pos.z - z);
        if (jump && !tookOff && Math.cos(P.yaw - cam.yaw) < -0.89) {
          tap('Space');
          tookOff = true;
        }
        if (!jump && d() < 0.272) key('KeyC');
        step(1, 1 / 45, false);
        if (jump && !P.onGround && d() < 0.26) break;
      }
      key('KeyC', false);
      key('KeyW', false);
      step(jump ? 34 : 9, 1 / 45, false);
      if (d() > (jump ? 0.49 : 0.32)) throw Error('Blocked walking to ' + x + ' ' + z);
    }
    window.traverse = (keyName) => {
      const i = pool()?.round;
      if (keyName === 'shelf' && i === 1) {
        move(3.4, 0.026, -0.806, Math.PI);
        walk(3.675, -1.749, true);
        walk(3.646, -1.986);
        walk(2.461, -1.976, true);
      } else if (keyName === 'pocket') {
        move(-12, 0.02, 45.625, 0);
        if (P.form !== 'rat') {
          tap('KeyT');
          step(35, 1 / 45, false);
        }
        walk(-12, 47.26);
      } else if (keyName === 'fridge') {
        move(0.581, 0.02, 37.881, 0);
        walk(0.62, 38.761, true);
        walk(-0.609, 38.496, true);
      } else if (keyName === 'shelf' && i === 19) {
        move(3.524, 0.013, 32.946, Math.PI * 0.5);
        if (P.form !== 'rat') {
          tap('KeyT');
          step(35, 1 / 45, false);
        }
        walk(4.324, 32.941);
      } else return null;
      dry.sync();
      const wanted = dry.nodes.find((o) => o.key === keyName)?.label;
      if (wanted !== __game.near)
        throw Error('Walked to ' + P.pos.toArray() + ' but wanted ' + wanted + ' got ' + __game.near);
      return { label: __game.near, reachable: true, p: P.pos.toArray() };
    };
    window.exitBed = () => {
      walk(-12, 45.625);
      tap('KeyT');
      step(32, 1 / 45, false);
      if (P.form !== 'cat') throw Error('Did not exit pocket');
    };
    window.findFood = ({ form, key, sector }) => {
      if (P.form !== form) {
        move(0.89, 0.02, 35.641, 0);
        __game.transform();
        step(32, 1 / 45, false);
        if (P.form !== form) throw Error('Could not change to ' + form);
      }
      dry.sync();
      const node = dry.nodes.find((n) => n.key === key);
      if (!node) throw Error('Missing ' + key + ' at ' + cont.title);
      const [x, y, z, yaw = 0] = node.at;
      const shape = FORMS[form];
      const n = node.paint.arms ?? 4;
      const tryAngles =
        sector === undefined
          ? Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12)
          : [0, 0.2, -0.2, 0.4, -0.4].map((i) => ((sector + i) * 2 * Math.PI) / n);
      const before = new Set();
      for (const d of [0.56, 0.447, 0.71, 0.36, 0.878, 0.267])
        for (const a of tryAngles) {
          const tx = x + d * Math.sin(a + yaw),
            tz = z + d * Math.cos(a + yaw);
          const tops = colliders
            .filter((c) => covers(c, tx, tz) && c.top <= Math.max(1.05, y + 0.38))
            .map((c) => c.top);
          const stepups = [...new Set([0, ...tops.sort((a, b) => b - a)])];
          for (const ty of stepups) {
            if (colliders.some((c) => c.top > ty + 0.001 && c.bot < ty + shape.h && touches(c, tx, tz, shape.r)))
              continue;
            move(tx, ty, tz, a + yaw + Math.PI);
            before.add(String(__game.near));
            if (__game.near !== node.label || P.form !== form || !P.onGround) continue;
            if (sector !== undefined && sector !== angle(node.at, P.pos, n)) continue;
            return {
              label: node.label,
              p: [...P.pos.toArray()],
              reachable: plan(P.pos.x, P.pos.z, { x: 2, z: 35 }, form).length > 0,
            };
          }
        }
      throw Error(
        'No legal stance at ' +
          cont.title +
          ' / ' +
          key +
          ' ' +
          form +
          ' ' +
          sector +
          ' prompts ' +
          [...before].join(','),
      );
    };
    window.eating = () => {
      for (let i = 0; dialog.open && !dialog.options; i++) {
        if (i > 25) throw Error('Dialogue loop');
        advance();
      }
      return dialog.open ? dialog.options.map((o) => o[0]) : null;
    };
    window.roundTrip = () => {
      const saved = pool();
      if (saved && JSON.stringify(readThread(saved)) !== JSON.stringify(saved))
        throw Error('Lost state after ' + cont.title);
      return {
        i: saved?.round,
        started: saved?.begun,
        focus: story.book.focus,
        grade: saved?.meals.at(-1)?.grade,
        title: cont.title,
      };
    };
    window.resume = () => {
      story.book = readBook(JSON.parse(JSON.stringify(story.book)));
      cont.sync();
      step(8, 1 / 45, false);
    };
  });
  let count = 0;
  async function play(token) {
    const op = parse(token);
    let approach;
    if (!mobile && route === cookUntil) approach = await page.evaluate((key) => traverse(key), op.key);
    approach ??= await page.evaluate((op) => findFood(op), op);
    assert.ok(approach.reachable, 'No room route for ' + token);
    if (process.env.SUPPER_TRACE)
      console.log(
        token,
        approach.label,
        approach.p.map((n) => +n.toFixed(2)),
      );
    if (mobile) await page.locator('#prompt').tap();
    else await page.keyboard.press('e');
    const options = await page.evaluate(() => eating());
    if (op.reply) {
      assert.ok(options?.includes(op.reply), token + ' ' + JSON.stringify(options));
      const i = options.indexOf(op.reply);
      if (mobile) await page.locator('#responses button').nth(i).tap();
      else await page.keyboard.press('Digit' + (i + 1));
      await page.evaluate(() => eating());
    } else if (options && !options.includes('stay'))
      throw Error('Unexpected choice after ' + token + ' ' + JSON.stringify(options));
    const meta = await page.evaluate(() => roundTrip());
    if (!mobile && route === cookUntil && op.key === 'pocket') await page.evaluate(() => exitBed());
    assert.equal(problems.length, 0, problems.join());
    count++;
    return meta;
  }
  assert.equal((await play('offer.back')).focus, 'windows');
  assert.equal((await play('offer.yes')).started, true);
  for (const [i, line] of route.entries()) {
    let now;
    for (const token of line.split(/\s+/)) now = await play(token);
    assert.equal(now.i, i + 1, 'Course ' + i + ' stalled at ' + now.title);
    if (route === cookUntil) assert.equal(now.grade, 3, now.title);
    if (i === route.length - 1) {
      const opts = await page.evaluate(() => eating());
      assert.deepEqual(opts, ['stay', 'leave']);
      if (mobile) await page.locator('#responses button').first().tap();
      else await page.keyboard.press('Digit1');
    }
    if (i === 8) {
      await page.evaluate(async () => {
        const { journal, story } = await import('./story.js');
        const file = JSON.stringify(story.book.routes.supper);
        journal.follow('windows');
        __game.step(2, 1 / 45, false);
        if (story.book.focus !== 'windows') throw Error('Could not switch stories');
        journal.follow('supper');
        __game.step(2, 1 / 45, false);
        if (JSON.stringify(story.book.routes.supper) !== file) throw Error('Route switch changed the kitchen');
      });
    }
    console.log(now.i, now.title);
    await page.evaluate(() => resume());
  }
  for (const token of breakfast.split(' ')) await play(token);
  assert.equal(await page.evaluate(() => __game.story.book.routes.supper.pan.pleased), 7);
  const old = await page.evaluate(async () => {
    const { story, exportSave, importSave, listSaves } = await import('./story.js');
    const file = exportSave(story.slot);
    const first = listSaves().find((s) => s.empty);
    if (!story.writing || !first || !importSave(first.slot, file))
      throw Error('Could not save a copy of the table');
    const restored = JSON.parse(exportSave(first.slot)).book.routes.supper;
    if (JSON.stringify(restored) !== JSON.stringify(story.book.routes.supper))
      throw Error('Save import changed the kitchen');
    return restored;
  });
  await page.reload();
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  assert.deepEqual(await page.evaluate(() => __game.story.book.routes.supper), old);
  console.log(count, 'in-world interactions', mobile ? 'touch' : 'keyboard');
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
