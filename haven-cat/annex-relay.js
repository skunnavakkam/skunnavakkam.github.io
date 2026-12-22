import {
  T,
  at,
  box,
  cyl,
  rod,
  turned,
  mat,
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
  tablet,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  rug,
  sideTable,
  easel,
} from './annex-art.js';
import { counter } from './annex-rooms.js';
import { scaleDial } from './annex-transport.js';
import { describe } from './annex-rainlogic.js';
import { clack } from './sound.js';
const { PI, sin, cos } = Math;

function yard(r) {
  const shed = at(0, 0, 4.618, PI, r.fixed);
  const meter = at(0, 0, 4.618, PI, r.live);
  box(shed, 5.462, 2.849, 0.373, mat('siding', 0x254548), 0, 0.363, -0.176);
  for (const side of [-1, 1]) {
    const x = 2.774 * side;
    post(shed, x, 0, 0.043, 3.431, 0.152, oak());
    tube(shed, [x, 1.193, 0], [4.134 * side, 1.193, 0], 0.07);
    tube(shed, [4.134 * side, 1.193, 0], [4.134 * side, 3.831, 0], 0.07);
    for (let i = 0; i < 10; i++) cyl(shed, 0.178, 0.178, 0.049, brass(), 4.134 * side, 1.726 + 0.186 * i, 0);
    const coil = at(3.457 * side, 0, 0, 0, shed);
    cyl(coil, 0.336, 0.347, 1.641, iron(), 0, 0.138, 0, 18);
    for (let j = 0; j < 15; j++) ring(coil, 0, 0.297 + 0.0913 * j, 0, 0.318, 0.055, copper(), true);
    ring(coil, 0, 1.732, 0, 0.371, 0.055, brass(), true);
    turned(
      coil,
      0,
      1.791,
      0,
      [
        [0.271, 0],
        [0.271, 0.136],
        [0.187, 0.198],
        [0.174, 0.231],
        [0.052, 0.276],
      ],
      marble(),
    );
    lantern(coil, 0, 2.063, 0, 1.084, 0x95f7df);
    contact(coil, 0, 0.051, 0, 1.247, 1.219);
    r.block(-3.457 * side, 4.619, 0.759, 0.771, 2.373);
    textPlate(shed, side * 1.387, 1.48, 0.049, side > 0 ? 'Works' : 'Reserve', 1.218, 0.289);
  }
  box(shed, 5.89, 0.117, 0.462, brass(), 0, 3.14, -0.176);
  tablet(shed, 0, 3.417, 0.018, 'Automatic return', 2.479);
  r.block(0, 4.758, 5.853, 0.492, 3.322);
  const dial = scaleDial(r, -2.021, 2.583, 4.359, 3, 'Lead', PI, 0.402);
  const pressure = scaleDial(r, 2.021, 2.583, 4.359, 2, 'Head', PI, 0.402);
  disc(shed, 0, 1.996, 0.041, 1.018, 0.083, trim());
  disc(shed, 0, 1.996, 0.108, 0.971, 0.081, pale());
  ring(shed, 0, 1.996, 0.137, 0.946, 0.035, brass());
  for (const s of [-1, 1]) {
    for (let k = 1; k < 12; k++) {
      const a = k * s * 0.114;
      rod(
        shed,
        [0.719 * sin(a), 1.996 + 0.719 * cos(a), 0.152],
        [0.817 * sin(a), 1.996 + 0.817 * cos(a), 0.152],
        0.015,
        iron(),
      );
    }
    const a = 0.826 * s;
    const p = at(0, 1.996, 0.166, 0, shed);
    p.rotation.z = -a;
    for (let j = -1; j <= 1; j++) {
      box(p, 0.055, 0.107, 0.034, luminous(s > 0 ? 0xb64224 : 0x177c78, 0.381), j * 0.077, 0.713, 0);
    }
  }
  const needle = at(0, 1.996, 0.193, 0, meter);
  box(needle, 0.037, 0.886, 0.044, iron(), 0, -0.184, 0);
  cyl(needle, 0.006, 0.041, 0.12, iron(), 0, 0.655, 0, 6);
  disc(needle, 0, 0, 0.036, 0.121, 0.083, brass());
  const slots = [];
  for (const side of [-1, 1]) {
    const m = disc(meter, side * 1.392, 1.932, 0.213, 0.158, 0.081, iron());
    ring(shed, side * 1.392, 1.932, 0.214, 0.188, 0.042, brass());
    slots.push(m);
  }
  const yes = luminous(0x49e5d1, 1.231),
    no = luminous(0xff7343, 1.13),
    off = iron();
  r.animate((dt, t) => {
    const lab = r.area.bureau;
    const record = lab.time ? lab.code : r.s.observations.find((n) => n & 8);
    const angle = record ? (record & 32 ? 0.842 : -0.842) : 0;
    needle.rotation.z = T.MathUtils.damp(
      needle.rotation.z,
      angle + (lab.time ? 0.093 * sin(t * 22) : 0),
      4.181,
      dt,
    );
    slots[0].material = angle > 0 ? yes : off;
    slots[1].material = angle < 0 ? no : off;
    dial(r.s.cargo, r.s.cargo === 3, dt);
    pressure(r.s.charge + 1, !!r.s.charge, dt);
  });
}

