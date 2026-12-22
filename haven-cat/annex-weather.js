import {
  T,
  at,
  mesh,
  box,
  rod,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  pale,
  luminous,
  weld,
  ring,
  disc,
  wheel,
  post,
  textPlate,
  sprig,
  lantern,
  haze,
  scroll,
  cabinet,
  sideTable,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { chime } from './sound.js';
import { weatherDials, dialValue, gearCycle, forecastReady } from './annex-rainlogic.js';
const { PI, sin, cos, atan2 } = Math;
const rim = 1.085;
const center = (i) => (i - 1.5) * 2.219;
function observatory(r) {
  const wall = at(0, 0, -4.619, 0, r.fixed);
  box(wall, 9.378, 3.247, 0.17, mat('slate', 0x264156), 0, 0.252, 0);
  for (const s of [-1, 1]) {
    post(wall, s * 4.712, 0, 0.036, 3.629, 0.156, trim());
    rod(wall, [-4.742, s > 0 ? 3.429 : 0.258, 0.147], [4.742, s > 0 ? 3.429 : 0.258, 0.147], 0.056, brass());
    box(wall, 9.52, 0.102, 0.448, oak(), 0, s > 0 ? 3.539 : 0.146, 0);
  }
  for (let i = -4; i <= 4; i++) {
    const shade = at(i * 1.037, 0, 0.133, 0, wall);
    for (const y of [0.673, 3.128]) {
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        rod(
          shade,
          [0.097 * sin(a), y + 0.097 * cos(a), 0],
          [0.152 * sin(a), y + 0.152 * cos(a), 0],
          0.013,
          copper(),
        );
      }
      disc(shade, 0, y, 0, 0.063, 0.031, i % 2 ? brass() : pale());
      for (let k = 1; k <= 3; k++)
        disc(shade, 0.253 + 0.119 * k, y + 0.048 * sin(k * 6.18 + i), 0, 0.021, 0.027, brass());
    }
  }
  r.block(0, -4.619, 9.517, 0.644, 3.611);
  for (const [i, [name, n, , , tint]] of weatherDials.entries()) {
    const x = center(i),
      a = at(x, 1.947, 0.147, 0, wall);
    const ink = luminous(tint, 0.591),
      dark = iron(),
      bright = luminous(0xffe8bb, 0.951);
    const sky = mat('slate', 0x1e2e46);
    disc(a, 0, 0, 0.011, rim, 0.128, trim());
    disc(a, 0, 0, 0.084, 0.981, 0.063, sky);
    ring(a, 0, 0, 0.129, 1.031, 0.041, brass());
    for (const radius of [0.264, 0.717, 0.932]) ring(a, 0, 0, 0.144, radius, 0.012, brass());
    for (let j = 0; j < n; j++) {
      const p = at(0, 0, 0.146, 0, a);
      p.rotation.z = (-j * 2 * PI) / n;
      rod(p, [0, 0.719, 0.003], [0, 0.917, 0.003], 0.014, ink);
      if (!j) {
        for (const sign of [-1, 1]) rod(p, [0, 0.722, 0.036], [sign * 0.095, 0.908, 0.036], 0.022, brass());
      } else disc(p, 0, 0.846, 0, 0.037, 0.043, brass());
    }
    for (let j = 0; j < n * 3; j++) {
      const phase = (j * 2 * PI) / (3 * n);
      const rad = 0.415 + 0.169 * cos(j * 4.149);
      disc(a, rad * sin(phase), rad * cos(phase), 0.134, 0.008 + 0.01 * (j % 2), 0.018, pale());
    }
    textPlate(a, 0, -1.331, 0.117, name + ' · ' + n, 1.045, 0.214);
    const hand = at(x, 1.947, -4.294, 0, r.live);
    rod(hand, [0, -0.357, 0.023], [0, 0.669, 0.023], 0.026, brass());
    const body = mesh(hand, new T.SphereGeometry(0.113, 18, 9), ink, 0, 0.591, 0.046);
    disc(hand, 0, 0, 0.082, 0.137, 0.09, brass());
    ring(hand, 0, 0.588, 0.046, 0.143, 0.013, pale()).rotation.x = 0.866;
    const lamp = disc(hand, 0, 0, 0.145, 0.082, 0.069, dark);
    const halation = haze(r.live, x, 2.544, -4.163, 0.969, tint, 0.358);
    r.animate((dt, t, reset) => {
      const value = dialValue(r.s.orrery, i);
      const target = (-value * 2 * PI) / n;
      const delta = target - hand.rotation.z;
      hand.rotation.z = reset
        ? target
        : hand.rotation.z + atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 9.2));
      lamp.material = value ? dark : bright;
      halation.visible = !value;
      body.rotation.y = t * 0.261;
    });
  }
}
function engine(r) {
  const g = r.fixed;
  const body = at(-4.95, 0, 1.654, PI / 2, g);
  box(body, 5.316, 2.642, 0.237, mat('siding', 0x654c46), 0, 0.142, 0);
  const bearing = at(-4.849, 0, 1.654, PI / 2, r.live);
  const gears = [];
  for (const [i, [x, y, w]] of [
    [-1.879, 1.303, 0.666],
    [-0.447, 1.571, 0.767],
    [0.841, 1.816, 0.517],
    [1.766, 1.304, 0.516],
  ].entries()) {
    const gear = wheel(bearing, x, y, 0.164, w, i % 2 ? brass() : copper());
    const count = Math.round(3.1416 * w * 12.5);
    for (let j = 0; j < count; j++) {
      const a = at(0, 0, 0, 0, gear);
      a.rotation.z = (j * 2 * PI) / count;
      box(a, 0.087, 0.074, 0.079, brass(), 0, w - 0.025, 0);
    }
    weld(gear);
    gears.push(gear);
  }
  r.block(-4.933, 1.655, 0.471, 5.364, 2.889);
  r.animate((dt, t) => {
    for (const [i, a] of gears.entries()) {
      const speed = (i % 2 ? 1 : -1) * (i > 1 ? 1.311 : 1);
      a.rotation.z = speed * (0.12 * t + r.s.orrery * 0.847);
    }
  });
}
function read(r) {
  const at = r.s.orrery;
  const dots = weatherDials.map(([name, n], i) => name + '  ' + dialValue(at, i) + ' / ' + n);
  return [
    ['Clock · turn ' + at, dots.join('     ')],
    [
      'Quartermaster',
      'When all four hands point to zero, take the reading. The dial with five marks comes round every five turns, and so on.',
    ],
    [
      'Written beneath',
      'The row of handles advances time by 1, 5, 35 and 385 turns. The red handle returns the clock to its starting position.',
    ],
  ];
}
export function rainClock(r) {
  observatory(r);
  engine(r);
  for (const [i, [, , , step]] of weatherDials.entries()) {
    lever(
      r,
      center(i) * 0.711,
      -1.821,
      'Advance ' + step + (step === 1 ? ' turn' : ' turns'),
      () => !dialValue(r.s.orrery, i),
      () => {
        r.s.orrery = (r.s.orrery + step) % gearCycle;
        r.save();
        if (!dialValue(r.s.orrery, i)) chime(i);
      },
      { name: '+' + step, condition: () => !r.s.almanac },
    );
  }
  lever(
    r,
    3.911,
    -1.796,
    'Reset the clock',
    () => false,
    () => {
      r.s.orrery = 0;
      r.save();
    },
    { name: 'Reset', red: true, condition: () => !r.s.almanac },
  );
  const desk = sideTable(r.fixed, 0, 0.391, 1.634, 0.669, 0.579);
  r.block(0, 0.391, 1.638, 0.579, 0.672);
  sprig(desk, 'reading', 0, 0.679, 0.093, 0.274);
  lantern(desk, 0.599, 0.672, 0.052, 0.714);
  r.action(
    0,
    0.711,
    0.752,
    () => (r.s.almanac ? 'Read the almanac' : 'Take a reading'),
    () => {
      if (r.s.almanac)
        return r.say([
          [
            'The almanac',
            'A fresh chart of the next rain. The clock will write the next two rises on the brass plate in the reserve.',
          ],
          ['A different hand', 'If it’s wrong, let me know. Leave the bad pages in. I’m going to want those.'],
        ]);
      if (!forecastReady(r.s.orrery)) return r.say(read(r));
      r.mark('almanac', [
        ['A faint buzz', 'The kite string starts to sing. The old wheels print one long strip of paper.'],
        ['The heading', 'For a storm such as this one, when all four dials line up at once.'],
        ['You', 'The first entry is from thirty years ago. It says the weather was beautiful.'],
        ['Orlo', 'Yes. The newspaper was kind enough to print my forecast right beside the photograph.'],
        ['You', 'You kept it?'],
        ['Orlo', 'Oh, yes. We had the clock upside down. It’s a splendid photograph.'],
        ['Orlo', 'I’ll send the strip to the reserve. It should give us an extra reading before each rise.'],
      ]);
    },
    { radius: 1.167, lip: 0.455 },
  );
  easel(r, -3.497, -0.711, 'Clock book', () => read(r), 1.314);
  const chest = cabinet(r.fixed, 3.502, 4.843, 2.974, 1.003, 0.937, 0, PI);
  r.block(3.501, 4.842, 2.982, 0.942, 1.003);
  for (let i = -2; i <= 2; i++) scroll(chest, i * 0.221, 1.014, 0.021, 0.101, 0.677);
  lantern(chest, 0.981, 1.013, 0.015, 0.811, 0x99ffdb);
  r.action(3.493, 0.741, 4.329, 'Read thirty years of corrections', () =>
    r.say([
      [
        'Eight years in',
        'A mouse used the cloud dial as a running wheel all winter. Observations for that period regrettably lost.',
      ],
      ['Nine years in', 'We have built a running wheel the same size as the cloud dial.'],
      ['Ten years in', 'The winter figures are still bad. We propose moving the cheese.'],
    ]),
  );
  r.light(0.316, 2.448, -3.157, 0xf9d499, 8.471, 5.153);
}
