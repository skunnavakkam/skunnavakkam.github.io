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
  luminous,
  ring,
  disc,
  wheel,
  post,
  textPlate,
  contact,
  sprig,
  lantern,
  haze,
  cabinet,
  easel,
} from './annex-art.js';
import { chime } from './sound.js';
const { PI, abs, sin, cos } = Math;
const low = 1.529,
  high = 2.376;

// The ribbon follows the animal through a pair of presses and over an air
// bridge. Each eyelet takes the strain before the next section pays out.
export const eyes = [
  [-4.047, low, 4.114],
  [-0.038, low, 4.114, 'rat'],
  [3.147, high, 4.114],
  [3.147, high, 1.626],
  [3.147, high, -2.31],
  [0.347, high, -2.31, 'rat'],
  [-2.446, high, -2.31],
  [-2.446, 1.433, -0.251],
];
const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function stacks(r, x, z, w, d, h, yaw = 0) {
  const g = at(x, 0, z, yaw, r.fixed),
    n = Math.max(1, Math.floor(h / 0.632));
  const inner = h - 0.204;
  box(g, w - 0.057, inner, d - 0.152, trim(), 0, 0.12, -0.043);
  for (let i = 0; i < n; i++) {
    const u = 0.104 + (inner * i) / n;
    const y = inner / n;
    box(g, w, 0.053, d, oak(), 0, u, 0);
    const m = Math.floor((w - 0.11) / 0.135);
    for (let j = 0; j < m; j++) {
      const width = (w - 0.143) / m;
      const size = y - 0.096 - 0.084 * abs(cos(i * 2.1 + j * 0.871));
      const px = (j - (m - 1) / 2) * width;
      const paint = [0x743335, 0x93623b, 0x34585b, 0x425045, 0x463039, 0x75533c][(i * 7 + j * 5) % 6];
      box(g, width - 0.009, size, 0.102, flat(paint), px, u + 0.054, d / 2 - 0.102);
      for (const band of [0.017, size - 0.073])
        box(g, width - 0.012, 0.013, 0.008, brass(), px, u + 0.055 + band, d / 2 - 0.047);
    }
  }
  for (const side of [-1, 1]) box(g, 0.078, h - 0.06, d, oak(), side * (w / 2 - 0.042), 0.017, 0);
  box(g, w, 0.068, d, brass(), 0, h - 0.121, 0);
  box(g, w + 0.022, 0.064, d + 0.037, mat('oak', 0x966037), 0, h - 0.064, 0);
  contact(g, 0, 0, 0, w + 0.863, d + 1.076);
  const swap = abs(sin(yaw)) > 0.68;
  r.block(x, z, swap ? d : w, swap ? w : d, h);
  return g;
}

