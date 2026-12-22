import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  mat,
  flat,
  brass,
  copper,
  iron,
  oak,
  trim,
  marble,
  pale,
  luminous,
  ring,
  disc,
  wheel,
  tube,
  post,
  textPlate,
  sprig,
  vase,
  lantern,
  character,
  scroll,
  cabinet,
  sideTable,
  rack,
  easel,
  glass,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { sfx } from './engine.js';
import { clack } from './sound.js';
import {
  ink,
  taps,
  tintNames,
  dryCells,
  sourceCap,
  returnCap,
  capCount,
  capStep,
  capWalk,
  cards,
  pattern,
  weft,
  warp,
  stitch,
} from './annex-waterlogic.js';
import { pool, quay, coping } from './annex-water.js';
const { PI, sin, cos, hypot, max } = Math;
const initials = 'ABCDEFG';
const special = (i) => -1.308 * (i - 3);

function diagnosis(r) {
  const s = r.s;
  if (s.dye)
    return r.say(
      s.under
        ? [
            [
              'Madder',
              'What did she grow up to be? Well, the first child I knew who spent her own money on paper.',
            ],
          ]
        : [['Madder', 'The old dye shed is west. They used to feed the water across it in one unbroken line.']],
    );
  if (s.samples[0])
    return r.say([
      [
        'Madder',
        'Pick a few of the brass taps. You can dip several in the same sample. Two bad pipes together make it twice as dark.',
      ],
      [
        'Madder',
        'Use the stopcock once you’ve settled on the two of them. You can copy your old tests from my book.',
      ],
    ]);
  if (s.trial)
    return r.say([
      [
        'Madder',
        'You expect ' +
          ['', 'clear water', 'a pale blue', 'deep indigo'][s.trial] +
          ' when we dye every pipe at once. Let’s see.',
      ],
    ]);
  r.say(
    [
      ['Madder', 'Every time I run the pump I find blue stains in my own teacup. I’ve thrown out six cups.'],
      ['You', 'Perhaps it’s the tea.'],
      ['Madder', 'I tried coffee.'],
      ['Madder', 'I measured two cups of water coming back for every seven I pump out. There are seven pipes.'],
    ],
    () =>
      r.ask(
        'Madder',
        'If I put one drop in every pipe, how dark will the return be?',
        [
          ['zero', 'Clear. The leak is somewhere else.'],
          ['one', 'Light blue. One pipe feeds back twice.'],
          ['two', 'Dark blue. Two pipes feed back.'],
        ],
        (answer) => {
          r.s.trial = { zero: 1, one: 2, two: 3 }[answer];
          r.save();
          r.say([['Madder', 'You have my best taps and my favourite ink. And you can have the coffee.']]);
        },
      ),
  );
}

