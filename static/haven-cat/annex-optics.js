// Light travels in the space between actual mirrors. The bars have no solid
// collision. A paw can walk across a light path while the mirrors still work.
import {
  T,
  at,
  mesh,
  box,
  cyl,
  rod,
  turned,
  mat,
  flat,
  brass,
  copper,
  iron,
  trim,
  marble,
  luminous,
  ring,
  disc,
  tube,
  post,
  tablet,
  textPlate,
  contact,
  sprig,
  vase,
  haze,
  scroll,
  sideTable,
  rack,
  easel,
} from './annex-art.js';
import { lever } from './annex-rooms.js';
import { clack, chime } from './sound.js';
import { optics, twist, rayPaths, paneMask, stencil, inverted } from './annex-machines.js';

const { sin, cos, PI } = Math;
const colors = [0xffb842, 0x50eee5, 0xe7a2ff];
const signs = ['Sun', 'Tide', 'Orchid'];
export function lens(g, x, y, z, c, side, mount = true) {
  const a = at(x, y, z, PI / 2 - (side * PI) / 2, g);
  if (mount) {
    post(a, 0, 0, -y, y - 0.1, 0.088, iron());
    for (const v of [-0.1, 0.1]) box(a, 0.301, 0.037, 0.327, brass(), 0, -y + 0.038, v);
  }
  disc(a, 0, 0, -0.207, 0.213, 0.44, copper());
  for (const d of [-0.418, -0.251, -0.117, 0.017]) ring(a, 0, 0, d, 0.211, 0.026, brass());
  disc(a, 0, 0, 0.017, 0.17, 0.02, luminous(colors[c], 1.347));
  return a;
}
function mirror(r, x, z) {
  const a = at(x, 0, z, 0, r.fixed);
  turned(
    a,
    0,
    0,
    0,
    [
      [0.265, 0],
      [0.261, 0.058],
      [0.18, 0.081],
      [0.136, 0.139],
      [0.121, 0.243],
      [0.152, 0.263],
      [0.195, 0.327],
      [0.171, 0.414],
      [0.237, 0.428],
      [0.248, 0.465],
    ],
    trim(),
  );
  cyl(a, 0.25, 0.25, 0.047, brass(), 0, 0.465, 0, 24);
  for (const v of [0.061, 0.273]) ring(a, 0, v, 0, v > 0.2 ? 0.143 : 0.231, 0.014, brass(), true);
  contact(a, 0, 0, 0, 0.976, 0.976);
  r.block(x, z, 0.384, 0.384, 1.114);
  const q = at(x, 0.804, z, 0.74, r.live);
  box(
    q,
    0.743,
    0.486,
    0.054,
    flat(0x96ccdc, { metalness: 0.54, roughness: 0.13, emissive: 0x307487, emissiveIntensity: 0.73 }),
    0,
    -0.243,
    0,
  );
  for (const v of [-1, 1]) {
    box(q, 0.867, 0.047, 0.084, brass(), 0, v * 0.253 - 0.024, 0);
    box(q, 0.052, 0.644, 0.109, brass(), v * 0.393, -0.322, 0);
    disc(q, v * 0.39, 0, 0, 0.049, 0.134, iron());
  }
  rod(q, [-0.406, -0.312, 0], [0.406, -0.312, 0], 0.028, iron());
  ring(q, 0, 0.293, 0, 0.086, 0.012, brass());
  const nub = disc(q, 0, 0.293, 0, 0.057, 0.023, flat(0x305b60));
  return { head: q, nub };
}
function receptor(r, x, z, c, yaw = 0) {
  const g = at(x, 0, z, yaw, r.fixed);
  post(g, 0, 0, 0.018, 0.824, 0.19, marble());
  ring(g, 0, 0.843, 0, 0.314, 0.044, brass());
  for (let i = 0; i < 12; i++)
    if (c === 0 || i % 2 === 0) {
      const ang = (i * PI) / 6;
      rod(
        g,
        [0.336 * cos(ang), 0.843 + 0.336 * sin(ang), 0],
        [0.423 * cos(ang), 0.843 + 0.423 * sin(ang), 0],
        0.016,
        c ? iron() : brass(),
      );
    }
  contact(g, 0, 0, 0, 0.712, 0.712);
  textPlate(g, 0, 0.412, 0.143, signs[c], 0.47, 0.168);
  r.block(x, z, 0.324, 0.327, 1.132);
  const h = at(x, 0.843, z, yaw, r.live);
  const star = disc(h, 0, 0, 0, 0.309, 0.055, iron());
  const glow = haze(h, 0, 0, 0, 1.62, colors[c], 0.598);
  if (c === 1) disc(g, 0.101, 0.928, 0.067, 0.202, 0.028, iron());
  return { star, glow };
}
function duct(g, a, b, m) {
  const p = [a[0], 0.012, a[1]],
    q = [b[0], 0.012, b[1]];
  rod(g, p, q, 0.019, m, true);
  for (let j = 0; j < 4; j++) {
    const t = 0.17 + j * 0.18;
    cyl(g, 0.041, 0.059, 0.023, m, a[0] * (1 - t) + b[0] * t, 0.018, a[1] * (1 - t) + b[1] * t);
  }
}
export function mirrorGarden(r, key, latch, done) {
  const o = optics[key],
    s = o.scale,
    mirrors = [],
    ends = [];
  const solid = colors.map((c) => luminous(c, 1.816));
  const wisps = colors.map((c) =>
    flat(c, { transparent: true, opacity: 0.16, depthWrite: false, emissive: c, emissiveIntensity: 0.952 }),
  );
  const sleeper = flat(0x214155);
  const named = o.mirrors.map(([a, b]) => [a * s, b * s]);
  const light = at(0, 0, 0, 0, r.live);
  const pulses = at(0, 0, 0, 0, r.live);
  const motes = Array.from({ length: 16 }, () => mesh(pulses, new T.SphereGeometry(0.035, 7, 5), solid[0]));
  for (const [x, z, d, c] of o.source) {
    lens(r.fixed, x * s, 0.804, z * s, c, d);
    haze(r.live, x * s, 0.804, z * s, 0.88, colors[c], 0.285);
    r.block(x * s, z * s, 0.412, 0.412, 1.012);
  }
  for (const [i, [x, z]] of named.entries()) {
    mirrors.push(mirror(r, x, z));
    const j = o.couples?.[i];
    if (j >= 0) duct(r.fixed, named[i], named[j], i % 2 ? copper() : brass());
    r.action(
      x,
      0.545,
      z,
      () => (r.s[latch] && key !== 'fernry' ? null : 'Turn the mirror'),
      () => {
        clack(0.88);
        r.s[key] = twist(key, r.s[key], i);
        const result = rayPaths(key, r.s[key]);
        if (key === 'fernry' && result.hit & 2 && !(r.s.portraits & 1)) {
          r.s.portraits |= 1;
          r.toast('An old glass negative', 'A woman is tying a green scarf around the lens.');
        }
        if (result.won && !r.s[latch]) {
          chime(2);
          r.mark(latch, done);
        } else r.save();
      },
      { lip: 0.464, radius: 1.017 },
    );
  }
  for (const [x, z, c] of o.target) ends.push(receptor(r, x * s, z * s, c));
  let prev = -1,
    paths;
  r.animate((dt, t, reset) => {
    const bits = r.s[key];
    if (prev !== bits || reset) {
      prev = bits;
      paths = rayPaths(key, bits);
      light.clear();
      for (const [u, v, x, z, c] of paths.lines) {
        const a = [u, 0.804, v],
          b = [x, 0.804, z];
        rod(light, a, b, 0.015, solid[c]).castShadow = false;
        rod(light, a, b, 0.047, wisps[c]).castShadow = false;
      }
      for (const [i, e] of ends.entries()) {
        const on = paths.hit & (1 << i);
        e.star.material = on ? solid[o.target[i][2]] : sleeper;
        e.glow.visible = !!on;
      }
      for (const [i, m] of mirrors.entries()) m.nub.material = solid[paths.lit[i]] || sleeper;
      for (const [i, m] of motes.entries()) m.visible = i < paths.lines.length;
    }
    for (const [i, m] of mirrors.entries()) {
      const angle = (bits ^ o.atRest) & (1 << i) ? -PI / 4 : PI / 4;
      m.head.rotation.y = reset ? angle : T.MathUtils.damp(m.head.rotation.y, angle, 24, dt);
    }
    if (!paths) return;
    for (const [i, [x, z, u, v, c]] of paths.lines.entries()) {
      if (i >= motes.length) break;
      const a = ((t * 1.76) / Math.hypot(x - u, z - v)) % 1;
      const m = motes[i];
      m.position.set(x + (u - x) * a, 0.804, z + (v - z) * a);
      m.material = solid[c];
    }
  });
}
function botanicalWindows(r, x, z, yaw) {
  const p = at(x, 0, z, yaw, r.fixed);
  for (const u of [-2.2, 0, 2.2]) {
    const a = at(u, 0, 0, 0, p);
    box(a, 1.983, 2.472, 0.079, iron(), 0, 0.813, 0);
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 4; j++)
        box(
          a,
          0.592,
          0.547,
          0.054,
          luminous([0x84a99e, 0x659388, 0x7aa798, 0x8aafb0][j], 0.34),
          i * 0.623,
          0.897 + j * 0.587,
          0.06,
        );
    for (const d of [-1, 1]) post(a, d * 1.034, 0.136, 0.087, 3.674, 0.088, trim());
    box(a, 2.157, 0.106, 0.282, marble(), 0, 0.73, 0.045);
    sprig(a, 'ivy', -0.416, 2.602, 0.195, 1.39, u * 0.031);
    sprig(a, 'marigold', 0.316, 0.842, 0.181, 0.591, 0.06);
  }
}
export function fernery(r) {
  const g = r.fixed;
  botanicalWindows(r, -5.632, 0, PI / 2);
  for (const [x, z, s, k] of [
    [-4.669, -4.62, 2.611, 'hazel'],
    [4.474, -4.24, 2.43, 'fan'],
    [4.823, 4.416, 1.856, 'fern'],
    [-3.882, -3.533, 1.34, 'roses'],
    [3.524, 3.564, 0.955, 'marigold'],
    [3.931, -3.034, 1.097, 'caladium'],
    [2.517, -4.673, 1.334, 'fern'],
    [-2.383, -4.736, 0.856, 'marigold'],
    [-4.713, 4.081, 1.514, 'roses'],
  ]) {
    vase(g, x, z, s, k);
    r.block(x, z, s * 0.26, s * 0.26, s * 0.239);
  }
  const trough = at(0, 0, -4.56, 0, g);
  for (const side of [-1, 1]) {
    const u = 2.91 * side;
    tube(trough, [u, 0, 0], [u, 3.206, 0], 0.043);
    tube(trough, [u, 3.206, 0], [u, 3.206, 7.5], 0.041);
    for (let j = 0; j < 4; j++) {
      const v = j * 2;
      rod(trough, [u, 3.18, v], [u, 2.47, v], 0.012, iron());
      cyl(trough, 0.182, 0.138, 0.206, copper(), u, 2.286, v, 12);
      sprig(trough, 'ivy', u, 1.994, v, 0.862, 0.062);
    }
  }
  easel(
    r,
    3.939,
    1.364,
    'Sun log',
    [
      ['Fernery daybook', 'The roof lamp is still burning. I miss the way it moved when the sky moved.'],
      ['A small sketch', 'A little sun catches the beam. A thin wire runs from it to the Camera House latch.'],
      ['A second hand', 'The other sun is just for me.'],
    ],
    -PI * 0.588,
  );
  mirrorGarden(r, 'fernry', 'fern', [
    ['Brine, down a pipe', 'You lit the old trellis. Let me guess. Your entire head is full of dust.'],
    ['You', 'And a small green caterpillar.'],
  ]);
}
export function winterSun(r) {
  const g = r.fixed;
  for (const [x, z] of [
    [-4.771, -4.579],
    [4.84, -4.716],
    [-4.629, 4.719],
    [4.675, 4.873],
  ]) {
    post(g, x, z, 0, 4.082, 0.263, marble());
    r.block(x, z, 0.432, 0.432, 4.09);
    ring(g, x, 0.507, z, 0.237, 0.041, copper(), true);
    ring(g, x, 3.527, z, 0.247, 0.041, copper(), true);
    sprig(g, 'ivy', x, 2.554, z, 1.477, x);
  }
  const sky = at(0, 2.91, 0, 0, g);
  for (let i = 0; i < 4; i++) {
    const e = ring(sky, 0, 0, 0, 2.473 - i * 0.438, 0.024, brass(), true);
    e.rotation.y = i * 0.125;
    mesh(
      sky,
      new T.SphereGeometry(0.166, 15, 12),
      luminous(colors[i % 2], 0.817),
      sin(i * 2.91) * (2.473 - i * 0.438),
      0,
      cos(i * 2.91) * (2.473 - i * 0.438),
    );
  }
  rod(sky, [0, 0, 0], [0, 1.39, 0], 0.025, iron());
  for (const i of [-1, 1]) rod(sky, [i * 2.5, 0, 0], [0, 0.57, 0], 0.017, brass());
  mesh(sky, new T.SphereGeometry(0.452, 23, 18), luminous(0xffb367, 1.08));
  haze(r.live, 0, 2.92, 0, 2.551, 0xffb679, 0.24);
  easel(
    r,
    -3.977,
    1.048,
    'Winter Sun',
    [
      ['An instrument maker', 'Give the sun its gold and the tide its blue. Both lenses must see light together.'],
      [
        'A pencilled repair',
        'The shafts below the floor run in pairs. A driving mirror still turns its neighbour.',
      ],
    ],
    PI * 0.37,
  );
  mirrorGarden(r, 'iris', 'sun', [
    ['Vale', 'Despatch shows two clear signals now. Those mirrors once told us when the roof vents were open.'],
    ['You', 'Both of them?'],
    ['Vale', 'The flowers asked for sun. The cellar asked whether the tide had turned.'],
  ]);
  r.action(
    5.51,
    0.471,
    0.026,
    () => (r.s.shortcut ? null : 'Draw the north bolt'),
    () => r.mark('shortcut'),
    { priority: 1 },
  );
}
function shutters(r) {
  const g = r.fixed;
  const lamps = [];
  const hot = luminous(0xffc469, 0.869),
    cold = flat(0x1e393e);
  for (const side of [-1, 1]) {
    const x = side * 1.949;
    const back = at(x, 0, -5.485, 0, g);
    box(back, 3.3, 2.787, 0.14, trim(), 0, 0.643, 0);
    box(back, 3.215, 2.679, 0.144, mat('siding', 0x38514c), 0, 0.701, 0.036);
    for (const v of [-1, 1]) box(back, 0.113, 3.292, 0.21, brass(), v * 1.611, 0.077, 0.112);
    for (let i = 0; i < 9; i++) {
      const z = -5.293,
        y = 2.859 - Math.floor(i / 3) * 0.816;
      const u = x + ((i % 3) - 1) * 0.901;
      box(g, 0.774, 0.74, 0.097, bronze(), u, y - 0.372, z);
      box(g, 0.701, 0.651, 0.084, iron(), u, y - 0.324, z + 0.047);
      const p = disc(side < 0 ? g : r.live, u, y, z + 0.114, 0.243, 0.041, stencil & (1 << i) ? hot : cold);
      ring(g, u, y, z + 0.163, 0.263, 0.019, brass());
      if (side > 0) lamps.push(p);
    }
    tablet(back, 0, 0.443, 0.243, side < 0 ? 'Object' : 'Image', 1.36);
  }
  const metal = mat('woodtable', 0x875c37);
  for (const side of [-1, 1]) {
    const x = side * 2.046;
    const y = side === -1 ? 0 : 0.821;
    if (y) {
      box(g, 3.812, 0.821, 1.885, metal, x, 0, -2.914);
      box(g, 3.832, 0.047, 1.916, trim(), x, 0.769, -2.914);
      r.block(x, -2.914, 3.812, 1.885, y);
      for (const u of [-1, 1]) post(g, x + u * 1.822, -2, 0.036, 0.85, 0.092, brass());
    }
    for (let i = 0; i < 3; i++) {
      const k = side < 0 ? i : i + 3;
      const name = (side < 0 ? ['Top', 'Middle', 'Bottom'] : ['Left', 'Centre', 'Right'])[i];
      lever(
        r,
        x + (i - 1) * 1.36,
        -3.366,
        'Shift ' + name.toLowerCase() + ' shutter',
        () => r.s.shutter & (1 << k),
        () => {
          r.s.shutter ^= 1 << k;
          const lit = paneMask(r.s.shutter);
          if (lit === inverted && !r.s.image)
            r.mark('image', [
              ['A glass plate', 'A room, upside down. One black paw reaches into the picture to steady a lamp.'],
              ['You', 'The smallest door in this room just opened.'],
            ]);
          else {
            if (lit === stencil && !(r.s.portraits & 2)) {
              r.s.portraits |= 2;
              r.toast(
                'A second exposure',
                'A little boy holds a sheet of black paper. His sister has snipped out a sun.',
              );
            }
            r.save();
          }
        },
        { name, y, condition: () => Math.abs(r.p.pos.y - y) < 0.272 },
      );
    }
  }
  r.animate(() => {
    const bits = paneMask(r.s.shutter);
    for (const [i, cell] of lamps.entries()) cell.material = bits & (1 << i) ? hot : cold;
  });
}
function bronze() {
  return flat(0xaa723d, { roughness: 0.38, metalness: 0.414 });
}
export function cameraHouse(r) {
  const g = r.fixed;
  shutters(r);
  const a = sideTable(g, -3.644, 1.982, 1.886, 0.84, 1.14);
  r.block(-3.644, 1.982, 1.886, 1.14, 0.84);
  box(a, 0.845, 0.664, 0.872, trim(), 0, 0.84, 0);
  for (let i = 0; i < 6; i++)
    box(a, 0.654 - i * 0.062, 0.553 - i * 0.038, 0.052, iron(), 0, 0.891 + i * 0.019, 0.472 + 0.066 * i);
  disc(a, 0, 1.172, 0.875, 0.162, 0.22, brass());
  disc(a, 0, 1.172, 0.996, 0.145, 0.04, flat(0x253446, { roughness: 0.112, metalness: 0.776 }));
  ring(a, 0, 1.172, 1.022, 0.135, 0.014, brass());
  r.block(-3.644, 1.982, 0.87, 1.02, 1.521, 0.84);
  r.action(
    -3.644,
    0.79,
    2.893,
    'Look through the camera',
    () => {
      r.say([
        [
          'You',
          'The lamp stands on the left of the table. In the little box it floats on the right, flame pointing down.',
        ],
        [
          'A boy’s writing',
          'Father got both up and down and left and right backwards. This was a great discovery.',
        ],
      ]);
    },
    { radius: 1.116 },
  );
  easel(
    r,
    2.393,
    2.354,
    'Shutters',
    [
      [
        'Camera House',
        'Set the shutters to the image the pinhole makes. A brass handle inverts every pane on its line.',
      ],
      ['A small hand', 'My sister indulges me by letting me believe that I operate the apparatus.'],
    ],
    -0.704,
  );
  for (const s of [-1, 1]) {
    const x = 4.823 * s;
    const q = rack(g, x, 4.436, 1.72, 2.44, 0.61, (-s * PI) / 2);
    r.block(x, 4.436, 0.598, 1.718, 2.429);
    for (let i = 0; i < 14; i++)
      scroll(q, -0.594 + (i % 5) * 0.263, 0.122 + Math.floor(i / 5) * 0.391, 0, 0.116, 0.568);
  }
}