function rollers(r, x, h, z) {
  const g = at(x, h, z, 0, r.fixed);
  for (const end of [-1, 1]) {
    box(g, 0.839, 0.609, 0.085, mat('oak', 0x502e29), 0, 0.006, 0.643 * end);
    for (const px of [-0.331, 0.331]) post(g, px, 0.631 * end, 0.044, 0.826, 0.067, brass());
    r.block(x, z + 0.641 * end, 0.89, 0.106, h + 0.778, h);
  }
  const a = at(x, h, z, 0, r.live);
  const rolls = [];
  for (const side of [-1, 1]) {
    const y = side < 0 ? 0.35 : 0.734;
    const roller = at(0, y, 0, 0, a);
    rolls.push(roller);
    const m = mat('linen', side < 0 ? 0xf2d6ac : 0xbd6352);
    disc(roller, 0, 0, 0, 0.177, 1.236, m);
    for (let i = 0; i < 4; i++) {
      const phi = (i * PI) / 2;
      rod(
        roller,
        [0.179 * sin(phi), 0.179 * cos(phi), -0.599],
        [0.179 * sin(phi), 0.179 * cos(phi), 0.599],
        0.007,
        brass(),
      );
    }
    for (const end of [-1, 1]) {
      disc(roller, 0, 0, end * 0.689, 0.169, 0.071, brass());
      disc(roller, 0, 0, end * 0.733, 0.063, 0.054, iron());
      disc(roller, 0, 0.116, end * 0.754, 0.027, 0.067, copper());
    }
  }
  r.block(x, z, 0.661, 1.266, h + 0.88, h + 0.177);
  r.animate((dt, t) => {
    rolls[0].rotation.z = t * 0.697;
    rolls[1].rotation.z = -t * 0.697;
  });
}
function overpass(r) {
  const y = high,
    z = 0.03,
    w = 1.45,
    d = 1.854;
  const g = at(3.147, y, z, 0, r.fixed);
  box(g, w, 0.126, d, mat('deck', 0x93562a), 0, -0.126, 0);
  r.block(3.147, z, w, d, y, y - 0.126);
  for (const sign of [-1, 1]) {
    const x = 0.662 * sign;
    box(g, 0.052, 0.061, d, brass(), x, 0, 0);
    rod(g, [x, 0.247, -0.934], [x, 0.247, 0.926], 0.017, brass());
    for (const v of [-0.915, 0, 0.915]) post(g, x, v, 0, 0.31, 0.046, copper());
    r.block(3.147 + x, z, 0.052, d, y + 0.286, y - 0.024);
    for (const v of [-0.911, 0.911]) rod(g, [x, 0.22, v], [x, 1.752, v], 0.013, brass());
  }
}
function needle(r) {
  const g = at(-0.386, 1.433, -0.251, 0, r.fixed);
  for (const side of [-1, 1]) {
    const x = side * 0.626;
    post(g, x, 0.493, 0.023, 0.77, 0.077, copper());
    post(g, x, -0.493, 0.023, 0.77, 0.077, copper());
    rod(g, [x, 0.691, -0.521], [x, 0.691, 0.521], 0.053, brass());
    const end = at(x, 0.717, 0, PI / 2, g);
    wheel(end, 0, 0, side * 0.132, 0.373, iron());
  }
  rod(g, [-0.899, 0.681, 0], [0.899, 0.681, 0], 0.079, brass());
  box(g, 0.941, 0.057, 0.876, mat('linen', 0x8d3932), 0, 0.097, 0);
  const blade = at(-0.386, 1.694, -0.251, 0, r.live);
  box(blade, 0.573, 0.105, 0.282, iron(), 0, 0, 0);
  for (let i = -3; i <= 3; i++) rod(blade, [i * 0.077, 0, 0], [i * 0.077, -0.127, 0], 0.011, brass());
  r.animate((dt, t) => {
    blade.position.y = 1.748 + (r.s.binding ? 0.145 * cos(t * 8.72) : 0.115);
  });
  r.block(-0.386, -0.251, 1.273, 1.115, 2.224, 1.434);
  r.action(
    -1.097,
    1.802,
    -0.251,
    () => (r.s.binding || r.p.pos.y < 1.331 ? null : 'Work the binding wheel'),
    () => {
      if (r.s.lace !== eyes.length) return r.toast('The wheel has no thread.');
      r.mark('binding', [
        ['The binder', 'A strip of sailcloth folds into a sling and runs down a chute into the cistern.'],
        ['You', 'What were you binding that needed all that?'],
        ['Fen', 'The atlas. We made one page for every place the night staff had come from.'],
        ['You', 'What did you do for all the rats who were born here?'],
        ['Fen', 'We drew our rooms.'],
      ]);
    },
    { radius: 1.026, below: 0.61, above: 0.519, lip: 0.436 },
  );
}
function thread(r) {
  const lamps = [],
    halos = [],
    lengths = [];
  const off = iron(),
    lit = luminous(0xffbe4d, 1.277),
    held = luminous(0x70dcc7, 0.863);
  const cord = flat(0xe4a153, { emissive: 0x8f5617, emissiveIntensity: 0.47 });
  for (const [i, [x, y, z, small]] of eyes.entries()) {
    const g = at(x, y, z, 0, r.fixed);
    ring(g, 0, 0.016, 0, 0.453, 0.021, brass(), true);
    const plaque = textPlate(g, 0, 0.011, 0, numerals[i], 0.597, 0.307);
    plaque.rotation.x = -PI / 2;
    const light = ring(r.live, x, y + 0.028, z, 0.348, 0.019, off, true);
    lamps.push(light);
    halos.push(haze(r.live, x, y + 0.073, z, 0.942, 0xffde78, 0.457));
    const [u, h, v] = eyes[i - 1] || [-4.044, low, 4.663];
    lengths.push(rod(r.live, [u, h + 0.048, v], [x, y + 0.048, z], 0.019, cord));
    r.action(
      x,
      y + 0.173,
      z,
      () => (r.s.binding || r.s.lace !== i || abs(r.p.pos.y - y) > 0.107 ? null : 'Thread eye ' + numerals[i]),
      () => {
        if (small && r.p.form !== 'rat')
          return r.toast('A narrow eye.', 'The ribbon is stuck beneath the lower roller.');
        r.s.lace++;
        r.save();
        chime((i + 1) % 4);
        if (i === eyes.length - 1) r.toast('The needle takes the thread.');
      },
      { radius: 0.557 },
    );
  }
  const strand = mesh(r.live, new T.CylinderGeometry(0.015, 0.015, 1, 6), cord);
  const axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3();
  const end = rod(r.live, [-2.446, 1.488, -0.251], [-0.386, 1.596, -0.251], 0.024, cord);
  r.animate(() => {
    const index = r.s.lace;
    for (let i = 0; i < eyes.length; i++) {
      lamps[i].material = i === index ? lit : i < index ? held : off;
      halos[i].visible = i === index;
      lengths[i].visible = i < index;
    }
    end.visible = index === eyes.length;
    strand.visible = false;
    if (index === 0 || index === eyes.length) return;
    const [x, y, z] = eyes[index - 1];
    direction.set(r.px - x, r.p.pos.y - y + (r.p.form === 'cat' ? 0.204 : 0.054), r.pz - z);
    const d = direction.length();
    if (d < 0.045 || d > 4.643 || r.p.pos.y + 1.086 < y) return;
    strand.visible = true;
    strand.position.set(x, y + 0.046, z).addScaledVector(direction, 0.5);
    strand.scale.y = d;
    strand.quaternion.setFromUnitVectors(axis, direction.normalize());
  });
}