export function indigoVat(r) {
  const g = r.fixed;
  const stand = sideTable(g, 3.533, -3.693, 2.876, 0.58, 0.938);
  r.block(3.533, -3.693, 2.876, 0.938, 0.581);
  sprig(stand, 'tea', 0.53, 0.58, 0.074, 1.006, 0, 'w');
  lantern(stand, -1.119, 0.58, 0, 0.737, 0xffad7b);
  const madder = character(r.live, 'Madder', [1.912, 1.423, 1.673], 2.286, 3.119, 0.591, -3.509);
  r.animate((dt, t) => madder.pose(dt, t, r.px, r.pz));
  r.action(3.102, 0.746, -3.309, 'Talk to Madder', () => diagnosis(r), { radius: 1.438, lip: 0.466 });
  r.light(3.105, 1.833, -2.801, 0xffc58e, 8.315, 4.537);
  const z = 3.93;
  for (let i = 0; i < 7; i++) {
    const u = special(i);
    const x = at(u, 0, z, PI, g);
    cyl(x, 0.47, 0.567, 0.647, mat('cedar', 0x875846), 0, 0.034, 0, 16);
    for (let j = 0; j < 3; j++) ring(x, 0, 0.109 + 0.252 * j, 0, 0.566 - 0.041 * j, 0.028, brass(), true);
    cyl(x, 0.414, 0.472, 0.057, flat(0x122d5e, { roughness: 0.114 }), 0, 0.647, 0, 24);
    tube(x, [0, 0.711, -0.339], [0, 3.27, -0.339], 0.119);
    tube(x, [0, 3.116, -0.338], [0, 3.116, -1.406], 0.097);
    tube(x, [0, 0.461, 0.357], [0, 0.461, 1.583], 0.063);
    tube(x, [0, 0.411, 0.758], [0, 1.685, 0.758], 0.061);
    tube(x, [0, 1.681, 0.752], [0, 1.681, 0.097], 0.066);
    tube(x, [0, 0.114, 0], [0, 0.114, 1.984], 0.056);
    r.block(u, z, 0.987, 0.991, 0.719);
    r.block(u, z + 0.339, 0.197, 0.192, 3.181);
    r.block(u, z - 0.759, 0.117, 0.119, 1.727);
    textPlate(x, 0, 1.231, 0.854, initials[i], 0.42, 0.279, 0, 'paper');
    const t = at(u, 0, z, PI, r.live);
    const inkpot = cyl(t, 0.408, 0.428, 0.05, luminous(0x334bcb, 0.581), 0, 0.663, 0, 24);
    const stream = cyl(t, 0.034, 0.025, 0.893, luminous(0x668dea, 0.87), 0, 0.712, 0.118);
    const gauge = wheel(t, 0, 2.382, -0.139, 0.331);
    lever(
      r,
      u,
      1.999,
      () => ((r.s.tincture >> i) & 1 ? 'Close ' : 'Open ') + 'tap ' + initials[i],
      () => r.s.tincture & (1 << i),
      () => {
        r.s.tincture ^= 1 << i;
        r.save();
      },
      { yaw: PI, name: initials[i], condition: () => !r.s.dye },
    );
    r.animate((dt, time) => {
      stream.visible = inkpot.visible = !!(r.s.tincture & (1 << i)) && !r.s.dye;
      gauge.rotation.z = T.MathUtils.damp(gauge.rotation.z, stream.visible ? 0.687 : 0, 7, dt);
      stream.scale.x = 0.91 + sin(time * 6 + i) * 0.089;
    });
  }
  for (const v of [2.312, 2.561]) tube(g, [-4.897, v, 4.321], [4.914, v, 4.321], 0.076);
  const desk = cabinet(g, -2.98, -3.805, 3.643, 0.681, 0.926);
  r.block(-2.98, -3.805, 3.643, 0.926, 0.702);
  sprig(desk, 'reading', 1.033, 0.69, 0, 0.36);
  lantern(desk, 1.526, 0.687, 0.151, 0.612, 0xffcc78);
  const sampleJar = [];
  for (const [i, color] of [0xa4bfc7, 0x649ed9, 0x2c3098].entries()) {
    const u = -1.336 + i * 0.698;
    const jar = at(u, 0.683, 0, 0, desk);
    for (const height of [0, 0.646]) cyl(jar, 0.228, 0.239, 0.069, brass(), 0, height, 0, 16);
    cyl(jar, 0.196, 0.196, 0.628, glass(), 0, 0.054, 0, 16);
    textPlate(jar, 0, 0.254, 0.221, ['Clear', 'Pale', 'Dark'][i], 0.466, 0.169);
    sampleJar.push(cyl(r.live, 0.174, 0.174, 1, luminous(color, 0.39), -2.98 + u, 0.707, -3.805, 16));
  }
  r.animate((dt) => {
    const sample = r.s.samples[0];
    for (const [i, v] of sampleJar.entries()) {
      const y = sample && ink(sample) === i ? 0.56 : 0.119;
      v.scale.y = T.MathUtils.damp(v.scale.y, y, 5.781, dt);
      v.position.y = 0.721 + v.scale.y / 2;
    }
  });
  r.action(-1.861, 0.721, -3.284, 'Read the sample book', () => {
    const tests = r.s.samples.filter(Boolean).map((mask) => taps(mask) + ' · ' + tintNames[ink(mask)]);
    r.say(
      tests.length
        ? [
            ['Madder’s notebook', tests.slice(0, 3).join('   /   ')],
            ...(tests.length > 3 ? [['Earlier samples', tests.slice(3).join('   /   ')]] : []),
          ]
        : [
            [
              'Madder’s notebook',
              'Clear for none. Pale for one. Dark for two. Dip as many taps as you like in the same test.',
            ],
          ],
    );
  });
  lever(
    r,
    -1.136,
    -0.722,
    'Take a sample',
    () => !!r.s.samples[0],
    () => {
      const mask = r.s.tincture;
      if (!mask) return r.toast('All seven taps are closed.');
      const list = r.s.samples;
      const first = !list.includes(127);
      r.s.samples = [mask, ...list.filter((x) => x !== mask), 0].slice(0, 6);
      sfx.splash(0.623);
      if (mask === 127 && first && r.s.trial && !r.s.forecast) {
        r.mark('forecast', [
          ['Madder', 'Deep indigo. Two pipes are returning water.'],
          ['You', r.s.trial === 3 ? 'Good. Now to find them.' : 'I shall have to change my mind.'],
          ['Madder', 'It’s rather nice when something changes colour in front of you.'],
        ]);
      } else {
        r.save();
        r.toast(tintNames[ink(mask)], 'Sample · ' + taps(mask), 4.172);
      }
    },
    { yaw: PI, name: 'Test', condition: () => !r.s.dye },
  );
  lever(
    r,
    1.132,
    -0.722,
    'Stop the selected pipes',
    () => r.s.dye,
    () => {
      if (taps(r.s.tincture).length !== 3)
        return r.toast('Two brass stoppers', 'There must be one stopper for each open tap.');
      if (ink(r.s.tincture) !== 2) {
        return r.say([['Madder', 'There’s still blue in the return. I’m taking the stoppers out.']]);
      }
      r.mark('dye', [
        ['Madder', 'B and F. Both on the same old riser.'],
        ['You', 'Those labels look new.'],
        ['Madder', 'Somebody replaced all the arrows after the storm. I’ve seen them pointing into walls.'],
        ['Madder', 'We’ll need a filter over that joint. Wind the loom next door while I scrub this last teacup.'],
      ]);
    },
    { yaw: PI, name: 'Stop', red: true, condition: () => !r.s.dye },
  );
  easel(
    r,
    3.423,
    0.042,
    'Dye works',
    [
      [
        'Madder’s test',
        'Use the seven taps to put a drop of ink into any number of pipes. The test handle opens the return glass.',
      ],
      ['In blue', 'No stained pipe returning gives clear water. One gives pale blue. Two give deep indigo.'],
      ['In brown', 'Pick the two pipes to plug and pull the red stop handle.'],
    ],
    -0.842,
  );
  for (const i of [-1, 1]) {
    vase(g, i * 4.781, -4.994, 1.769, 'caladium');
    r.block(i * 4.781, -4.994, 0.548, 0.537, 0.54);
  }
}

