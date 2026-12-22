import { launch, url, manualTime } from './browser.mjs';
import assert from 'node:assert/strict';
import { uphill } from '../../static/haven-cat/orchard-pass.js';
const show = !!process.env.ORCHARD_SHOTS;
const fixtured = process.env.ORCHARD_SCENE;
const wide = +process.env.ORCHARD_WIDTH || 1092;
const b = await launch();
const errors = [];
try {
  const p = await b.newPage({ viewport: { width: wide, height: wide < 690 ? 860 : 692 } });
  await manualTime(p);
  p.on('pageerror', (e) => {
    console.error(e);
    errors.push(e);
  });
  p.on('console', (e) => {
    if (['error'].includes(e.type())) console.log(e.type(), e.text().slice(0, 1024));
  });
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await p.keyboard.press('KeyH');
  await p.keyboard.press('KeyH');
  await p.evaluate(
    async ({ fixture, episode }) => {
      const { P, story, flags, startQuest, continuation: cont, cam, dialog } = __game;
      const { readBook } = await import('./after-state.js');
      const { advance } = await import('./hud.js');
      const { arrive } = await import('./annex-floor.js');
      const { annexFloor } = await import('./annex-space.js');
      const { renderer } = await import('./engine.js');
      let frames = 0;
      const step = (n = 2, show = false) => {
        frames += n;
        __game.step(n, 1 / 45, show);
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
      const where = () => {
        const a = annexFloor(),
          p = P.pos;
        return {
          n: story.book.routes.orchard?.step ?? -1,
          d: a?.id ?? -1,
          xyz: [p.x - (a?.left ?? 0), p.y, p.z - (a?.top ?? 0)].map((q) => +q.toFixed(3)),
          form: P.form,
          near: __game.near,
          line: dialog.open ? (dialog.options?.map((t) => t[0]) ?? dialog.lines?.[dialog.index]) : null,
          walked: Math.round(__game.travel()),
          s: Math.round(frames / 45),
          geo: renderer.info.memory.geometries,
        };
      };
      function done(answer) {
        let count = 0;
        while (dialog.open && count++ < 120) {
          if (!dialog.options) advance();
          else if (answer) {
            const q = dialog.options.findIndex((option) => option[0] === answer);
            if (q < 0) throw Error('Unexpected choice ' + answer + ' at ' + JSON.stringify(where()));
            press('Digit' + (q + 1));
            answer = undefined;
          } else break;
        }
        if (answer) throw Error('Missing question for ' + answer + ' at ' + JSON.stringify(where()));
        step(4);
      }
      function walk(x, z, tolerance = 0.149, manual = false) {
        const a = annexFloor();
        if (!a) throw Error('No hill ' + JSON.stringify(where()));
        const targetX = a.left + x,
          targetZ = a.top + z;
        const plan = manual ? [[targetX, targetZ]] : a.planWalk(targetX, targetZ, P.pos, P.form);
        if (!plan.length) throw Error('Unreachable walk ' + x + ' ' + z + ' at ' + JSON.stringify(where()));
        if (Math.hypot(...[targetX - plan.at(-1)[0], targetZ - plan.at(-1)[1]]) < 0.38)
          plan[plan.length - 1] = [targetX, targetZ];
        let ticks = 0;
        for (const [tx, tz] of plan) {
          const near = tx === targetX && tz === targetZ ? tolerance : 0.144;
          let last = Infinity,
            bad = 0;
          for (; ticks < 4700; ticks++) {
            const dx = P.pos.x - tx,
              dz = P.pos.z - tz;
            const delta = Math.hypot(dx, dz);
            if (delta < near) break;
            if (bad >= 77) break;
            bad = delta + 0.001 < last ? 0 : bad + 1;
            last = delta;
            cam.yaw = Math.atan2(dx, dz);
            key('KeyW');
            step(1);
            if (dialog.open) {
              key('KeyW', false);
              done();
              if (dialog.open) return;
            }
          }
          if (bad >= 77 || ticks >= 4700)
            throw Error(
              'Stalled heading to ' +
                x +
                ' ' +
                z +
                ' at ' +
                [tx - a.left, tz - a.top] +
                ' via ' +
                JSON.stringify(plan) +
                ' from ' +
                JSON.stringify(where()),
            );
        }
        key('KeyW', false);
        step(9);
      }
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
      story.book = readBook({ focus: 'windows', routes: { windows: { episode } } });
      cont.sync();
      arrive({ P, clear() {} }, -3.88, 44.1, 2.804, 0);
      step(11);
      window.check = (command) => {
        const [op, v, f, t] = command;
        try {
          if (op === 'go') walk(v, f, t);
          else if (op === 'swim') walk(v, f, t, true);
          else if (op === 'wet' && (!P.inWater || !P.swimming)) throw Error('Expected to be swimming');
          else if (op === 'scope') {
            const state = story.book.routes.orchard;
            for (const [name, value] of Object.entries(v)) {
              const actual = name.startsWith('work.') ? state.work[name.slice(5)] : state[name];
              if (actual !== value) throw Error(name + ' was ' + actual + ' instead of ' + value);
            }
          } else if (op === 'tap') {
            press(v);
            step(f ?? 28);
          } else if (op === 'done') done(v);
          else if (op === 'use' || op === 'look') {
            if (!__game.near || !__game.near.includes(v)) throw Error('Wanted ' + v);
            press('KeyE');
            if (op === 'use') done(f);
          } else if (op === 'shot') step(43, true);
          else if (op === 'n' && story.book.routes.orchard?.step !== v) throw Error('Expected chapter ' + v);
          else if (op === 'refresh') {
            story.book = readBook(JSON.parse(JSON.stringify(story.book)));
            cont.sync();
            step(6);
          }
          return where();
        } catch (e) {
          throw Error(e.message + ' for ' + JSON.stringify(command) + ' at ' + JSON.stringify(where()));
        }
      };
      if (fixture) {
        const { scenes } = await import('./dev-orchard.js');
        window.rehearse = ({ i, patch }) => {
          const data = { ...scenes[i].data, ...patch };
          story.book = readBook({ focus: 'orchard', routes: { windows: { episode }, orchard: data } });
          cont.sync();
          step(9);
        };
        if (fixture !== 'choices') window.rehearse({ i: Number(fixture) });
      }
    },
    { fixture: fixtured, episode: Number(process.env.ORCHARD_START) || 56 },
  );
  const shot = (label) => ['shot', label],
    go = (x, z, d) => ['go', x, z, d],
    use = (s, id) => ['use', s, id],
    done = (id) => ['done', id],
    look = (s) => ['look', s];
  const rat = ['tap', 'KeyT', 35],
    call = ['tap', 'KeyF', 4],
    refresh = ['refresh'];
  const run = async (...commands) => {
    for (const command of commands) {
      if (command[0] === 'shot' && !show) continue;
      const result = await p.evaluate((cmd) => window.check(cmd), command);
      console.log(JSON.stringify(command), JSON.stringify(result));
      if (command[0] === 'shot') await p.screenshot({ path: 'story-' + command[1] + '.jpg', quality: 91 });
    }
  };
  if (!fixtured) {
    await run(
      shot('crate'),
      use('apple crate', 'ride'),
      shot('lift'),
      go(11.505, 38.513),
      look('Anise'),
      shot('jay'),
      done(),
      go(11.92, 35.678),
      use('footboard'),
      shot('plate'),
      rat,
      go(12.566, 35.282),
      use('strap'),
      ['n', 1],
      refresh,
      rat,
      go(14.497, 17.176),
      look('Plover'),
      shot('button'),
      done('old'),
      go(18.087, 16.062),
      use('jug'),
      go(16, 15.103),
      shot('press'),
      use('plate'),
      use('new juice'),
      rat,
      go(15.433, 14.996),
      use('under the table'),
      go(14.594, 16.851),
      use('Plover'),
      ['n', 2],
    );
    await run(
      rat,
      go(31.721, 32.888),
      look('Hob'),
      shot('hob'),
      done(),
      go(44.152, 34.481),
      use('Plover'),
      go(45.69, 35.179),
      use('right'),
      go(44.34, 35.163),
      use('left'),
      rat,
      use('left'),
      go(45.69, 35.179),
      use('right'),
      rat,
      go(31.6, 33),
      use('Hob'),
      ['n', 3],
      go(28, 3.21),
      use('Saddle'),
      shot('saddle'),
      go(29.648, 37.468),
      use('Plover'),
      go(28, 36.423),
      use('traces'),
      go(28, 25.263),
      shot('cart'),
      go(11, 24.537),
      go(29.417, 37.622),
      use('Plover'),
      ['n', 4],
      go(28, 44.545),
      use('Windfall'),
    );
    await run(
      go(35.933, 11.795),
      use('Anise'),
      go(33, 9.643),
      use('buds'),
      rat,
      use('root stamp'),
      go(37, 9.633),
      use('root stamp'),
      rat,
      use('buds'),
      go(35.72, 11.776),
      use('Anise'),
      ['n', 5],
      go(8.535, 10.73),
      use('Anise'),
      go(7.508, 10.848),
      use('last pip'),
      go(26.377, 30.116),
      use('Nestle'),
      refresh,
      go(8.639, 10.479),
      use('Anise', 'frost'),
      ['n', 6],
      shot('winter'),
    );
  }
  if (!fixtured || fixtured === '6') {
    if (!fixtured) await run(go(3.377, 20.028), use('Lark Bank'), go(12.848, 33.348));
    await run(
      look('Anise'),
      shot('glass'),
      done(),
      go(14.644, 34.621),
      use('Nightcap'),
      go(12.221, 34.597),
      use('cradle'),
      use('cradle'),
      use('cradle'),
      go(12.919, 34.642),
      shot('vice'),
      use('Bind the two cuts'),
      ['n', 7],
      go(32, 44.732),
      use('Millrace'),
    );
    await run(
      go(13.073, 15.74),
      look('Mica'),
      shot('mica'),
      done(),
      go(33.89, 9.137),
      use('husks'),
      go(10.69, 15.196),
      use('mouth'),
      go(29.208, 9.187),
      rat,
      use('Drop'),
      go(10.723, 15.217),
      use('mouth'),
      go(13.407, 15.581),
      use('Mica', 'keep'),
      ['n', 8],
    );
    await run(
      rat,
      go(30.317, 10.587),
      use('Mica', 'bet'),
      go(27.578, 9.062),
      shot('gates'),
      use('Lift'),
      go(32.463, 9.034),
      use('Lift'),
      go(30.281, 10.553),
      use('Mica'),
      ['n', 9],
      go(38, 44.433),
      use('Lark Bank'),
    );
    await run(
      go(21.944, 22.152),
      look('Velvet'),
      shot('velvet'),
      done(),
      go(21.069, 21.259),
      call,
      done(),
      go(19.617, 21.257),
      use('Tap'),
      use('Score'),
      go(22.442, 21.273),
      use('Tap'),
      use('Score'),
      go(21.854, 22.056),
      use('Velvet', 'stay'),
      ['n', 10],
    );
    await run(
      go(37.015, 20.054),
      use('Mica'),
      go(39, 18.871),
      use('Breathe'),
      go(40.351, 19.46),
      use('Lift'),
      go(39, 18.942),
      use('Breathe'),
      go(11.611, 12.25),
      shot('bank'),
      use('web'),
      go(37.371, 19.949),
      use('Mica', 'cut'),
      ['n', 11],
    );
    await run(
      go(28, 3.362),
      use('Saddle'),
      go(42.58, 8.984),
      use('Plover'),
      go(31.259, 11.15),
      use('Bet'),
      go(3.712, 33.657),
      use('Join the flowers'),
      go(42.58, 9.036),
      use('Plover', 'spring'),
      ['n', 12],
      shot('spring'),
    );
  }
  if (!fixtured || fixtured === '12') {
    if (fixtured)
      await run(
        use('Plover'),
        go(53, 21),
        use('Windfall'),
        go(32.149, 15.975),
        use('cuff'),
        go(3, 20),
        use('Lark Bank'),
      );
    else await run(go(31.139, 10.893), use('cuff'), go(3, 32), use('Lark Bank'));
    await run(
      go(30.238, 12.93),
      use('cuff'),
      go(12.605, 35.404),
      use('Plover'),
      ['n', 13],
      go(31.12, 12.591),
      use('Nightcap'),
      shot('pollen'),
      go(53, 21),
      use('Windfall'),
      go(39.416, 13.27),
      use('Anise'),
      go(37, 15.788),
      use('Nightcap'),
    );
    await run(
      go(33, 15.647),
      use('Russet'),
      go(41, 15.72),
      use('Russet'),
      go(37, 9.81),
      use('Draw'),
      rat,
      go(41, 9.813),
      use('Tuck'),
      rat,
      go(39.747, 13.27),
      use('Anise', 'tie'),
      ['n', 14],
    );
    await run(
      go(35.845, 12.612),
      use('Plover'),
      go(37, 15.778),
      use('Feel'),
      go(41, 15.793),
      use('Feel'),
      go(41, 9.742),
      use('Feel'),
      go(39.799, 7.93),
      use('wax'),
      go(39.027, 7.997),
      use('Exchange'),
      go(38.22, 7.964),
      use('wax'),
      go(35.85, 12.449),
      use('Plover', 'keep'),
      ['n', 15],
    );
    await run(
      go(28, 3),
      use('Saddle'),
      go(27.148, 35.886),
      use('Velvet'),
      go(28.058, 26.844),
      use('copper'),
      go(27.346, 26.243),
      use('Haul'),
      rat,
      use('Ease'),
      rat,
      go(27.021, 35.408),
      use('Velvet', 'plant'),
      ['n', 16],
      shot('trellis'),
    );
    await run(
      go(53, 32),
      use('Millrace'),
      go(14.098, 38.137),
      use('Mica'),
      go(13.416, 36.284),
      use('bottle'),
      go(14.19, 38.191),
      use('Mica', 'frost'),
      ['n', 17],
    );
    await run(
      go(3, 26),
      use('Windfall'),
      go(31.619, 33.012),
      use('Hob'),
      go(30.511, 31.454),
      use('place'),
      use('place'),
      use('place'),
      go(32.159, 31.521),
      use('place'),
      use('place'),
      shot('plates'),
      go(31.559, 32.97),
      use('Hob', 'picnic'),
      ['n', 18],
      shot('orchard'),
    );
  }
  if (!fixtured || fixtured === '18') {
    if (!fixtured) await run(go(17.157, 16.511));
    await run(
      use('Anise'),
      go(18.401, 16.078),
      use('knife'),
      go(13.992, 19.069),
      use('Cut'),
      go(15.445, 19.12),
      use('Cut'),
      go(16.733, 19.2),
      use('Cut'),
      go(17.992, 19.083),
      use('Cut'),
      go(17.09, 16.69),
      use('Anise', 'open'),
      ['n', 19],
    );
    await run(
      go(38.462, 16.461),
      use('Anise'),
      go(39.518, 15.208),
      use('bites'),
      go(36.009, 14.466),
      use('Shake'),
      go(34.042, 15.314),
      use('jays'),
      go(35.838, 14.254),
      use('Shake'),
      shot('grubs'),
      go(38.268, 16.701),
      use('Anise', 'share'),
      ['n', 20],
      go(28, 3),
      use('Saddle'),
    );
    await run(
      go(29.954, 36.63),
      use('Plover'),
      go(27.031, 36.433),
      use('brass'),
      use('brass'),
      go(28.916, 36.433),
      use('wooden'),
      use('wooden'),
      go(28.097, 37.091),
      use('seat'),
      use('seat'),
      go(28, 34.645),
      use('handles'),
      go(28, 35.986),
      use('sack'),
      shot('sack'),
      go(28, 34.787),
      use('handles'),
      go(29.917, 36.543),
      use('Plover'),
      ['n', 21],
    );
    await run(
      go(28, 36.253),
      use('traces'),
      go(28, 30.517),
      go(28, 27.939),
      go(28.731, 26.927),
      shot('brake'),
      use('Fold'),
      go(28, 25.301),
      go(28, 23.247),
      go(28, 20.622),
      go(28, 17.871),
      ['n', 22],
      go(29.306, 26.077),
      use('Mica'),
      go(26.673, 25.718),
      use('Slide'),
      use('Slide'),
      go(25.633, 25.78),
      use('stone'),
      use('stone'),
      use('stone'),
      go(27.357, 25.13),
      use('support', 'prop'),
      ['n', 23],
    );
    await run(
      go(53, 32),
      use('Millrace'),
      go(40.023, 18.788),
      use('Mica'),
      go(13.409, 35.964),
      use('Tip'),
      go(14.882, 35.969),
      rat,
      use('mouthful'),
      use('mouthful'),
      use('mouthful'),
      use('mouthful'),
      rat,
      go(39.91, 18.636),
      use('Mica', 'reeds'),
      ['n', 24],
      shot('dry'),
    );
  }
  if (!fixtured || fixtured === '24') {
    if (!fixtured) await run(go(25.92, 26.329));
    await run(use('Mica'), go(26.866, 26.531), use('rope'), go(28, 26.891), shot('pond'));
    await p.evaluate(() => {
      const { P, cam, step } = __game;
      cam.yaw = Math.PI;
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
      for (let j = 0; j < 160 && P.pos.z < 24.68; j++) {
        cam.yaw = Math.PI;
        step(1, 1 / 45, false);
      }
      document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true }));
      step(9, 1 / 45, false);
    });
    await run(['here'], shot('landing'), use('Draw'), use('Draw'), call, done());
    await p.evaluate(() => {
      const { P, cam, step } = __game;
      cam.yaw = 0;
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
      for (let j = 0; j < 160 && P.pos.z > 23.409; j++) {
        cam.yaw = 0;
        step(1, 1 / 45, false);
      }
      document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', bubbles: true }));
      step(9, 1 / 45, false);
    });
    await run(
      go(27.712, 25.896),
      use('lid'),
      ['n', 25],
      go(30.311, 10.731),
      use('Mica'),
      go(27.576, 9.149),
      rat,
      use('Drop'),
      rat,
      go(47.872, 35.427),
      use('roots'),
      go(38, 45),
      use('Lark Bank'),
      go(28.96, 14.521),
      use('roots'),
      go(32, 45),
      use('Millrace'),
      go(30.325, 10.8),
      use('Mica', 'mark'),
      ['n', 26],
      go(38, 45),
      use('Lark Bank'),
    );
    await run(
      go(12.421, 33.571),
      use('Velvet'),
      go(13.217, 32.17),
      shot('wings'),
      use('Turn'),
      go(14.294, 26.658),
      use('Turn'),
      go(22.749, 24.891),
      use('Turn'),
      go(26.217, 19.453),
      use('Turn'),
      go(27.789, 15.852),
      use('Turn'),
      go(30.102, 13.486),
      shot('moth'),
      use('last flower'),
      go(12.572, 33.828),
      use('Velvet', 'leave'),
      ['n', 27],
      go(53, 21),
      use('Windfall'),
    );
    await run(
      go(27.636, 31.388),
      use('Anise'),
      go(26.232, 31.307),
      use('Roll'),
      go(27.285, 29.523),
      use('Roll'),
      rat,
      go(26.934, 30.679),
      use('spoon'),
      rat,
      go(27.865, 31.191),
      use('Anise', 'house'),
      ['n', 28],
      shot('plant'),
      go(28, 3),
      use('Saddle'),
    );
    await run(
      go(25.685, 39.105),
      use('Hob'),
      go(26.886, 36.477),
      use('plank'),
      go(28.21, 36.515),
      use('plank'),
      go(29.274, 36.569),
      use('plank'),
      use('plank'),
      shot('deal'),
      go(27.734, 34.606),
      use('bell', 'yes'),
      ['n', 29],
      go(31.186, 10.912),
      use('Press'),
      go(3, 32),
      use('Lark Bank'),
    );
    await run(
      go(30.247, 12.963),
      use('Press'),
      go(39.829, 35.474),
      use('Anise'),
      go(40.835, 35.775),
      use('Count'),
      use('Count'),
      go(39.527, 35.9),
      use('Anise', 'fruit'),
      ['n', 30],
      shot('crop'),
    );
  }
  if (!fixtured || fixtured === '30') {
    if (!fixtured) await run(go(53, 21), use('Windfall'), go(31.724, 32.751));
    await run(
      use('Hob'),
      go(43.528, 35.856),
      use('buds'),
      rat,
      use('label'),
      go(46.544, 35.733),
      use('label'),
      rat,
      use('buds'),
      go(45.486, 39.565),
      use('Join'),
      go(31.498, 32.802),
      use('Hob', 'sign'),
      ['n', 31],
      go(28, 3),
      use('Saddle'),
    );
    await run(
      go(27.057, 37.542),
      use('Mica'),
      shot('rain'),
      go(28.027, 21.437),
      use('cork'),
      go(27.892, 25.432),
      use('water'),
      rat,
      use('water'),
      rat,
      go(26.536, 26.873),
      use('basket'),
      go(27.042, 37.436),
      use('Mica', 'ready'),
      ['n', 32],
    );
    await run(
      go(28.628, 38.216),
      use('Hob'),
      go(29.187, 29.973),
      use('marks'),
      call,
      done(),
      use('Set the stone'),
      go(28.762, 38.214),
      use('Hob', 'build'),
      ['n', 33],
      go(29.037, 37.158),
      use('Hob'),
      go(28, 36.145),
      use('strap'),
      go(28, 30.514),
      shot('ride'),
      go(28, 27.942),
      go(28, 25.238),
      go(28, 23.158),
      go(28, 20.454),
      go(28, 17.821),
      go(28, 9.434),
      shot('well'),
      use('release'),
      go(42.822, 8.843),
      look('Hob'),
      shot('view'),
      done(),
      ['n', 34],
    );
    await run(
      go(28, 45),
      use('Windfall'),
      go(27.548, 31.383),
      use('Anise'),
      go(25.737, 30.707),
      use('second apple', 'offer'),
      done('stay'),
      ['n', 35],
      refresh,
      go(30.345, 32.867),
      shot('late'),
      use('dry year', 'yes'),
      go(12, 42.011),
      use('Ride down', 'ride'),
    );
  }
  if (fixtured === '35') {
    await run(
      go(28, 45),
      use('Windfall'),
      go(15.875, 20.151),
      look('picnic bell'),
      shot('party'),
      done(),
      refresh,
      ['scope', { company: 1 }],
      go(16.364, 19.226),
      use('extra saucer'),
      shot('biscuit'),
      ['scope', { company: 2 }],
      go(17.965, 18.629),
      use('Plover'),
      go(16.762, 17.804),
      use('Mica'),
      go(15.387, 17.721),
      use('Anise'),
      go(14.384, 18.724),
      use('Hob'),
      go(15.386, 19.027),
      use('Velvet'),
      go(30.326, 32.849),
      use('dry year', 'yes'),
      ['scope', { company: 0 }],
    );
  }
  if (fixtured === 'choices') {
    const load = (i, patch = {}) => p.evaluate((data) => window.rehearse(data), { i, patch });
    const swim = (x, z, d) => ['swim', x, z, d];
    const scope = (state) => ['scope', state];
    // The alternate underwater solution bypasses both the rope and crew.
    await load(24, { credit: 2, spring: 1 });
    await run(
      use('Mica'),
      go(28, 26.68),
      swim(28, 28.72),
      swim(27.36, 29.19),
      ['wet'],
      shot('water'),
      use('heavy cork'),
      scope({ 'work.open': 1 }),
      rat,
      swim(28.618, 29.25),
      ['wet'],
      shot('silk'),
      use('fine line'),
      scope({ 'work.open': 3, spring: 7 }),
      swim(28.585, 33.93),
      rat,
      go(27.785, 25.873),
      use('lid'),
      ['n', 25],
    );
    // Real crossings, including an old, uncut branch and a passenger brake.
    for (let route = 0; route < 3; route++) {
      await load(33, { path: route + 1, cut: 3, bridge: route + 1 });
      await run(use('Hob'), go(28, 36.145), use('strap'));
      for (let i = 0; i < 6; i++) {
        if (i === 2 && route === 1)
          await run(go(27.334, 27.59), use('Double'), call, done(), scope({ 'work.open': 2 }));
        await run(go(...uphill[route][i]));
        if (i === 1 || i === 3) await run(shot('pass' + route + '-' + i));
        if (i === 3) await run(refresh);
      }
      await run(
        scope({ 'work.proof': 1 << route }),
        go(28, 9.441),
        use('release'),
        go(42.822, 8.843),
        use('Hob'),
        ['n', 34],
      );
    }
  }
  if (fixtured) await run(['here'], shot('file' + fixtured));
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