function switchgear(r) {
  const base = counter(r, 0, 1.893, 4.314, 0.731, 1.404, PI);
  const keys = at(0, 0.73, 1.834, PI, r.live);
  const key = at(-1.486, 0.819, 0.228, 0, base);
  disc(key, 0, 0, 0, 0.204, 0.11, brass());
  disc(key, 0, 0, 0.057, 0.139, 0.055, iron());
  box(key, 0.057, 0.179, 0.044, trim(), 0, -0.081, 0.087);
  textPlate(base, -1.493, 0.42, 0.748, 'Key', 0.729, 0.201);
  const inserted = at(-1.486, 0.089, 0.393, 0, keys);
  rod(inserted, [0, 0, -0.123], [0, 0, 0.207], 0.042, brass());
  ring(inserted, 0, 0, 0.229, 0.103, 0.029, copper());
  r.action(
    1.49,
    0.611,
    1.151,
    () => (r.s.remote ? null : r.s.reverse ? 'Fit the copper key' : 'Inspect the return lock'),
    () => {
      if (!r.s.reverse)
        return r.say([
          ['An empty keyhole', 'Five little teeth are missing.'],
          ['Work order', 'Fresh keys from the copy desk. The long way round, through the roof model.'],
        ]);
      r.mark('remote', [
        ['The brown wire', 'A quick shiver. The switch is alive.'],
        ['Wick', 'The lever in the middle releases the water. The black needle shows where it went.'],
        [
          'Wick',
          'I’ve opened the east door under the bridge. You can get to the walk that way, if you don’t mind the dust.',
        ],
      ]);
    },
    { radius: 1.092, lip: 0.472 },
  );
  const baseplate = at(0, 0.711, 0.051, 0, base);
  box(baseplate, 0.964, 0.044, 0.979, trim(), 0, 0.011, 0);
  for (const side of [-1, 1]) {
    box(baseplate, 0.083, 0.132, 0.699, brass(), side * 0.378, 0.061, 0);
    cyl(baseplate, 0.083, 0.108, 0.146, copper(), side * 0.381, 0.177, -0.274);
  }
  const spring = at(0, 0.139, -0.139, 0, keys);
  for (const d of [-1, 1]) rod(spring, [0.281 * d, 0, -0.145], [0.281 * d, 0, 0.463], 0.044, brass());
  rod(spring, [-0.364, 0, 0.481], [0.364, 0, 0.481], 0.083, trim());
  textPlate(base, 0, 0.42, 0.748, 'Release', 0.864, 0.201);
  r.action(
    0,
    0.737,
    1.077,
    () =>
      !r.s.remote || r.area.bureau.time
        ? null
        : r.s.charge
          ? 'Release at full pressure'
          : 'Release at half pressure',
    () => r.area.bureau.activate(true),
    { radius: 1.119, lip: 0.39 },
  );
  const wheelbase = at(1.463, 0.753, 0.084, 0, base);
  post(wheelbase, 0, 0, 0, 0.167, 0.151, brass());
  const gate = wheel(keys, 1.463, 0.173, 0.153, 0.321, brass());
  gate.rotation.x = -PI / 2;
  textPlate(base, 1.463, 0.419, 0.748, 'Head', 0.753, 0.208);
  r.action(
    -1.461,
    0.696,
    1.117,
    () =>
      !r.s.remote || r.area.bureau.time
        ? null
        : !r.s.header
          ? 'Inspect the locked wheel'
          : r.s.charge
            ? 'Set half pressure'
            : 'Set full pressure',
    () => {
      if (!r.s.header)
        return r.say([
          [
            'Painted on a brass band',
            'Full pressure available only after opening the head race in the northeast corner.',
          ],
        ]);
      r.s.charge = 1 - r.s.charge;
      clack(0.911);
      r.save();
      r.toast(r.s.charge ? 'Full pressure' : 'Half pressure');
    },
    { radius: 1.079, lip: 0.419 },
  );
  r.animate((dt) => {
    inserted.visible = r.s.remote;
    spring.rotation.x = T.MathUtils.damp(spring.rotation.x, r.area.bureau.time ? 0.301 : -0.428, 5.517, dt);
    gate.rotation.z = T.MathUtils.damp(gate.rotation.z, r.s.charge * 2.769, 4.147, dt);
  });
}

