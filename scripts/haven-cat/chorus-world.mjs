// Drive the real HUD and the same instrument inputs as a player. Only
// long trips between locations and the audio clock are shortened.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { parse, route, calls } from './chorus-routes.mjs';
import { take } from '../../static/haven-cat/chorus-take.js';
const browser = await launch();
const mobile = !!process.env.CHORUS_TOUCH;
const trace = !!process.env.CHORUS_TRACE;
const kind = process.env.CHORUS_ROUTE ?? 'public';
const problems = [];
const snapshots = process.env.CHORUS_VIEWS;
try {
  const page = await browser.newPage(
    mobile
      ? {
          isMobile: true,
          hasTouch: true,
          viewport: process.env.CHORUS_LANDSCAPE ? { width: 812, height: 375 } : { width: 390, height: 844 },
        }
      : { viewport: { width: 1160, height: 743 } },
  );
  await manualTime(page);
  if (process.env.CHORUS_DRY) await page.route(/chorus-.*\.ogg/, (r) => r.abort());
  page.on('pageerror', (e) => {
    problems.push(String(e));
    console.error(e.stack);
  });
  page.on('console', (event) => {
    if (event.type() === 'error' && !process.env.CHORUS_DRY) problems.push(event.text().slice(0, 220));
  });
  const fetched = [];
  page.on('request', (request) => {
    if (request.url().includes('audio/chorus-')) fetched.push(request.url().split('/').at(-1));
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  assert.equal(fetched.length, 0, 'No band recordings at startup');
  await page.keyboard.press('KeyH');
  await page.keyboard.press('KeyH');
  await page.evaluate(
    async ({ calls }) => {
      const { story, flags, startQuest, P, cam, step, continuation: cont, dialog } = __game;
      const { readThread } = await import('./chorus-state.js');
      const { episodes } = await import('./windows.js');
      const { readBook } = await import('./after-state.js');
      const { concert } = await import('./chorus-story.js');
      const { advance } = await import('./hud.js');
      const { audio } = await import('./sound.js');
      const { colliders } = await import('./engine.js');
      const { covers, touches } = await import('./shapes.js');
      const { plan } = await import('./paths.js');
      const { FORMS } = await import('./player.js');
      const a = audio();
      if (!a) throw Error('No audio context');
      window.playAt = 0;
      window.t = 1;
      window.mix = a;
      Object.defineProperty(a, 'currentTime', { get: () => window.t, configurable: true });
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
      story.book = readBook({ focus: 'windows', routes: { windows: { episode: Math.min(episodes.length, 40) } } });
      cont.sync();
      const pool = () => story.book.routes.chorus;
      const dry = concert(
        {
          P,
          get state() {
            return pool() ?? readThread();
          },
          get active() {
            return story.book.focus === 'chorus';
          },
        },
        { build() {} },
      );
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
        step(11, 1 / 45, false);
      }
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
          if (dialog.open) break;
        }
        key('KeyC', false);
        key('KeyW', false);
        step(jump ? 34 : 9, 1 / 45, false);
        if (d() > (jump ? 0.49 : 0.372)) throw Error('Blocked walking to ' + x + ' ' + z);
      }
      function transform(form, here) {
        if (P.form === form) return;
        if (!here) move(0.89, 0.02, 35.641, 0);
        __game.transform();
        step(36, 1 / 45, false);
        if (P.form !== form) throw Error('Could not change to ' + form);
      }
      window.findScene = ({ key, rat }) => {
        const form = rat ? 'rat' : 'cat';
        transform(form, key.startsWith('floor'));
        dry.sync();
        window.t += 101;
        window.playAt = window.t;
        if (key.startsWith('call')) {
          const [x, z] = calls[+key.at(-1)];
          P.call = 0;
          move(x, 0.041, z, 0);
          step(1, 1 / 45, true);
          return { label: key, reachable: true, p: P.pos.toArray() };
        }
        const n = dry.nodes.find((n) => n.key === key);
        if (!n) throw Error('Cannot find ' + key + ' in ' + cont.title);
        const [x, y, z, yaw = 0] = n.at;
        const ok = () => {
          const nearby = plan(P.pos.x, P.pos.z, { x: 2, z: 35 }, form);
          step(1, 1 / 45, true);
          return {
            label: n.label,
            p: P.pos.toArray(),
            song: n.paint.song,
            reachable: nearby.length > 0 || key === 'personal' || key === 'plates',
          };
        };
        if (key.startsWith('floor')) {
          const centerX = -21.08,
            centerZ = 40.491;
          if (Math.hypot(P.pos.x - centerX, P.pos.z - centerZ) > 1.61)
            move(centerX, 0.014, centerZ, Math.atan2(x - centerX, z - centerZ));
          walk(x, z);
          return ok();
        }
        if (key === 'personal') {
          move(3.4, 0.026, -0.806, Math.PI);
          walk(3.675, -1.749, true);
          walk(3.646, -1.986);
          walk(2.461, -1.976, true);
        } else if (key === 'plates') {
          move(-12, 0.02, 45.625, 0);
          walk(-12, 47.26);
        } else {
          const shape = FORMS[form];
          const before = new Set();
          for (const d of [0.581, 0.431, 0.709, 0.368, 0.848, 0.258])
            for (let i = 0; i < 24; i++) {
              const angle = yaw + (i * Math.PI) / 12;
              const ox = x + Math.sin(angle) * d,
                oz = z + Math.cos(angle) * d;
              const tops = colliders
                .filter((c) => covers(c, ox, oz) && c.top < Math.max(1.056, y + 0.4))
                .map((c) => c.top);
              for (const oy of new Set([0, ...tops])) {
                if (
                  colliders.some((c) => c.top > oy + 0.001 && c.bot < oy + shape.h && touches(c, ox, oz, shape.r))
                )
                  continue;
                move(ox, oy, oz, angle + Math.PI);
                before.add(__game.near);
                if (__game.near === n.label && P.onGround && P.form === form) return ok();
              }
            }
          throw Error(
            'No legal position for ' +
              key +
              ' in ' +
              cont.title +
              ' with ' +
              n.label +
              ' got ' +
              Array.from(before),
          );
        }
        if (n.label !== __game.near)
          throw Error('Walked for ' + key + ' but found ' + __game.near + ' at ' + P.pos.toArray());
        return ok();
      };
      window.chat = () => {
        for (let j = 0; dialog.open && !dialog.options; j++) {
          if (j >= 40) throw Error('Stuck conversation');
          advance();
        }
        step(2, 1 / 45, false);
        return dialog.open ? dialog.options.map(([id]) => id) : null;
      };
      window.meta = () => {
        const b = pool();
        if (b && JSON.stringify(readThread(b)) !== JSON.stringify(b)) throw Error('Save changed ' + cont.title);
        return {
          index: b?.step,
          title: cont.title,
          focus: story.book.focus,
          begun: b?.begun,
          kept: b?.bench.kept,
          slips: b?.bench.slips,
          hidden: b?.hidden,
          round: b?.round,
          phrase: b?.coda || b?.sleeves[22]?.line || b?.sleeves[2]?.line || undefined,
          question: b?.sleeves[2]?.line || undefined,
        };
      };
      window.resume = () => {
        story.book = readBook(JSON.parse(JSON.stringify(story.book)));
        cont.sync();
        step(6, 1 / 45, false);
      };
      window.clock = (delta, frames = 1, render = false) => {
        window.t = window.playAt + 0.115 + Math.min(0.24, (a.outputLatency || 0) + (a.baseLatency || 0)) + delta;
        step(frames, 1 / 45, render);
      };
      window.locations = () =>
        Array.from(document.querySelectorAll('.br-keys button'), (b) => {
          const r = b.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
    },
    { calls },
  );
  const touch = mobile ? await page.context().newCDPSession(page) : null;
  const contact = (x, y, on) =>
    touch.send('Input.dispatchTouchEvent', {
      type: on ? 'touchStart' : 'touchEnd',
      touchPoints: on ? [{ x, y, id: 2 }] : [],
    });
  const saveShot = async (name) => {
    if (!snapshots) return;
    await page.screenshot({ path: snapshots + '-' + name + '.jpg', quality: 92 });
  };
  async function finger(code, location, down) {
    const key = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'][code];
    if (mobile) return contact(location.x, location.y, down);
    return down ? page.keyboard.down(key) : page.keyboard.up(key);
  }
  let gestures = 0;
  async function perform(index, change = false) {
    await page.waitForFunction(
      () => {
        __game.step(1, 1 / 45, false);
        const cue = document.querySelector('.br-heading span');
        return cue && !cue.textContent.startsWith('Tuning') && mix.state === 'running';
      },
      null,
      { polling: 30, timeout: 6000 },
    );
    const state = await page.evaluate(() => meta());
    const repair = change && state.slips > 0;
    const run = take(index, state.phrase, repair ? state.kept : 0, repair, state.question);
    const points = await page.evaluate(() => locations());
    await page.evaluate(() => __game.step(35, 1 / 45, true));
    if (change && state.slips === 0) {
      // Deliberately miss a whole performance and pick it up by passage.
      await page.evaluate((u) => clock(u), run.to - run.from + 0.17);
      return;
    }
    let shot = false;
    for (const n of run.hits) {
      const at = n.time - run.from + 0.016;
      await page.evaluate((d) => clock(d), at);
      await finger(n.lane, points[n.lane], true);
      if (!shot && n.time > run.begin + 2.1 && snapshots) {
        await page.evaluate(() => __game.step(4, 1 / 45, true));
        await saveShot('song' + index);
        shot = true;
      }
      await page.evaluate((d) => clock(d, 2), at + Math.max(0.07, n.length));
      await finger(n.lane, points[n.lane], false);
      gestures++;
    }
    await page.evaluate((t) => clock(t), run.to - run.from + 0.085);
    const check = await page.evaluate(() => ({
      open: !!document.querySelector('#backRow'),
      device: !!__game.cam.device,
    }));
    assert.deepEqual(check, { open: false, device: false });
  }
  async function loop(phrase) {
    await page.waitForFunction(
      () => {
        __game.step(1, 1 / 45, false);
        const cue = document.querySelector('.br-heading span');
        return cue && !cue.textContent.startsWith('Tuning') && mix.state === 'running';
      },
      null,
      { polling: 30, timeout: 6200 },
    );
    await page.evaluate(() => __game.step(41, 1 / 45, true));
    const points = await page.evaluate(() => locations());
    for (let i = 0; i < phrase.length; i++) {
      if (phrase[i] === '.') continue;
      const lane = +phrase[i];
      await page.evaluate((j) => clock(j * 0.3125 + 0.019), i);
      await finger(lane, points[lane], true);
      await finger(lane, points[lane], false);
      gestures++;
    }
    const b = page.locator('.br-tools button');
    if (mobile) await b.nth(1).tap();
    else await page.keyboard.press('Space');
    assert.ok(await b.nth(1).isDisabled());
    if (mobile) await b.nth(0).tap();
    else await page.keyboard.press('Backspace');
    assert.ok(await b.nth(1).isEnabled());
    await page.evaluate(() => clock(22.481, 3, true));
    await saveShot('round');
    if (mobile) await b.nth(2).tap();
    else await page.keyboard.press('Enter');
  }
  async function enter(phrase) {
    await page.evaluate(() => __game.step(41, 1 / 45, true));
    const points = await page.evaluate(() => locations());
    for (const k of phrase) {
      await finger(+k, points[+k], true);
      await page.evaluate(() => __game.step(5, 1 / 45, false));
      await finger(+k, points[+k], false);
    }
    await page.evaluate(() => __game.step(2, 1 / 45, true));
    await saveShot('solo' + (await page.evaluate(() => meta())).index);
    const btn = page.locator('.br-tools button').last();
    assert.equal(await btn.isEnabled(), true);
    if (mobile) await btn.tap();
    else await page.keyboard.press('Enter');
  }
  async function reply(id, opts) {
    assert.ok(opts?.includes(id), id + ' from ' + JSON.stringify(opts));
    if (mobile) await page.locator('#responses button').nth(opts.indexOf(id)).tap();
    else await page.keyboard.press('Digit' + (opts.indexOf(id) + 1));
    return page.evaluate(() => chat());
  }
  async function play(token, change = false) {
    const op = parse(token);
    const prev = await page.evaluate(() => meta());
    const focus = await page.evaluate((op) => findScene(op), op);
    assert.ok(focus.reachable, 'Cannot reach ' + token + ' at ' + focus.p);
    if (trace)
      console.log(
        token,
        focus.label,
        focus.p.map((n) => +n.toFixed(3)),
      );
    if (snapshots) await saveShot(prev.index + '-' + op.key);
    if (op.key.startsWith('call')) {
      if (mobile) await page.locator('#call').tap();
      else await page.keyboard.press('KeyF');
    } else if (!op.key.startsWith('floor')) {
      if (mobile) await page.locator('#prompt').tap();
      else await page.keyboard.press('KeyE');
    }
    if (op.key === 'wheel') await loop(op.reply);
    else if (token.includes('@')) await enter(op.reply);
    else if (focus.song !== undefined) await perform(focus.song, change);
    if (snapshots && (await page.evaluate(() => __game.dialog.open && !!__game.continuation.active.frame))) {
      await page.evaluate(() => __game.step(41, 1 / 45, true));
      await saveShot(prev.index === 23 ? 'curtain' : 'talk' + prev.index + '-' + op.key);
    }
    let answer = await page.evaluate(() => chat());
    if (token.includes('/')) answer = await reply(op.reply, answer);
    if (answer?.includes('yes') && op.key === 'lock') answer = await reply('yes', answer);
    if (answer?.includes('yes') && op.key === 'song') answer = await reply('yes', answer);
    assert.equal(answer, null, token + ' unexpectedly asks ' + JSON.stringify(answer));
    assert.deepEqual(problems, []);
    return page.evaluate(() => meta());
  }
  assert.equal((await play('hook/back')).focus, 'windows');
  assert.ok((await play('hook/join')).begun);
  let count = 0;
  const inputs = route(kind, !!process.env.CHORUS_MISTAKES);
  for (const [i, tokens] of inputs.entries()) {
    let now;
    for (const t of tokens) {
      const intro = i === 0 && t === 'case' && !!process.env.CHORUS_RETRY;
      now = await play(t, intro);
      count++;
      if (intro) {
        assert.equal(now.slips, 1);
        assert.equal(now.kept, 0);
        for (let n = 0; n < 4; n++) {
          await page.evaluate(() => resume());
          now = await play(t, true);
          assert.equal(now.index, n < 3 ? 0 : 1, 'Passage ' + n);
        }
      }
    }
    console.log(now.index, now.title);
    assert.equal(now.index, Math.min(24, i + 1), 'stalled after ' + tokens.join(' '));
    if (i === 8) {
      await page.evaluate(async () => {
        const { journal, story } = await import('./story.js');
        const s = JSON.stringify(story.book.routes.chorus);
        journal.follow('windows');
        __game.step(3, 1 / 45, false);
        if (story.book.focus !== 'windows') throw Error('Cannot switch to school');
        journal.follow('chorus');
        __game.step(3, 1 / 45, false);
        if (JSON.stringify(story.book.routes.chorus) !== s) throw Error('Progress lost on switch');
      });
    }
    await page.evaluate(() => resume());
  }
  assert.equal((await page.evaluate(() => meta())).hidden, 2);
  if (process.env.CHORUS_REPRISE)
    for (let i = 0; i < 8; i++) {
      const state = await play('again' + i);
      count++;
      assert.equal(state.index, 24);
    }
  const copy = await page.evaluate(async () => {
    const { story, listSaves, exportSave, importSave } = await import('./story.js');
    const first = listSaves().find((s) => s.empty);
    if (!story.writing || !first || !importSave(first.slot, exportSave(story.slot)))
      throw Error('Backup unavailable');
    const loaded = JSON.parse(exportSave(first.slot)).book.routes.chorus;
    if (JSON.stringify(loaded) !== JSON.stringify(story.book.routes.chorus)) throw Error('Backup lost the band');
    return loaded;
  });
  assert.equal(copy.coda, '00132013');
  assert.equal(copy.round, '0.1.2233.2102.3.');
  await page.reload();
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  assert.deepEqual(await page.evaluate(() => __game.story.book.routes.chorus), copy);
  assert.equal(new Set(fetched).size, 12, 'All ten pieces, the wheel and the playable bank were used');
  assert.deepEqual(problems, []);
  console.log(count, 'world contacts,', gestures, 'live notes', mobile ? 'touch' : 'keyboard');
} finally {
  await browser.close();
}
