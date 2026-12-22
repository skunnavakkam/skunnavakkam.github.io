// A complete visit, from the invitation in the Inn to the next morning.
// The only direct placement in a normal run is at the case in the Inn.
// Even the jump, the narrow seat and the demonstration use game keys.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import { turn, eclipse, release } from '../../static/haven-cat/observatory-mechanics.js';
import { track } from '../../static/haven-cat/observatory-motion.js';
const shots = !!process.env.OBS_SHOTS;
const fixture = process.env.OBS_SCENE;
const wide = Number(process.env.OBS_WIDTH) || 1040;
const episode = Number(process.env.OBS_START) || 35;
const errors = [];
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: wide, height: wide < 690 ? 844 : 665 } });
  await manualTime(page);
  page.on('pageerror', (error) => {
    errors.push(error.message);
    console.error(error.stack);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 181));
  });
  await page.addInitScript((seed) => localStorage.setItem('haven-cat.lights.v2', JSON.stringify(seed)), {
    ...dawn,
    edition: 4,
    book: { phase: 5, focus: 'windows', routes: { windows: { episode } } },
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await page.evaluate(
    async ({ episode, fixture }) => {
      const { P, story, cam, dialog, continuation } = __game;
      const { plan } = await import('./paths.js');
      const { readBook } = await import('./after-state.js');
      const { annexFloor } = await import('./annex-space.js');
      const { arrive } = await import('./annex-floor.js');
      const { X, Z } = await import('./observatory-plan.js');
      const { scenes } = await import('./dev-observatory.js');
      let frames = 0;
      const chapter = () => story.book?.routes.observatory;
      const step = (n = 1, paint = false) => {
        frames += n;
        __game.step(n, 1 / 30, paint);
      };
      const key = (code, down = true) =>
        document.dispatchEvent(
          new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }),
        );
      const press = (code) => {
        key(code);
        key(code, false);
        step();
      };
      function where() {
        const a = annexFloor(),
          s = chapter();
        return {
          step: s?.step ?? -1,
          at: [P.pos.x - (a ? X : 0), P.pos.y, P.pos.z - (a ? Z : 0)].map((v) => +v.toFixed(3)),
          form: P.form,
          near: __game.near,
          device: cam.device?.kind ?? '',
          line: dialog.open ? (dialog.options?.map((c) => c[0]) ?? dialog.lines?.[dialog.index]) : null,
          walked: Math.round(__game.travel()),
          elapsed: Math.round(frames / 30),
          mana: story.wallet?.cash,
        };
      }
      function done(choices = []) {
        let n = 0;
        while (dialog.open && n++ < 100) {
          if (dialog.options) {
            if (!choices.length) break;
            const choice = choices.shift(),
              i = dialog.options.findIndex(([key]) => key === choice);
            if (i < 0) throw Error('No choice ' + choice);
            press('Digit' + (i + 1));
          } else press('KeyE');
        }
        if (choices.length || n >= 100) throw Error('Unanswered ' + choices);
        step(4);
      }
      function walk(x, z, tolerance = 0.117, direct = false) {
        const tx = x + X,
          tz = z + Z;
        const path = direct ? [[tx, tz]] : plan(tx, tz, P.pos, P.form);
        if (!path.length) {
          if (Math.hypot(tx - P.pos.x, tz - P.pos.z) < 0.17) return;
          throw Error('No path');
        }
        if (Math.hypot(tx - path.at(-1)[0], tz - path.at(-1)[1]) < 0.35) path[path.length - 1] = [tx, tz];
        let ticks = 0;
        for (const [u, v] of path) {
          let last = Infinity,
            bad = 0;
          for (; ticks < 4200; ticks++) {
            const dx = P.pos.x - u,
              dz = P.pos.z - v,
              d = Math.hypot(dx, dz);
            if (d < (tx === u && tz === v ? tolerance : 0.151)) break;
            bad = d + 0.0005 < last ? 0 : bad + 1;
            if (bad > 72) break;
            last = d;
            cam.yaw = Math.atan2(dx, dz);
            key('KeyW');
            step(1);
          }
          if (bad > 72 || ticks >= 4200)
            throw Error('Stalled toward ' + [u - X, v - Z] + ' along ' + JSON.stringify(path));
        }
        key('KeyW', false);
        step(11);
      }
      function rehearse({ i, patch = {} }) {
        const data = { ...scenes[i].data, ...patch };
        story.book = readBook({
          focus: 'observatory',
          phase: 5,
          routes: { windows: { episode }, observatory: data },
        });
        continuation.sync();
        step(14);
      }
      window.check = (cmd) => {
        const [op, v, f, n] = cmd;
        try {
          switch (op) {
            case 'go':
              walk(v, f, n);
              break;
            case 'direct':
              walk(v, f, n, true);
              break;
            case 'jump':
              cam.yaw = v;
              key('KeyW');
              press('Space');
              step(f ?? 8);
              key('KeyW', false);
              step(24);
              break;
            case 'tap':
              press(v);
              step(f ?? 2);
              break;
            case 'hold':
              key(v);
              step(f);
              key(v, false);
              step(n ?? 1);
              break;
            case 'n':
              if (chapter()?.step !== v) throw Error('Expected chapter ' + v);
              break;
            case 'device':
              if (cam.device?.kind !== v) throw Error('Expected device ' + v);
              break;
            case 'state':
              for (const [k, value] of Object.entries(v)) {
                const actual = chapter()[k];
                if (JSON.stringify(actual) !== JSON.stringify(value))
                  throw Error(k + ' was ' + JSON.stringify(actual));
              }
              break;
            case 'use':
            case 'read': {
              const before = __game.near;
              if (!before?.toLowerCase().includes(v.toLowerCase())) throw Error('Expected ' + v);
              press('KeyE');
              if (op === 'use') done(f);
              break;
            }
            case 'done':
              done(v);
              break;
            case 'refresh':
              story.book = readBook(JSON.parse(JSON.stringify(story.book)));
              continuation.sync();
              step(8);
              break;
            case 'shot':
              step(f ?? 5, true);
              break;
            case 'idle':
              step(v);
              break;
            case 'fixture':
              rehearse(v);
              break;
            default:
              throw Error('Unknown command ' + op);
          }
          return where();
        } catch (e) {
          throw Error(
            e.message +
              ' for ' +
              JSON.stringify(cmd) +
              ' at ' +
              JSON.stringify(where()) +
              ' with ' +
              JSON.stringify(chapter()),
          );
        }
      };
      arrive({ P, clear() {} }, 14.192, 4.098, Math.PI, 0.031);
      cam.yaw = 0;
      step(10);
      if (fixture && fixture !== 'choices') rehearse({ i: Number(fixture) });
    },
    { episode, fixture },
  );
  const go = (x, z, t) => ['go', x, z, t],
    use = (s, ...a) => ['use', s, a],
    hold = (s, n, t) => ['hold', 'Key' + s, n, t],
    tap = (s, n) => ['tap', s, n],
    shot = (tag, n) => ['shot', tag, n],
    state = (v) => ['state', v],
    d = (v) => ['device', v],
    n = (i) => ['n', i];
  const refresh = ['refresh'],
    rat = tap('KeyT', 35),
    e = use(''),
    back = tap('KeyF', 4),
    again = tap('Space', 1);
  const desk = go(-1.592, -9.004),
    rail = go(-2.576, -8.825),
    garden = go(-14.64, -13.465),
    bench = go(13.305, 2.069);
  const gear = (s) => hold(s, 1, 10);
  let last;
  async function run(...commands) {
    for (const cmd of commands) {
      if (cmd[0] === 'shot' && !shots) continue;
      last = await page.evaluate((v) => window.check(v), cmd);
      if (cmd[0] === 'shot') await page.screenshot({ path: 'walk-' + cmd[1] + '.jpg', quality: 90 });
      if (process.env.OBS_TRACE || ['n', 'fixture', 'jump'].includes(cmd[0]))
        console.log(JSON.stringify(cmd), JSON.stringify(last));
    }
    return last;
  }
  function aim(x, y) {
    const keys = [];
    if (x) keys.push(hold(x < 0 ? 'A' : 'D', Math.round((Math.abs(x) * 30) / 6.591)));
    if (y) keys.push(hold(y < 0 ? 'S' : 'W', Math.round((Math.abs(y) * 30) / 6.591)));
    return keys;
  }
  function solution(start = [3, 8]) {
    const queue = [[start, []]],
      seen = new Set();
    while (queue.length) {
      const [current, used] = queue.shift();
      if (seen.has('' + current)) continue;
      seen.add('' + current);
      if (eclipse(release(current))) return used;
      for (const [driver, s] of [
        ['drive', 'A'],
        ['moon', 'D'],
      ])
        queue.push([turn(current, driver), [...used, gear(s)]]);
    }
    throw Error('No release');
  }
  if (!fixture) {
    await run(shot('inn'), use('star case', 'yes'), n(0), shot('arrival'));
  }
  const start = Number(fixture ?? 0);
  if (start <= 0) await run(go(0.713, 16.391), use('Oona'), n(1));
  if (start <= 1) await run(go(-1.021, 11.039), use('Brindle', 'both'), n(2));
  if (start <= 2)
    await run(
      go(0, 1.844),
      use('lamp wheels'),
      d('focus'),
      shot('split'),
      hold('D', 29),
      hold('S', 19),
      shot('together'),
      use('Clamp'),
      n(3),
    );
  if (start <= 3) {
    if (start < 3) await run(go(2.481, 4.16), shot('jump'), ['jump', Math.PI, 8]);
    await run(
      shot('seat'),
      use('Sit on'),
      d('show'),
      shot('upper', 31),
      e,
      e,
      shot('gone'),
      e,
      state({ upper: true }),
      rat,
      ['direct', 2.481, 4.121],
      n(3),
      go(2.481, 4.871),
      shot('under'),
      use('Settle under'),
      d('show'),
      shot('lower', 23),
      e,
      shot('tiny'),
      e,
      e,
      n(4),
      go(2.481, 4.15),
      rat,
    );
  }
  if (start <= 4) await run(go(6.292, 2.814), ['read', 'floor mirror'], shot('string'), ['done'], n(5));
  if (start <= 5) await run(go(4.416, 1.693), use('Oona'), n(6));
  if (start <= 6) await run(garden, use('Kestrel'), n(7));
  if (start <= 7)
    await run(
      go(17.011, -14.256),
      use('shutter wheel'),
      d('shutter'),
      shot('before'),
      use('Open'),
      gear('D'),
      gear('D'),
      gear('D'),
      state({ slit: 1 }),
      shot('after'),
      use('Lock'),
      n(8),
    );
  if (start <= 8)
    await run(
      go(14.918, -11.131),
      use('transit'),
      d('scope'),
      shot('off'),
      hold('D', 26),
      hold('W', 26),
      shot('aligned'),
      use('sight'),
      n(9),
    );
  if (start <= 9)
    await run(
      bench,
      use('orrery'),
      d('orrery'),
      shot('gears'),
      gear('A'),
      gear('A'),
      gear('D'),
      gear('D'),
      gear('D'),
      state({ gear: [6, 6] }),
      shot('eclipse'),
      ['read', 'Test'],
      shot('behind', 38),
      ['done'],
      n(10),
    );
  if (start <= 10)
    await run(
      go(15.229, 2.309),
      use('Kestrel', 'west'),
      bench,
      use('Choose a wheel'),
      gear('A'),
      shot('depart', 29),
      ['done'],
      n(11),
    );

  const gong = go(-15.421, -2.532),
    cloth = go(-15.468, 2.618),
    echo = go(-2.481, 4.186),
    east = go(2.481, 4.186);
  const hear = (tag) => [['read', 'curtain'], shot('power' + tag, 42), ['done']];
  if (start <= 11) await run(go(-13.963, -0.094), shot('cabinet'), use('old sound box', 'different'), n(12));
  if (start <= 12)
    await run(
      cloth,
      use('flag'),
      gong,
      use('bell'),
      use('bell'),
      state({ brakes: [1, 2, 1, 2] }),
      echo,
      use('Listen from'),
      n(13),
    );
  if (start <= 13)
    await run(
      echo,
      ...hear(3),
      go(1.757, 0),
      use('Stop the stars'),
      echo,
      ...hear(2),
      go(4.921, 3.788),
      use('Stop the pilot'),
      east,
      ...hear(0),
      n(14),
      state({ experiments: 13, circuit: 3 }),
    );
  if (start <= 14) await run(garden, use('Kestrel'), n(15));
  if (start <= 15) await run(desk, use('Oona'), n(16));
  if (start <= 16)
    await run(
      rail,
      use('Show Oona'),
      d('rail'),
      shot('first', 31),
      ...aim(1, 1),
      use('Put the cup'),
      shot('mark'),
      use('Leave'),
      state({ firstMark: true, lessons: [[0, 1, 1]] }),
      n(17),
      refresh,
      n(17),
    );
  if (start <= 17)
    await run(
      go(-12.693, 8.471),
      use('Oona'),
      d('student'),
      shot('mirror', 22),
      use('See where'),
      shot('learned'),
      use('Look up'),
      n(18),
      state({ pool: 'caught' }),
    );
  if (start <= 18)
    await run(go(-0.593, -5.031), use('three'), d('show'), shot('preview', 31), e, e, shot('pilot'), e, n(19));
  if (start <= 19) await run(garden, use('Kestrel'), n(20));
  if (start <= 20)
    await run(
      go(2.543, -8.828),
      use('star punch'),
      d('engrave'),
      shot('mask'),
      ...aim(1, 0),
      e,
      ...aim(1, -1),
      e,
      ...aim(2, 2),
      e,
      ...aim(1, 1),
      e,
      state({ drawing: [6, 7, 9, 10] }),
      shot('engraved'),
      use('Cut'),
      n(21),
    );
  if (start <= 21)
    await run(
      go(-11.536, 2.065),
      use('horn'),
      cloth,
      use('flag'),
      go(-11.514, -2.07),
      use('tide'),
      gong,
      use('bell'),
      state({ pattern: [0, 1, 2, 3] }),
      go(-14.143, -0.886),
      use('take', 'keep'),
      n(22),
    );
  if (start <= 22) await run(bench, use('Wind for'), ...solution(), shot('release'), use('Let the clock'), n(23));
  if (start <= 23)
    await run(
      go(-15.732, -12.998),
      use('West horn'),
      e,
      go(-12.639, -12.338),
      use('East horn'),
      e,
      e,
      e,
      state({ turns: [2, 2] }),
      shot('whisper'),
      go(-13.823, -11.506),
      use('Oona'),
      n(24),
    );
  if (start <= 24)
    await run(
      rail,
      use('Give Oona'),
      e,
      e,
      state({ dress: 'missed' }),
      use('chipped'),
      ...aim(3, 1),
      e,
      shot('shard'),
      e,
      d('student'),
      e,
      e,
      state({
        dress: 'caught',
        lessons: [
          [0, 1, 1],
          [5, 3, 1],
        ],
      }),
      desk,
      use('Oona', 'trust'),
      n(25),
    );
  if (start <= 25) await run(go(1.312, -16.686), ['read', 'Brindle'], shot('retirement'), ['done'], n(26));
  const pier = go(-14.544, 7.706),
    trunk = go(3.07, 12.607),
    rack = go(10.214, 2.382);
  if (start <= 26)
    await run(
      trunk,
      ['read', 'van case'],
      shot('van-case'),
      ['done', ['wait']],
      rack,
      ['read', 'padded crate'],
      shot('crate'),
      ['done', ['museum', 'no']],
      pier,
      ['read', 'stone moorings'],
      shot('moorings'),
      ['done', ['terrace', 'yes']],
      state({ shipping: 7, inherit: 'terrace' }),
      n(27),
    );
  if (start <= 27)
    await run(
      go(5.785, 9.965),
      ['read', 'brass strips'],
      shot('brass'),
      tap('Digit3'),
      shot('door', 44),
      ['done'],
      state({ credit: 'separate' }),
      n(28),
    );
  if (start <= 28)
    await run(
      go(0, -1.91),
      use('Open the house'),
      d('show'),
      shot('premiere', 23),
      e,
      e,
      e,
      d('student'),
      shot('oona'),
      e,
      shot('home'),
      e,
      d('show'),
      state({ showPart: 2, arrival: 'caught' }),
      shot('starry', 42),
      e,
      e,
      shot('closing'),
      ['read', 'Get up'],
      n(28),
      state({ showPart: 3 }),
      shot('coda', 42),
      ['done'],
      n(29),
    );
  if (start <= 29) await run(go(-4.027, 16.426), shot('sunrise'), use('Oona'), n(30));
  if (start <= 30)
    await run(
      pier,
      shot('mooring'),
      use('water'),
      d('show'),
      e,
      e,
      shot('water'),
      e,
      state({ visits: 1 }),
      n(30),
      refresh,
      n(30),
      go(-5.536, 17.42),
      shot('van'),
      use('Ride down', 'yes'),
      state({ inside: false }),
      n(30),
    );
  if (!fixture) {
    assert.ok(last.at[0] < 30);
    assert.equal(last.mana, 152);
  }

  if (fixture === 'choices') {
    const scene = (i, patch) => ['fixture', { i, patch }];
    // Bad marks, a correct demonstration after a miss, no demonstration,
    // optional caller rescue and the solo and joint endings.
    await run(scene(2), e, e, d('focus'), back, n(2), d(undefined), refresh, n(2));
    await run(
      scene(4),
      go(2.481, 4.116),
      rat,
      go(2.481, 4.846),
      tap('KeyF'),
      shot('voles', 26),
      ['done', ['crew']],
      refresh,
      state({ ticket: 'crew' }),
      n(4),
    );
    await run(
      scene(7),
      e,
      e,
      gear('A'),
      e,
      state({ slit: 9, shutter: true }),
      back,
      refresh,
      e,
      gear('D'),
      gear('D'),
      gear('D'),
      gear('D'),
      e,
      n(8),
    );
    await run(
      scene(9),
      e,
      e,
      d('orrery'),
      gear('A'),
      again,
      state({ gear: [11, 2] }),
      back,
      rat,
      go(11.827, 0.653),
      use('back'),
      state({ gear: [9, 3] }),
    );
    await run(
      scene(10),
      use('Kestrel', 'east'),
      go(14.782, 0.653),
      use('Start with the moon'),
      state({ promise: 'east', driver: 'moon', gear: [7, 8] }),
      n(11),
    );
    await run(
      scene(12),
      go(-14.867, 0.975),
      use('Sound the brass'),
      state({ heard: true }),
      echo,
      use('Listen from'),
      n(12),
    );
    await run(
      scene(16),
      e,
      ...aim(-6, 4),
      e,
      e,
      n(17),
      state({ firstMark: false }),
      go(-12.693, 8.471),
      use('Oona'),
      e,
      e,
      state({ pool: 'missed' }),
      n(18),
    );
    await run(scene(20), e, ...aim(-4, -1), e, again, state({ drawing: [] }), back, n(20));
    await run(scene(21), e, e, go(-8.949, -0.399), use('playback', 'undo'), state({ pattern: [0] }), n(21));
    await run(scene(23, { turns: [2, 2] }), tap('KeyF', 3), ['done'], n(24));
    await run(
      scene(24),
      e,
      e,
      e,
      state({ dress: 'missed' }),
      desk,
      use('Oona', 'self'),
      state({ tutor: 'self' }),
      n(25),
    );
    const branches = [
      ['museum', rack, 'padded crate', 'self', 'solo', 'maker'],
      ['travelling', trunk, 'van case', 'pair', 'rescued', 'story'],
      ['terrace', pier, 'stone moorings', 'pair', 'together', 'separate'],
      ['museum', rack, 'padded crate', 'trust', 'strayed', 'story'],
    ];
    for (const [inherit, stance, label, tutor, arrival, credit] of branches) {
      const lessons =
        arrival === 'together'
          ? [
              [0, 1, 1],
              [5, 3, 1],
            ]
          : [[0, 1, 1]];
      const id = inherit === 'museum' ? 8 : inherit === 'travelling' ? 10 : 11;
      await run(
        scene(26, { lessons, tutor }),
        stance,
        use(label, inherit, 'yes'),
        n(27),
        refresh,
        go(5.785, 9.965),
        use('brass', credit),
        n(28),
        go(0, -1.91),
        use('Open the house'),
        e,
        e,
        e,
        back,
        refresh,
        state({ showPart: 1, inherit, credit, tutor }),
        use('next cue'),
      );
      if (tutor !== 'self') await run(d('student'), e, e);
      if (arrival === 'rescued')
        await run(back, refresh, state({ showPart: 1, arrival: 'strayed' }), use('next cue'));
      if (arrival === 'rescued' || arrival === 'solo') await run(d('rail'), ...aim(...track(id).end), e, e);
      await run(
        state({ showPart: 2, arrival }),
        back,
        refresh,
        use('next cue'),
        d('show'),
        e,
        e,
        e,
        n(29),
        go(-4.027, 16.426),
        use('Oona'),
        n(30),
      );
      const reprise = inherit === 'museum' ? go(2.543, -8.828) : stance;
      await run(
        reprise,
        shot(inherit + '-' + arrival),
        e,
        d('show'),
        e,
        e,
        shot(inherit + '-lights'),
        e,
        state({ visits: 1, arrival }),
        n(30),
      );
      console.log(inherit, tutor, '→', arrival);
    }
  }
  assert.deepEqual(errors, []);
  console.log('Verified on foot', JSON.stringify(last));
} finally {
  await browser.close();
}
