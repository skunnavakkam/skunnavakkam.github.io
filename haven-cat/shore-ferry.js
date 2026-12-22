import {
  at,
  box,
  cyl,
  mat,
  iron,
  brass,
  line,
  rod,
  ring,
  disc,
  cedar,
  boards,
  red,
  white,
  blue,
  egg,
  plaque,
  join,
  slack,
  beam,
} from './shore-art.js';
import { view } from './shore-company.js';
import { angles } from './shore-angles.js';
import { help } from './footing.js';

const { PI, min, sin, cos, hypot } = Math;
const near = 1.801,
  far = 1.843;
const tread = [
  [40.931, 19.002, 1.705],
  [40.886, 17.871, 1.606],
  [40.76, 16.502, 1.591],
  [41.064, 15.165, 1.548],
  [41.433, 13.959, 1.675],
  [41.711, 12.946, 1.821],
];
const pad = [42.079, 10.931],
  catchX = 43.924,
  catchZ = 11.461;
function timbers(a) {
  const g = a.fixed;
  for (const [i, [x, z, y]] of tread.entries()) {
    const u = i % 2;
    for (const d of [-0.291, 0.291]) {
      cyl(g, 0.097, 0.147, y, mat('bark', 0x70624e), x + d, 0, z, 9);
      ring(g, x + d, y - 0.112, z, 0.095, 0.019, iron(), true);
    }
    box(g, 0.992, 0.116, 0.72, cedar(u ? 0xb39568 : 0xb99a71), x, y - 0.116, z);
    for (let j = -1; j <= 1; j++) box(g, 0.996, 0.012, 0.221, boards(), x, y - 0.011, z + 0.236 * j);
    a.block(x, z, 0.99, 0.72, y, y - 0.233, 'walk');
  }
  // Old tide steps can be reached from the water on either side.
  for (const [x, z, h, side] of [
    [43.259, 22.435, near, 1],
    [42.656, 9.503, far, -1],
  ]) {
    for (let j = 0; j < 10; j++) {
      const y = h - 0.123 * (j + 1),
        v = z + 0.35 * j * side;
      box(g, 1.126, 0.129, 0.351, mat('stone', 0xa3886e), x, y - 0.127, v);
      a.block(x, v, 1.126, 0.359, y, 0, 'stair');
    }
    for (const u of [-0.62, 0.62]) {
      beam(
        g,
        [x + u * 0.56, h - 0.186, z - side * 0.126],
        [x + u * 0.56, h - 1.379, z + side * 3.27],
        0.124,
        0.119,
        cedar(),
      );
      const rail = (t) => [x + u, h + 0.516 - 0.123 * t, z + 0.35 * t * side];
      for (const i of [0, 4.5, 9]) {
        const [sx, sy, sz] = rail(i);
        cyl(g, 0.064, 0.073, sy + 0.036, iron(), sx, 0, sz);
        cyl(g, 0.067, 0.067, 0.124, white(), sx, sy - 0.132, sz);
        cyl(g, 0.068, 0.068, 0.058, red(), sx, sy - 0.021, sz);
        egg(g, sx, sy + 0.041, sz, 0.066, 0.032, 0.066, brass(), 9);
        a.pillar(sx, sz, 0.055, sy + 0.056);
      }
      rod(g, rail(0), rail(9), 0.031, iron());
      for (const [lo, hi] of [
        [0.18, 1.437],
        [7.586, 8.817],
      ])
        rod(g, rail(lo), rail(hi), 0.037, red());
    }
    // Let a swimmer pull onto the first exposed step when heading for
    // the flight. The deeper steps are still visible after the ebb.
    a.on(() => {
      const p = a.p,
        d = (a.z - z) * side;
      if (
        !help.enabled ||
        !p.swimming ||
        p.loadJump ||
        a.talking() ||
        p.busy ||
        p.speed < 0.042 ||
        Math.abs(a.x - x) > 0.476 ||
        d < -0.061 ||
        d > 3.76 ||
        cos(p.yaw) * side > -0.703
      )
        return;
      if (a.clamber(p, p.yaw)) p.jumpQueue = 0.104;
    });
  }
}
function windlass(a) {
  const g = a.fixed;
  const [u, v] = pad;
  const h = far;
  const basis = at(u, h, v, 0, g);
  cyl(basis, 0.449, 0.458, 0.033, iron(), 0, 0, 0, 27);
  const foot = at(u, h, v, 0, a.live);
  cyl(foot, 0.412, 0.426, 0.044, mat('oak', 0xa04623), 0, 0.018, 0, 24);
  for (const r of [0.271, 0.384]) ring(foot, 0, 0.065, 0, r, 0.013, brass(), true);
  egg(foot, 0, 0.067, 0.039, 0.103, 0.011, 0.079, brass());
  for (const s of [-0.99, -0.364, 0.364, 0.99]) {
    const x = 0.176 * sin(s),
      z = -0.12 * cos(s);
    egg(foot, x, 0.066, z, 0.036, 0.009, 0.049, brass()).rotation.y = -s;
  }
  join(foot);
  const post = at(catchX, h, catchZ, 0, g);
  box(post, 0.866, 0.096, 1.114, cedar(0x744634), 0, 0.179, 0);
  box(post, 0.903, 0.024, 1.127, brass(), 0, 0.267, 0);
  for (const s of [-1, 1]) {
    box(post, 0.069, 0.184, 1.109, blue(), s * 0.4, 0, 0);
    a.block(catchX + s * 0.4, catchZ, 0.069, 1.109, h + 0.186, h);
    for (const side of [-1, 1]) disc(post, s * 0.314, 0.227, side * 0.565, 0.027, 0.022, brass());
  }
  a.block(catchX, catchZ, 0.889, 1.112, h + 0.287, h + 0.179);
  const peg = at(catchX, h + 0.083, catchZ - 0.166, 0, a.live);
  rod(peg, [0, -0.069, 0], [0, 0.077, 0], 0.021, brass());
  ring(peg, 0, 0, 0.043, 0.054, 0.012, red()).rotation.x = 0.094;
  box(post, 0.491, 0.038, 0.049, iron(), 0, 0.069, -0.274);
  for (const x of [-0.27, 0.27]) rod(post, [x, 0.019, -0.224], [x, 0.161, -0.224], 0.016, iron());
  const crank = at(catchX, h + 0.491, catchZ, 0, a.live);
  for (const s of [-1, 1]) {
    disc(crank, 0, 0, s * 0.063, 0.222, 0.064, iron());
    ring(crank, 0, 0, s * 0.099, 0.19, 0.016, brass());
    for (let j = 0; j < 6; j++)
      disc(crank, 0.123 * sin((j * PI) / 3), 0.123 * cos((j * PI) / 3), s * 0.109, 0.034, 0.021, brass());
  }
  join(crank);
  const [x, y, z] = angles[1].far;
  const pin = at(x + 2.585, y, z + 0.027, 0, g);
  disc(pin, 0, 0, 0.084, 0.122, 0.09, brass(), 18);
  ring(pin, 0, 0, 0.141, 0.093, 0.012, iron());
  slack(g, [catchX - 0.143, h + 0.427, catchZ], [u + 0.062, h + 0.054, v - 0.091], 0.087, 0.025, line());
  rod(g, [catchX, h + 0.634, catchZ], [x + 2.54, y - 0.04, z + 0.021], 0.024, line());
  for (const sign of [-1, 1])
    rod(g, [catchX + 0.136 * sign, h + 0.383, catchZ], [catchX + 0.327 * sign, h + 0.283, catchZ], 0.021, iron());
  plaque(g, u, far + 0.066, v + 0.536, 0.557, 0.104, 'COUNTERWEIGHT', 0, '#735137');
  let k = 0;
  function pressed() {
    const {
      s,
      p,
      x,
      z,
      y,
      friends: { Tuck },
    } = a;
    return (
      s.whale === 3 ||
      (s.whale === 2 && Tuck.key === 'weight' && !Tuck.path?.length) ||
      (p.form === 'cat' && p.onGround && hypot(x - u, z - v) < 0.413 && y >= h - 0.023)
    );
  }
  a.on((dt, t, reset) => {
    const target = pressed() ? 1 : 0;
    k = reset ? target : k + (target - k) * min(1, dt * 4.153);
    crank.rotation.z = -6.647 * k;
    foot.position.y = h + 0.049 - 0.069 * k;
    peg.rotation.y = a.s.whale === 3 ? -1.57 : 0;
    peg.position.x = catchX + 0.187 * (1 - k);
    a.tail.rotation.z = 0.417 * (1 - k);
  });
}
const latch = () => view([43.633, 1.963, 11.459], [43.949, 1.938, 11.312], 31, false);
const gear = () => view([42.817, 2.777, 12.739], [43.868, 2.174, 11.258], 38);
const flank = () => view([41.037, 2.904, 16.157], [44.508, 3.465, 11.136], 42);
const lever = () => view([42.476, 2.748, 12.562], [42.082, 1.978, 10.938], 43);
function call(a) {
  const { s } = a;
  if (s.tuck < 2 || s.whale >= 2) return;
  s.whale = 2;
  a.save();
  a.say([
    ['The landing', 'Two orange ears above the barrel. Then a shout.', flank],
    ['Tuck', 'Let me do it. I’m very heavy for my age.'],
  ]);
}
function tight(a) {
  const { s } = a;
  if (s.whale === 3) return;
  const { Tuck } = a.friends;
  if (
    a.p.form !== 'rat' ||
    a.y > far + 0.06 ||
    Math.abs(a.x - catchX) >= 0.347 ||
    Math.abs(a.z - catchZ) >= 0.525
  ) {
    a.say([
      [
        'The winch',
        'Under the drum is a brass pin with a loop of red cord. The opening is as wide as a very small paw.',
        gear,
      ],
    ]);
    return;
  }
  if (s.whale !== 2 || Tuck.key !== 'weight' || Tuck.path?.length)
    return a.say([
      ['The pin', 'It’s jammed against the side of the slot.', latch],
      [
        'You',
        s.whale === 2 ? 'I can hear Tuck coming.' : 'That weight needs somebody on it. Somebody bigger than me.',
      ],
    ]);
  s.whale = 3;
  a.save();
  a.say([
    ['The pin', 'The cord pulls tight. The peg drops into its hole.', latch],
    ['Tuck', 'Can I get up?'],
    ['You', 'Try.'],
    ['Whale Point', 'The tail stays up when Tuck jumps down.', flank],
    ['Tuck', 'I want to see that from up on the hill.'],
  ]);
}
export function ferry(a) {
  timbers(a);
  windlass(a);
  const { Tuck } = a.friends;
  a.ferry = (reset) => {
    const { s } = a;
    if (s.tuck < 2 || s.tuck >= 4 || s.tide >= 3) return false;
    if (s.whale === 1) {
      if (!reset && Tuck.key === 'point' && Tuck.nearby(11)) return true;
      Tuck.place('nearPier', [41.018, 21.795, near, 2.381]);
      return true;
    }
    if (s.whale === 2) {
      const initial = Tuck.key;
      Tuck.place('weight', [...pad, far + 0.061, 1.076], (was) =>
        !reset && was === 'nearPier'
          ? [
              [41.078, 20.114, near, PI],
              ...tread.map(([x, z, y], i) => [x, z, y, PI, 0.18 + 0.049 * (i % 3)]),
              [41.675, 11.975, far, PI, 0.182],
            ]
          : null,
      );
      if (initial !== 'weight') Tuck.pace = 1.642;
      return true;
    }
    if (s.whale === 3 && Tuck.key === 'weight' && !reset && Tuck.nearby(12) && !a.talking()) {
      Tuck.place('repaired', [41.186, 11.276, far, 0.87]);
      return true;
    }
    if (s.whale === 3 && !reset && ['repaired', 'weight'].includes(Tuck.key) && Tuck.nearby(12)) return true;
    return false;
  };
  const [u, v] = pad;
  a.action(
    u,
    far + 0.122,
    v,
    () => (a.s.tuck >= 2 && a.s.whale !== 3 ? 'Test the counterweight' : ''),
    () => {
      const held = a.p.form === 'cat' && hypot(a.x - u, a.z - v) < 0.416;
      if (a.s.whale === 2)
        return a.say([['Tuck', 'I’m quite comfortable here. There’s a surprising amount of bird seed.']]);
      const tell = a.s.whale === 0;
      a.s.whale = 1;
      a.save();
      a.say([
        [
          'The bronze foot',
          held
            ? 'Under your weight the painted tail swings level. There’s a scrape from the winch.'
            : 'The plate is sprung. It has a large paw print in the middle.',
          held ? flank : lever,
        ],
        ['The winch', '“One to stand. One to pin.”', gear],
        [
          'You',
          tell ? 'Tuck can probably hear me from down here.' : 'I’ve only got one of me just at the moment.',
        ],
      ]);
    },
    { priority: 0.041, radius: 0.817 },
  );
  a.action(
    catchX,
    far + 0.092,
    catchZ + 0.11,
    () =>
      a.s.tuck >= 2 && a.s.whale !== 3
        ? a.p.form === 'rat' &&
          a.y < far + 0.06 &&
          Math.abs(a.x - catchX) < 0.347 &&
          Math.abs(a.z - catchZ) < 0.525
          ? 'Pull the red loop'
          : 'Look under the winch'
        : '',
    () => tight(a),
    { radius: 0.934, lip: 0.413, below: 0.4, above: 0.768 },
  );
  a.signal(43.227, 2.018, 11.119, () => call(a), { radius: 3.573, free: true });
  a.signal(41.341, 2.014, 20.962, () => call(a), { radius: 2.551, free: true });
}