export function culvert(r) {
  const g = r.fixed;
  const u = (i) => 1.443 * ((i % 5) - 2),
    v = (i) => 1.443 * (Math.floor(i / 5) - 2);
  pool(r, 0, 0, 7.851, 7.851, () => 0.326, 0x376683);
  coping(r, 0, 0, 7.851, 7.851, 0.448, 0.421);
  for (const side of [-1, 1]) {
    quay(r, side * 4.497, 0, 0.326, 1.184, 0.224);
    quay(r, side * 3.773, 0, 0.531, 0.931, 0.478);
    for (const z of [-5.341, 5.341]) {
      const arch = at(side * 5.341, 0, z, 0, g);
      post(arch, 0, 0, 0, 3.867, 0.282, trim());
      ring(arch, 0, 1.102, 0, 0.326, 0.043, copper(), true);
      lantern(arch, side * -0.324, 1.142, -Math.sign(z) * 0.197, 0.92, 0xffad65);
      r.block(side * 5.341, z, 0.312, 0.312, 3.871);
    }
  }
  const markers = [];
  const idle = mat('slate', 0x446f75),
    blue = luminous(0x5bc2ce, 0.452);
  const inlet = luminous(0xeca757, 0.764);
  for (let i = 0; i < 25; i++) {
    if (dryCells.includes(i)) continue;
    const x = u(i),
      z = v(i);
    const c = quay(r, x, z, 1.447, 1.447, 0.488);
    cyl(c, 0.519, 0.539, 0.042, trim(), 0, 0.488, 0, 20);
    ring(c, 0, 0.539, 0, 0.532, 0.028, brass(), true);
    markers[i] = cyl(r.live, 0.491, 0.498, 0.037, idle, x, 0.51, z, 20);
    if (i === sourceCap || i === returnCap) {
      for (let k = 0; k < 8; k++) {
        const theta = (k * PI) / 4;
        cyl(
          c,
          0.024,
          0.026,
          0.072,
          i === sourceCap ? inlet : copper(),
          0.612 * cos(theta),
          0.499,
          0.612 * sin(theta),
        );
      }
      for (let k = 0; k < 2; k++) {
        const m = box(
          c,
          0.036,
          0.011,
          0.423,
          marble(),
          i === sourceCap ? 0.117 : -0.117,
          0.542,
          k ? 0.111 : -0.111,
        );
        m.rotation.y = (k ? 1 : -1) * 0.734;
      }
    } else for (const side of [-1, 1]) cyl(c, 0.027, 0.029, 0.052, iron(), 0.598 * side, 0.488, 0.592 * side);
  }
  // An inspection mirror on the end wall lets a short animal see the
  // state of the entire run. Only the places already visited are marked.
  const panel = at(-5.57, 0, 0, PI * 0.5, g);
  const reflect = at(-5.57, 0, 0, PI * 0.5, r.live);
  const shadow = [];
  box(panel, 3.213, 3.063, 0.121, trim(), 0, 0.576, 0);
  box(panel, 3.114, 2.937, 0.087, mat('slate', 0x24424a), 0, 0.667, 0.071);
  for (const side of [-1, 1]) {
    box(panel, 0.057, 3.154, 0.221, brass(), side * 1.598, 0.548, 0);
    for (let j = 0; j < 3; j++)
      tube(panel, [side * (1.901 + j * 0.179), 0, 0.167], [side * (1.901 + j * 0.179), 3.954, 0.167], 0.068);
    wheel(panel, side * 2.103, 1.299, 0.243, 0.451);
  }
  for (let i = 0; i < 25; i++) {
    if (!markers[i]) continue;
    const x = -v(i) * 0.394,
      h = 2.109 + u(i) * 0.394;
    ring(panel, x, h, 0.183, 0.216, 0.016, brass());
    shadow[i] = disc(reflect, x, h, 0.152, 0.193, 0.071, idle);
  }
  let path = [],
    last = -1;
  const persist = () => {
    r.s.caps = Array.from({ length: capCount }, (_, i) => (path[i] ?? -1) + 1);
    r.save();
  };
  r.animate((dt, t, reset) => {
    if (reset) {
      path = capWalk(r.s.caps);
      last = -1;
    }
    if (reset || r.s.under || !r.p.onGround || r.p.form !== 'cat' || r.p.pos.y < 0.457) last = -1;
    else {
      const cell = Math.round(r.px / 1.443) + 2 + 5 * (Math.round(r.pz / 1.443) + 2);
      const atCentre = markers[cell] && hypot(r.px - u(cell), r.pz - v(cell)) < 0.537;
      if (!atCentre) last = -1;
      else if (cell !== last) {
        last = cell;
        const next = capStep(path, cell);
        if (next && next !== path) {
          const rewind = next.length < path.length;
          path = next;
          persist();
          clack(rewind ? 0.318 : 0.773);
          if (cell === returnCap) {
            if (path.length === capCount) {
              r.s.portraits |= 8;
              r.mark('under', [
                ['The last cap', 'The whole floor gives a shiver. A glass slide lifts out of a drain.'],
                [
                  'A photograph',
                  'Madder, in a huge white apron, holding a cup of tea. Fen’s paw at the edge of the frame, trying to make her laugh.',
                ],
                [
                  'A letter in Fen’s hand',
                  'Mum taught Madder to sign the photographs. “Nobody will remember who washed these. Make them remember.”',
                ],
              ]);
            } else r.toast('The far stop closes', 'Several of the caps are still dry.');
          }
        }
      }
    }
    for (const [i, m] of markers.entries()) {
      if (!m) continue;
      shadow[i].material = m.material = path.includes(i)
        ? path.at(-1) === i && !r.s.under
          ? inlet
          : blue
        : i === sourceCap
          ? inlet
          : idle;
    }
  });
  lever(
    r,
    4.882,
    -1.532,
    'Drain the run',
    () => false,
    () => {
      path = [];
      last = -1;
      persist();
      sfx.splash(0.567);
    },
    { name: 'Drain', yaw: PI / 2, condition: () => !r.s.under },
  );
  easel(
    r,
    4.973,
    1.738,
    'Pressure run',
    [
      [
        'Under the dye shed',
        'Take the full weight of a cat from the brass inlet in the east to the return in the west. Open every cap once on the way.',
      ],
      [
        'The inspector',
        'Water crosses from centre to centre along a common side. Step back to retract a cap. The drain handle empties the whole line.',
      ],
      ['Very small writing', 'You can cross the plates as often as you like if you weigh no more than a rat.'],
    ],
    -PI * 0.5,
  );
  for (const side of [-1, 1]) {
    tube(g, [side * 5.449, 0.708, -3.714], [side * 5.449, 0.708, 3.774], 0.095);
    tube(g, [side * 5.442, 0.689, 3.769], [side * 5.442, 3.871, 3.769], 0.095);
  }
}

