// Take the school to Apricot Pier and bring back the picture. SHORE_TRACE=1
// records positions and actions in the browser, in metres local to the bay.
// SHORE_REVERSE=1 takes Minnow first, shares lunch before the third
// investigation and uses the ebb-tide steps on the far side of the ferry.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import { pilot } from './shore-pilot.mjs';
import { readThread } from '../../static/haven-cat/shore-state.js';
const source = {
  ...dawn,
  edition: 4,
  book: {
    phase: 5,
    focus: 'shore',
    routes: {
      windows: {
        episode: 41,
        stage: 0,
        seed: 17,
        decisions: {
          bookOrder: 'appeal',
          pudding: true,
          fundRide: true,
          seaVote: true,
          replacement: 'split',
          tuckJob: 'child',
        },
      },
      shore: {},
    },
  },
};
const early = process.env.SHORE_REVERSE === '1';
const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 606 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await manualTime(p);
  await p.addInitScript((seed) => {
    if (!localStorage.length) localStorage.setItem('haven-cat.lights.v2', JSON.stringify(seed));
    const wave = { start: 0, stop: 0, feet: {} };
    window.waves = wave;
    for (const k of ['start', 'stop']) {
      const original = AudioBufferSourceNode.prototype[k];
      AudioBufferSourceNode.prototype[k] = function (...args) {
        if (this.loop && Math.abs(this.buffer?.duration - 8.1) < 0.002) wave[k]++;
        return original.call(this, ...args);
      };
    }
  }, source);
  const ready = async () => {
    await p.waitForFunction(() => !!window.__game, null, { timeout: 90000 });
    await p.evaluate(pilot);
  };
  const step = async (label, fn) => {
    try {
      await p.evaluate(fn);
    } catch (e) {
      console.error('At', label, await p.evaluate(() => spot()));
      throw e;
    }
    if (process.env.SHORE_TRACE) console.log(label, await p.evaluate(() => spot()));
    assert.deepEqual(errors, []);
  };
  const audit = async () => {
    const stored = await p.evaluate(() => snapshot());
    const raw = stored.book.routes.shore;
    assert.deepEqual(readThread(raw), raw);
    return stored;
  };
  await p.goto(url);
  await ready();
  await p.keyboard.press('a');
  await step('Telegraph', () => {
    hero.pos.set(25.143, 0, 21.684);
    hero.onGround = true;
    hero.yaw = 1.863;
    hero.vel.set(0, 0, 0);
    wait(25);
    use('Open the picnic basket', 'later');
    ensure(!s.met && !s.away, 'Should still be in the courtyard');
    use('Open the picnic basket', 'ride');
    ensure(s.away && s.hello && s.ran && s.vote && s.order === 'appeal' && bay, 'Missing a choice at the seaside');
    const foot = bay.foot;
    bay.foot = (p) => {
      const material = foot(p);
      waves.feet[material] = (waves.feet[material] ?? 0) + 1;
      return material;
    };
    wait(18);
  });
  await p.waitForTimeout(123);
  if (early)
    await step('First guess', () => {
      follow('camera');
      use('paper', 'run');
      ensure(s.found && s.bet === 'run' && s.tide === 1);
      wait(82);
    });
  else
    await step('Apricot Pier', () => {
      follow('camera');
      use('paper', 'copies');
      ensure(s.found && s.bet === 'copies' && s.tide === 1);
      wait(82);
    });
  await audit();
  async function tuck() {
    await step('A bite of sun', () => {
      walk(80.31, 5.847);
      use('Tuck');
      walk(81.64, 5.217);
      use('frame');
      use('sketch');
      ensure(s.angles === 1);
    });
    await step('Whale Point', () => {
      follow('whale');
      move(44, 35.74, false, 12);
      use('frame');
      use('sketch');
      ensure(!(s.angles & 2), 'A whale is missing its tail');
    });
    await step('Old Ferry', () => {
      follow('whale');
      move(43.259, 22.717, true, 7);
      if (hero.swimming) leap(43.259, 21.931);
      steps(
        [
          [43.259, 21.336],
          [42.04, 20.55],
          [41.62, 19.446],
          [41.249, 19.633],
        ],
        false,
        7,
      );
      ensure(hero.onGround, 'Board the near landing');
      for (const [x, z] of [
        [40.931, 19.002],
        [40.886, 17.871],
        [40.76, 16.502],
        [41.064, 15.165],
        [41.433, 13.959],
        [41.711, 12.946],
        [41.902, 11.842],
      ])
        leap(x, z);
      if (hero.swimming) {
        move(43.196, 13.176, true, 7);
        move(43.196, 12.792, false, 6);
        leap(43.196, 11.969);
      }
      move(42.063, 11.118, false, 8);
      if (s.tide === 2 && hero.swimming) {
        move(41.864, 5.961, true, 12);
        move(42.656, 6.077, false, 6);
        move(42.656, 10.377, true, 14);
        move(42.066, 11.11, false, 8);
      }
      use('counterweight');
      tap('KeyF');
      finish();
      wait(253);
      ensure(s.whale === 2);
      form('rat');
      steps(
        [
          [42.469, 12.183],
          [43.934, 12.147],
          [43.934, 11.551],
        ],
        false,
        7,
      );
      use('red loop');
      ensure(s.whale === 3);
    });
    await step('Whale served whole', () => {
      move(43.934, 12.265, false, 8);
      form('cat');
      move(44.957, 12.267, false, 8);
      move(45.019, 26.41, true, 18);
      follow('whale');
      move(44, 35.74, false, 10);
      use('frame');
      use('sketch');
      ensure(s.angles === 3);
    });
    await step('Lighthouse tea', () => {
      follow('tea');
      move(19.155, 31.388, false, 6);
      form('rat');
      move(19.155, 30.244, false, 7);
      use('frame');
      use('sketch');
      ensure(s.angles === 7 && s.tuck === 3);
      move(19.155, 31.388, false, 6);
      form('cat');
      follow('menu');
      use('Tuck', 'dig');
      ensure(s.tuck === 4);
    });
    await audit();
  }
  async function gilly() {
    await step('Rock pools', () => {
      follow('shell');
      use('Gilly', 'two');
      walk(25.044, 24.761);
      use('register');
      walk(23.819, 22.416);
      use('Watch');
      walk(28.632, 22.674);
      use('Watch');
      ensure(s.markings === 5);
      walk(26.15, 15.421);
      form('rat');
      move(26.161, 16.88, false, 5);
      use('grate');
      wait(63);
      move(26.155, 15.378, false, 6);
      form('cat');
      ensure(s.loose && s.gilly === 2);
    });
    await step('Shell exchange', () => {
      for (const [x, z] of [
        [21.868, 22.404],
        [21.868, 22.404],
        [30.665, 22.607],
        [30.665, 22.607],
        [27.411, 17.508],
      ]) {
        if (Math.hypot(x - bay.x, z - bay.z) > 0.31) walk(x, z);
        use('paddle');
        wait(204);
        use('Look away');
      }
      ensure(s.crabs === 5);
      walk(26.768, 24.781);
      use('Gilly');
      walk(23.819, 22.416);
      use('Watch');
      walk(28.632, 22.674);
      use('Watch');
      walk(26.768, 24.781);
      use('Gilly', 'white');
      ensure(s.gilly === 4 && s.tide === 1);
    });
    await audit();
  }
  async function minnow() {
    await step('Sun Rooms', () => {
      follow('light');
      use('Minnow');
      walk(130.948, 30.569);
      form('rat');
      move(132.071, 30.569, false, 8);
      use('peg');
      move(133.146, 30.569, false, 8);
      form('cat');
      for (const [x, z, n, label] of [
        [133.933, 31.472, 2, 'Slide'],
        [140.127, 31.431, 2, 'Raise'],
        [140.672, 35.577, 3, 'silk'],
      ]) {
        walk(x, z);
        for (let i = 0; i < n; i++) use(label);
      }
      walk(137.192, 36.386);
      use('Expose');
      ensure(s.minnow === 2 && s.peg);
    });
    await step('Seven plates', () => {
      walk(120.115, 31.262);
      for (const [i, j] of [
        [0, 2],
        [1, 4],
        [2, 4],
        [3, 5],
        [4, 6],
        [5, 6],
      ]) {
        move(120.115 + i * 0.843, 31.262, false, 6);
        use('Lift');
        move(120.115 + j * 0.843, 31.262, false, 6);
        use('Exchange');
      }
      ensure(s.panes.every((v, i) => v === i));
    });
    await step('A very long ferry', () => {
      walk(124.412, 34.591);
      use('release');
      wait(184);
      use('step away');
      ensure(s.minnow === 2, 'The first exposure should fail');
      for (const [x, label, n] of [
        [120.938, 'reverse the ferry', 1],
        [122.072, 'wind the ferry', 3],
        [123.2, 'reverse the slit', 1],
        [124.402, 'release', 1],
      ]) {
        move(x, 34.61, false, 6);
        for (let i = 0; i < n; i++) use(label);
      }
      wait(211);
      finish();
      wait(134);
      ensure(s.minnow === 3);
      walk(124.921, 35.512);
      use('Minnow', 'wait');
      ensure(s.minnow === 4);
    });
  }
  if (early) {
    await minnow();
    await gilly();
    await step('Tea with three', () => {
      follow('noon');
      use('Kite', 'tea');
      wait(225);
      ensure(s.tide === 2 && s.lunch && s.tuck === 0, 'Missing the early picnic');
      follow('gull');
    });
    await tuck();
  } else {
    await tuck();
    await gilly();
    await minnow();
  }
  await step('Lunch', () => {
    follow('noon');
    use('Kite', 'tea', 'Gilly');
    wait(383);
    ensure(s.tide === 3 && s.sandwich === 'Gilly' && Math.abs(bay.level.value - 0.374) < 0.004);
    ensure(waves.start === 3 && !waves.stop && waves.feet.grass && waves.feet.wood, 'Missing beach sounds');
  });
  await audit();
  await step('The Daymark', () => {
    follow('light');
    move(9.021, 12.71, false, 9);
    const stairs = Array.from({ length: 22 }, (_, j) => {
      const u = (2.5 * Math.PI * (j + 1)) / 22;
      return [9 + 2.65 * Math.sin(u), 10 + 2.65 * Math.cos(u)];
    });
    steps(stairs);
    move(10.66, 9.75, false, 12);
    ensure(Math.abs(bay.y - 8.037) < 0.036);
    use('Iris', 'work');
    move(8.078, 8.952, false, 8);
    use('chart');
    ensure(s.weekend === 'work' && game.goal.id === 'shore.launch');
  });
  const switchFile = async (slot) => {
    await p.keyboard.press('p');
    await p.locator('[data-slot="' + slot + '"] button.sf-main').click();
    await p.evaluate(() => wait(18));
  };
  await switchFile(1);
  await step('Home in another file', () => {
    ensure(!bay && game.story.slot === 1 && !lens.device && waves.start === waves.stop, 'Leaked controls or surf');
  });
  await switchFile(0);
  await step('Returning above the clouds', () => {
    ensure(game.story.slot === 0 && s.iris === 1 && bay.y > 8 && game.near?.includes('chart'));
    follow('launch');
    use('Tuck', 'pal');
    move(60.649, 12.732, false, 8);
    use('Board', 'go');
    key('KeyW');
    key('ShiftLeft');
    wait(96);
    key('KeyW', false);
    key('ShiftLeft', false);
    tap('Space');
    wait(30);
    ensure(s.course && bay.helm.out && s.player === 'Tuck' && waves.start > waves.stop);
  });
  const reload = async () => {
    const before = (await audit()).book.routes.shore;
    await p.reload();
    await ready();
    await p.keyboard.press('a');
    const after = await p.evaluate(() => game.story.book.routes.shore);
    // Let the spring camera find its angle again. The animal itself
    // should still be at the same foothold, with all evidence intact.
    const location = (stamp) => ({ ...stamp, landing: stamp.landing?.slice(0, 4) ?? null });
    assert.deepEqual(location(after), location(before));
  };
  await reload();
  await step('A sail to Bottle Rock', () => {
    ensure(bay.helm.out && s.course && Math.abs(bay.x - s.course[0]) < 1, 'Missing boat on reload');
    tie(1);
    follow('bottle');
    use('tickets');
    wait(105);
    walk(21.325, -17.777);
    ensure(s.bottle === 1);
  });
  await step('The projection booth', () => {
    for (const [x, z] of [
      [21.365, -16.433],
      [21.516, -15.029],
      [21.297, -13.741],
      [21.429, -12.243],
    ])
      leap(x, z);
    form('rat');
    move(24.213, -12.253, false, 14);
    form('cat');
    leap(25.89, -12.413);
    use('feed');
    ensure(s.bottle === 3);
    move(24.023, -16.006, true, 36);
  });
  await step('One minute of film', () => {
    use('Stop');
    for (const [i, m] of [2, 5, 1, 4].entries()) {
      if (i) move(25.754 + 1.166 * (i - 1.5), -16.112, false, 7);
      const n = (6 + m - s.reel[i]) % 6;
      for (let j = 0; j < n; j++) use('Turn');
    }
    move(25.817, -14.912, false, 13);
    use('seat', 'best');
    ensure(s.bottle === 6 && s.inscription === 'best');
  });
  await audit();
  await step('The Salt Mill', () => {
    follow('mill');
    use('Board');
    tie(2);
    follow('mill');
    use('Tuck');
    walk(108.114, -15.913);
    use('charges');
    walk(109.964, -14.779);
    use('two');
    move(110.836, -14.761, false, 7);
    use('four');
    ensure(s.bags === 6);
    form('rat');
    walk(107.432, -17.213);
    move(107.434, -18.328, false, 8);
    use('brake');
    wait(92);
    move(109.639, -18.412, false, 9);
    use('pin');
    ensure(s.mill === 2);
    move(107.464, -18.393, false, 9);
    move(107.432, -17.213, false, 8);
    walk(108.947, -14.788);
    use('one');
    walk(107.451, -17.304);
    use('Lower');
    wait(58);
    tap('KeyF');
    wait(66);
    ensure(s.bags === 7 && s.ballast);
    move(107.448, -18.385, false, 9);
    use('brake');
    wait(103);
    ensure(s.lift === 5);
    form('cat');
    move(107.973, -18.372, false, 8);
    leap(109.394, -18.395, 36, true);
    move(109.656, -18.367, false, 7);
    use('parcel');
    wait(65);
    ensure(s.mill === 3 && !s.ballast);
    move(108.481, -15.131, true, 39);
  });
  await step('Three winds', () => {
    walk(113.471, -14.613);
    use('spare', 'crank');
    walk(115.256, -14.622);
    use('three winds');
    wait(247);
    finish();
    ensure(s.mill === 4 && s.runs === 1);
    for (const [i, title] of ['belt', 'pin', 'oil', 'spring'].entries()) {
      move(113.544 + 0.861 * (i - 2), -14.671, false, 6);
      use(title);
      if (i === 3) use(title);
    }
    move(115.243, -14.711, false, 6);
    use('three winds');
    wait(257);
    finish();
    ensure(s.mill === 5 && s.runs === 9);
    move(111.882, -14.597, false, 6);
    use('clock');
    ensure(s.mill === 6 && s.foreman === 'crank');
  });
  await step('Gull Post', () => {
    follow('return');
    use('Board');
    sail(96, -26.92);
    sail(126, -26.92);
    tie(3);
    walk(144.192, -16.717);
    use('Speak', 'post');
    walk(143.71, -18.55);
    form('rat');
    use('Board');
    wait(118);
    wind(3);
    wait(48);
    tap('Space');
    wait(72);
    ensure(bay.post.out && s.air);
    ensure(game.continuation.active.info().title === 'Gull Post', 'Missing the postal route');
  });
  await reload();
  await step('The Red Ark', () => {
    ensure(s.air && bay.post.out && hero.form === 'rat', 'Lost the anchored balloon');
    flyTo(1);
    walk(125.014, 15.294);
    use('cast list');
    form('cat');
    move(123.911, 13.272, false, 8);
    if (bay.y < 2.738) leap(123.911, 13.272);
    for (const [x, name] of [
      [123.911, 'cat'],
      [126.144, 'rat'],
      [125.027, 'cat'],
    ]) {
      form(name);
      move(x, 13.272, false, 7);
      tap('KeyF');
      finish();
    }
    form('rat');
    move(126.615, 13.441, false, 7);
    use('drawer');
    ensure(s.scene === 4 && s.stamps === 1);
  });
  await step('Tin Light', () => {
    move(126.354, 14.987, false, 11);
    walk(121.062, 15.002);
    use('Board');
    wait(111);
    flyTo(2);
    form('cat');
    walk(60.232, -20.427);
    for (const [x, z, h] of ledges) {
      leap(x, z);
      ensure(bay.y > 2.85 + h, 'Missed a ledge');
    }
    move(64.297, -24.911, false, 8);
    form('rat');
    move(62.487, -24.881, false, 9);
    use('box');
    ensure(s.stamps === 3);
  });
  await step('Westbound', () => {
    move(60.471, -22.983, true, 44);
    walk(59.614, -22.222);
    use('Board');
    wait(118);
    flyTo(3);
    walk(9.623, -3.515);
    use('outward', 'up');
    walk(5.643, -5.339);
    use('Board');
    wait(109);
    wind(1);
    wait(103);
    tap('KeyF');
    finish('go');
    wind(4);
    const q = bay.post.gondola;
    for (let i = 0; i < 520 && q.z < 7.016; i++) wait(1);
    tap('Space');
    wait(18);
    wind(2);
    tap('Space');
    wait(27);
    wind(1);
    for (let i = 0; i < 220 && q.x < 27.44; i++) wait(1);
    wind(2);
    tap('Space');
    wait(27);
    use('Unclip');
    tap('KeyF');
    finish('home');
    wait(69);
    ensure(s.stamps === 7 && !bay.post.out);
    form('cat');
    walk(144.192, -16.717);
    use('Speak', 'keep', 'fear');
    ensure(s.mail === 4 && s.send === 'fear' && s.dispatch === 'keep');
  });
  await audit();
  await step('The second bell', () => {
    follow('return');
    use('Board');
    sail(131, -4.32);
    sail(58.844, -4.32);
    tie(0);
    follow('return');
    use('Fit the clock', 'still');
    follow('plate');
    ensure(s.iris === 2 && s.forsake === 'still');
    move(72.23, 21.704, false, 7);
    steps([
      [73.085, 21.632],
      [74.933, 20.53],
      [76.751, 20.387],
      [77.933, 20.247],
      [77.985, 18.359],
    ]);
    form('rat');
    move(77.977, 13.03, false, 5);
    steps(
      [
        [77.997, 9.547],
        [84.137, 9.546],
        [84.197, 7.688, false, 3],
        [84.141, 5.264],
        [81.208, 6.108],
      ],
      true,
      6,
    );
    use('Take down');
    move(83.534, 3.937, true, 4);
    use('Look');
    ensure(s.tray === 3 && s.glass === 4 && s.iris === 3);
    move(84.562, 6.331, false, 4);
    use('Ride', 'up');
    wait(22);
    follow('glass');
    use('Show', 'ask');
    wait(190);
    ensure(s.iris === 4 && s.spoilt === 'ask' && s.tide === 4);
  });
  await step('A harbour for Tuck', () => {
    form('cat');
    walk(79.572, 9.176);
    use('Talk to Tuck', 'join');
    wait(16);
    follow('rest');
    use('Turn over', 'blue');
    move(53.711, 29.741, false, 7);
    use('tap');
    wait(132);
    move(53.689, 26.597, false, 7);
    use('Launch');
    wait(184);
    finish();
    ensure(s.jetty === 2, 'Boat must get stuck');
    move(53.431, 29.151, false, 7);
    use('Turn the shell');
    move(55.02, 28.231, false, 7);
    use('Turn the shell');
    use('Turn the shell');
    move(53.669, 26.594, false, 7);
    use('launch');
    wait(104);
    finish();
    wait(77);
    move(53.131, 22.828, false, 7);
    use('Fish', 'bed');
    wait(26);
    ensure(s.jetty === 4 && s.walks === 1 && s.vessel === 'bed');
  });
  await step('The little family', () => {
    follow('rest');
    walk(80.819, 8.557);
    use('Talk to Gilly', 'join');
    follow('rest');
    wait(115);
    ensure(!s.roost, 'The guided walk must not startle the plover');
    use('Watch with');
    form('rat');
    move(90.033, 26.178, false, 14);
    use('Watch with', 'three');
    move(87.78, 26.271, false, 116);
    use('Watch the little', 'still');
    ensure(s.bird === 3 && s.brood === 3 && s.outside === 'still' && s.walks === 3);
  });
  await step('A poster for Minnow', () => {
    form('cat');
    follow('rest');
    walk(74.998, 7.753);
    use('Talk to Minnow', 'join', 'which');
    wait(77);
    function draw(x, z) {
      turn(x, z);
      wait(118);
      tap('KeyF');
      key('KeyW');
      wait(4);
      key('KeyW', false);
      wait(21);
      use('Draw');
      wait(35);
    }
    move(78.004, 7.496, false, 12);
    draw(91, 7.496);
    walk(75.214, 39.789);
    draw(78.912, 48.921);
    ensure(s.album.length === 2 && s.album[1][0] === 3 && s.album[0][1] === 1);
    follow('rest');
    use('poster', 'ask');
    ensure(s.published.length === 2 && s.headline === 'ask' && s.walks === 7);
  });
  await step('The Minute Cup', () => {
    follow('rest');
    walk(75.88, 5.716);
    use('Talk to Kite', 'join');
    follow('rest');
    use('Enter', 'long', '62');
    wait(38);
    move(12.313, 18.341, false, 1);
    move(16.443, 11.925, true, 2, 550);
    move(18.579, 5.674, false, 10, 644);
    use('brass', 'wait');
    wait(29);
    ensure(s.dip === 2 && s.half > 180 && s.half < 318);
    move(16.622, 15.908, true, 2, 1187);
    move(12.315, 18.114, false, 8);
    move(12.313, 23.791, false, 11);
    finish();
    ensure(s.dip === 3 && s.walks === 15 && s.pause === 'wait' && s.outings === 15);
  });
  await audit();
  await step('Two places at the table', () => {
    follow('rest');
    move(77.994, 7.877, false, 11);
    use('Raise');
    wait(130);
    ensure(s.iris === 5 && !s.buddy);
    move(76.564, 7.473, true, 5);
    move(76.564, 6.236, false, 6);
    use('Sit');
    wait(345);
    ensure(s.iris === 6 && s.negative[0] && !s.negative[8]);
    use('Take the print');
    wait(32);
    ensure(s.iris === 5);
    use('Sit');
    wait(47);
    move(76.564, 7.772, true, 4);
    move(79.42, 7.78, true, 5);
    move(79.436, 6.236, false, 6);
    tap('KeyT');
    wait(225);
    ensure(s.iris === 6 && s.negative[0] && s.negative[8] && !s.crossed);
  });
  await reload();
  await step('An inch of sea', () => {
    use('Take the print', 'together');
    wait(164);
    ensure(s.iris === 8 && s.caption === 'together' && s.tide === 5);
    follow('basket');
    use('Check the basket', 'yes');
    wait(81);
    ensure(!bay && !s.away && s.complete && game.story.book.focus === 'windows');
    const paid = game.story.wallet.cash;
    use('Visit', 'visit');
    wait(29);
    use('Visit', 'ride');
    wait(108);
    ensure(s.away && s.complete && s.walks === 15 && bay && s.published.length === 2);
    use('Check the basket', 'yes');
    wait(31);
    ensure(!bay && !s.away && s.complete && waves.start === waves.stop && game.story.wallet.cash === paid);
  });
  await reload();
  assert.deepEqual(errors, []);
  console.log('Apricot Pier passed. Four sailings, four friends, three deliveries, a portrait and a trip home.');
} finally {
  await browser.close();
}