function meal(r) {
  const g = r.fixed;
  const table = sideTable(g, -3.472, -3.817, 2.604, 0.671, 1.379);
  r.block(-3.472, -3.817, 2.629, 1.389, 0.671);
  sprig(table, 'tea', 0.452, 0.681, 0.102, 1.196, 0.294, 'w');
  sprig(table, 'reading', -0.587, 0.681, 0.062, 0.887);
  lantern(table, -0.984, 0.684, -0.296, 1.136, 0xffc283);
  rug(g, -3.528, -3.425, 3.991, 3.239, 0);
  r.action(
    -3.976,
    0.754,
    -3.076,
    'Read the supper book',
    () =>
      r.say([
        [
          'The ration book',
          'Twelfth inspection. One cake shared between seven visitors, plus the engineer. A good result.',
        ],
        [
          'The next page',
          'Thirteenth inspection. Six cakes, one engineer. Same result. Must invite more visitors.',
        ],
        [
          'The margin',
          'Fourteenth inspection cancelled. Orlo’s little niece moved house. She took the flour, the sugar and the engineer.',
        ],
      ]),
    { lip: 0.681 },
  );
  const bank = at(3.528, 0, -4.576, 0.221, g);
  sprig(bank, 'settee', 0, 0, 0, 0.923);
  r.block(3.528, -4.576, 2.381, 0.893, 0.574);
  contact(g, 3.528, 0, -4.576, 3.133, 1.963);
  r.light(-4.288, 1.28, -4.209, 0xffaa65, 5.235, 3.251);
  vase(g, 5.048, -2.633, 1.782, 'fern');
}
export function relayHouse(r) {
  yard(r);
  switchgear(r);
  meal(r);
  r.light(0.218, 2.079, 2.937, 0x99e2cc, 7.543, 6.19);
  easel(
    r,
    3.642,
    1.821,
    'Remote tests',
    () => [
      [
        'The relay',
        'Turn the key, then pull the long wooden handle. The walk holds up to three weights. Nobody else is permitted on the walk during a test.',
      ],
      [
        'On the underside',
        'The left dial shows the head of water. The right dial shows lead on the floor. The works are orange. The reserve is green.',
      ],
      [
        'The last remote test',
        r.s.observations.some((n) => n & 8)
          ? describe(r.s.observations.find((n) => n & 8))
          : 'No slip in the tray.',
      ],
    ],
    -1.849,
  );
  easel(
    r,
    -3.386,
    2.171,
    'Service book',
    () =>
      !r.s.inquiry
        ? [
            ['Delivery note', 'One ballroom floor in serviceable condition. Comes with its own pool.'],
            ['The next line', 'One pair of dancing shoes with a heel missing. Kindly inquire.'],
          ]
        : [
            [
              'The repairman',
              'A light spring holds the gate shut unless there is a full load on the walkway. The original installation was at a public dance hall.',
            ],
            [
              'The repairman',
              'Of course it counted visitors. You had to empty the pool before they could dance on it.',
            ],
            [
              'In Wick’s handwriting',
              r.s.experiment
                ? 'A cat and three blocks of lead can stand in for a roomful of dancers. What is the exchange rate for a grand piano?'
                : 'I believe I’ve found the trouble with our experimental method. We didn’t hold the dance.',
            ],
          ],
    1.956,
  );
}