export function threadMill(r) {
  const g = r.fixed;
  const z = 4.77;
  const loom = at(0, 0, z, PI, g),
    live = at(0, 0, z, PI, r.live);
  r.block(0, z, 6.995, 1.413, 3.637);
  for (const side of [-1, 1]) {
    const u = side * 3.191;
    box(loom, 0.347, 0.263, 1.467, trim(), u, 0, 0);
    box(loom, 0.311, 3.687, 0.281, oak(), u, 0.161, 0);
    for (const y of [0.287, 1.722, 3.441]) box(loom, 0.414, 0.117, 0.363, brass(), u, y, 0);
    rod(loom, [u, 0.251, 0.624], [u, 1.336, 0], 0.073, oak());
    disc(loom, u, 1.721, 0.171, 0.139, 0.138, brass());
  }
  for (const y of [0.432, 3.589]) {
    rod(loom, [-3.594, y, 0], [3.594, y, 0], 0.154, brass());
    rod(loom, [-2.616, y, 0.043], [2.616, y, 0.043], 0.224, mat('linen', 0x8d7088));
  }
  box(loom, 4.714, 2.726, 0.056, mat('linen', 0x25395c), 0, 0.633, 0.144);
  const gold = mat('linen', 0xe6bd65),
    navy = mat('linen', 0x35586b);
  const marks = [],
    lines = [];
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.767;
    const h = 3.063 - 0.434 * i;
    for (let j = -3; j <= 3; j++)
      rod(loom, [x + j * 0.103, 0.533, 0.162], [x + j * 0.103, 3.219, 0.162], 0.007, pale());
    textPlate(loom, x, 0.694, 0.357, warp[i].replaceAll(' ', '·'), 0.708, 0.218, 0, 'paper');
    box(loom, 0.774, 0.052, 0.079, brass(), x, 0.626, 0.243);
    for (const side of [-1, 1]) {
      const name = side === -1 ? String(i + 1) : weft[i].replaceAll(' ', '·');
      textPlate(loom, side * 2.665, h, 0.253, name, 0.601, 0.259, 0, side === -1 ? 'night' : 'clay');
      rod(loom, [side * 2.403, h - 0.172, 0.114], [side * 2.907, h - 0.172, 0.114], 0.023, brass());
    }
    const row = [];
    for (let j = 0; j < 6; j++) {
      const u = (j - 2.5) * 0.767;
      const warpTile = box(live, 0.718, 0.389, 0.047, navy, u, h - 0.192, 0.199, 0.697);
      row.push(warpTile);
      box(loom, 0.717, 0.027, 0.046, copper(), u, h - 0.199, 0.197);
    }
    lines.push(row);
    const handoff = disc(live, x, 0.394, 0.306, 0.103, 0.046, iron());
    marks.push(handoff);
    ring(loom, x, 0.392, 0.31, 0.122, 0.017, brass());
    const v = 1.409 * (2.5 - i);
    lever(
      r,
      v,
      1.198,
      'Advance row ' + (i + 1),
      () => r.s.weft[i] % 2 === 1,
      () => {
        r.s.weft[i] = (r.s.weft[i] + 1) % cards[i].length;
        if (!pattern(r.s.weft).won) return r.save();
        r.mark('weave', [
          ['The cloth', 'A small boat under sail. A fleck of indigo marks its bow.'],
          [
            'Madder, through the wall',
            'It was the first shape she made. She wanted to weave a boat she could sail.',
          ],
          ['You', 'Does it float?'],
          [
            'Madder',
            'It did. For a minute, which is longer than mine did. I’ll run a length of it over the joint.',
          ],
        ]);
      },
      { name: String(i + 1), yaw: PI, condition: () => !r.s.weave },
    );
    tube(g, [v, 0.017, 1.232], [-x, 0.017, 4.119], 0.013);
    const spool = at(x, 0.511, -0.489, 0, loom);
    cyl(spool, 0.271, 0.278, 0.431, mat('wool', 0x8b5a5c), 0, 0, 0, 16);
  }
  const pedal = at(0, 0, 0.397, 0, live);
  box(pedal, 0.557, 0.099, 0.151, brass(), 0, -0.054, 0);
  for (const s of [-1, 1]) {
    const fin = mesh(pedal, new T.ConeGeometry(0.083, 0.167, 5), trim(), s * 0.324, 0, 0);
    fin.rotation.z = (-s * PI) / 2;
  }
  let memory = '',
    woven,
    changed = -1;
  r.animate((dt, t, reset) => {
    const key = r.s.weft.join();
    if (reset || memory !== key) {
      changed = r.s.weft.findIndex((v, j) => memory.split(',')[j] !== String(v));
      memory = key;
      woven = pattern(r.s.weft);
      for (const [i, row] of lines.entries())
        for (let j = 0; j < 6; j++) row[j].material = stitch(woven.rows[i], j) ? gold : navy;
      for (const [i, mark] of marks.entries())
        mark.material = woven.matched[i] ? luminous(0x69e3cc, 0.991) : iron();
      pedal.position.y = 3.065 - 0.431 * max(0, changed);
      pedal.position.x = 2.697;
    }
    pedal.position.x = T.MathUtils.damp(pedal.position.x, -3.173, 7.13, dt);
  });
  easel(
    r,
    -1.736,
    -1.736,
    'Loom cards',
    [
      [
        'A row of silk',
        'Each lever sends a different card through one row. Keep cycling until you like the throw.',
      ],
      [
        'A string of numbers',
        'The brass tags under the cloth describe each column, top to bottom. Each number is a run of gold squares. Leave blue between runs.',
      ],
      [
        'Madder’s signature',
        'The lamp below a column comes on when its stitching holds. I want a patch that holds all the way across.',
      ],
    ],
    PI * 0.732,
  );
  for (const side of [-1, 1]) {
    const shelf = rack(g, side * 3.569, -4.883, 3.233, 2.446, 0.763);
    r.block(side * 3.569, -4.883, 3.238, 0.764, 2.478);
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 4; k++) {
        const u = (j - 2) * 0.588,
          h = 0.121 + k * 0.391;
        const color = [0xab4439, 0x406987, 0xc38444, 0x618267, 0x6d5a7b][(j + k) % 5];
        for (const v of [0, 0.263]) cyl(shelf, 0.199, 0.199, 0.044, oak(), u, h + v, 0, 12);
        cyl(shelf, 0.167, 0.161, 0.224, mat('linen', color), u, h + 0.041, 0, 14);
      }
    lantern(g, side * 3.369, 2.454, -4.737, 0.931);
    const bin = at(side * 4.828, 0, 3.613, 0, g);
    for (let j = -1; j <= 1; j++) scroll(bin, 0.058, 0.178 + 0.364 * (j + 1), 0, 0.195, 1.377);
    r.block(side * 4.828, 3.613, 0.422, 1.348, 1.133);
  }
  r.light(0.211, 2.498, 3.021, 0xffde9f, 12.483, 5.131);
}