export function bindery(r) {
  stacks(r, -4.047, 2.185, 1.46, 1.422, 0.726, PI);
  stacks(r, -1.999, 4.114, 5.591, 1.543, low, PI);
  stacks(r, 2.467, 4.114, 3.244, 1.543, high, PI);
  stacks(r, 3.147, 1.733, 1.627, 1.651, high, -PI / 2);
  stacks(r, 3.147, -2.311, 1.649, 2.857, high);
  stacks(r, 1.18, -2.311, 2.339, 1.476, high);
  stacks(r, -2.273, -2.311, 2.755, 1.556, high);
  stacks(r, -2.36, -0.251, 1.864, 1.556, 1.433);
  stacks(r, -0.378, -0.251, 2.139, 1.556, 1.433);
  overpass(r);
  rollers(r, -2.051, low, 4.114);
  rollers(r, 1.791, high, -2.31);
  needle(r);
  thread(r);
  easel(
    r,
    -3.544,
    0.617,
    'Bookcloth',
    [
      [
        'Loading the binder',
        'Draw the thread through all eight eyes in order. Start on the short bookcase and finish at the needle.',
      ],
      [
        'A child’s drawing',
        'A little rat with the ribbon in its teeth squeezes under the rollers. On the far side, a cat jumps up to the next stack.',
      ],
      [
        'On the reverse',
        'A good sling can hold the weight of a tea chest. Tested once. Contents subsequently used to brew the largest pot of tea in the county.',
      ],
    ],
    PI * 0.677,
  );
  const g = r.fixed;
  const box0 = at(4.973, 0.044, -4.62, 0, g);
  for (let i = 0; i < 5; i++) {
    const h = (i % 3) * 0.343 + 0.739;
    const a = at(0.251 * cos(i * 2), 0, 0.354 * sin(i * 1.927), 0, box0);
    for (const y of [0.051, h]) cyl(a, 0.186, 0.184, 0.029, oak(), 0, y, 0);
    cyl(a, 0.158, 0.16, h, mat('linen', [0x994136, 0x4a6460, 0xdcc290][i % 3]), 0, 0.027, 0);
    cyl(a, 0.033, 0.039, h + 0.099, brass(), 0, 0, 0);
  }
  r.block(4.973, -4.621, 0.835, 0.833, 1.407);
  for (const x of [-3.167, 2.614]) {
    const h = cabinet(g, x, -5.223, 2.218, 0.739, 0.766);
    r.block(x, -5.224, 2.218, 0.768, 0.736);
    lantern(h, -0.816, 0.743, -0.092, 1.259);
    sprig(h, 'reading', 0.315, 0.743, 0, 0.581);
  }
  r.light(-3.441, 2.897, 3.041, 0xffc078, 10.622, 5.713);
  r.light(2.041, 3.121, 1.137, 0x7ae3df, 7.883, 4.934);
  r.light(-1.211, 2.984, -2.533, 0xffc078, 6.675, 4.133);
}
