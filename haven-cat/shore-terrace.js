import {
  T,
  at,
  flat,
  box,
  mat,
  cyl,
  rod,
  turned,
  egg,
  brass,
  iron,
  white,
  blue,
  linen,
  boards,
  cedar,
  object,
  plaque,
  disc,
  shade,
  join,
} from './shore-art.js';
import { roof, bulbs, bench, barrel, crate, lamps, pot } from './shore-joinery.js';
import { palm, rushes } from './shore-hills.js';
import { sand, DECK } from './shore-coast.js';
import { picnic } from './shore-ticket.js';
const { sin, cos, PI, max } = Math;
const H = DECK;
export function awning(g, x, y, z, w, d, dir = 0, color = 0xbc4836) {
  const p = at(x, y, z, dir, g);
  const angle = 0.264,
    l = d / cos(angle);
  const white = linen(),
    tint = mat('sail', color);
  const n = Math.ceil(w / 0.391);
  const v = at(0, 0, 0, 0, p);
  v.rotation.x = angle;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5 - n / 2) * w) / n;
    const m = i % 2 ? white : tint;
    box(v, w / n + 0.001, 0.026, l, m, u, 0, l * 0.5, 0.91);
    box(p, w / n + 0.001, 0.141, 0.028, m, u, -l * sin(angle) - 0.122, d, 0.83);
    egg(p, u, -l * sin(angle) - 0.121, d, (0.5 * w) / n, 0.068, 0.019, m);
  }
  for (const s of [-1, 1])
    rod(p, [s * (w * 0.5 - 0.045), -0.776, 0], [s * (w * 0.5 - 0.045), -l * sin(angle), d], 0.019, iron());
}
export function rail(a, x0, z0, x1, z1, y, spacing = 2.44) {
  const g = a.fixed;
  const w = Math.abs(x1 - x0),
    d = Math.abs(z1 - z0);
  const n = Math.ceil(max(w, d) / spacing);
  for (let i = 0; i <= n; i++) {
    const k = x0 + ((x1 - x0) * i) / n,
      u = z0 + ((z1 - z0) * i) / n;
    cyl(g, 0.062, 0.089, 0.902, iron(), k, y, u, 8);
    egg(g, k, y + 0.909, u, 0.077, 0.063, 0.077, brass(), 8);
  }
  for (const h of [0.369, 0.831]) rod(g, [x0, y + h, z0], [x1, y + h, z1], 0.033, iron());
  a.block((x0 + x1) / 2, (z0 + z1) / 2, w + 0.089, d + 0.089, y + 0.895, y + 0.279);
}
function pie(g, x, z, m) {
  cyl(g, 0.118, 0.112, 0.014, white(), x, 0.019, z, 24);
  cyl(g, 0.086, 0.069, 0.037, mat('stucco', 0xcc8232), x, 0.036, z, 12);
  cyl(g, 0.073, 0.073, 0.01, m, x, 0.072, z, 12);
  for (let i = 0; i < 7; i++)
    egg(
      g,
      x + 0.05 * cos((i * 6.28) / 7),
      0.088,
      z + 0.05 * sin((i * 6.28) / 7),
      0.012,
      0.012,
      0.012,
      flat(0xffedbc),
      6,
    );
}
function feast(a) {
  const blanket = at(90.227, H + 0.011, 31.066, 0.072, a.live);
  const m = mat('plaid', 0xf3dfcb);
  box(blanket, 2.71, 0.012, 1.953, m, 0, 0, 0, 1.312);
  for (const s of [-1, 1]) box(blanket, 0.046, 0.0121, 1.969, linen(), s * 1.342, 0.001, 0);
  const centre = at(0.201, 0.01, 0, 0, blanket);
  picnic(centre, 0.762, 0, -0.55, 0.323);
  object(centre, 'kettle', -0.403, 0.021, -0.457, 0.204, 1.642);
  for (let i = 0; i < 4; i++) {
    const x = 0.471 * cos(i * 1.57 + 0.315),
      z = 0.35 * sin(i * 1.57 + 0.315);
    object(centre, 'mug', x, 0.021, z, 0.091, i);
    pie(centre, x + 0.141, z + 0.101, flat([0xc87c36, 0x862e37, 0xb64d31, 0xdd9c43][i]));
  }
  const fruit = at(0.053, 0, 0.134, 0.36, centre);
  turned(
    fruit,
    0,
    0.015,
    0,
    [
      [0, 0],
      [0.091, 0],
      [0.152, 0.053],
      [0.146, 0.066],
      [0.077, 0.012],
      [0, 0.012],
    ],
    blue(),
    24,
  );
  for (let i = 0; i < 6; i++)
    egg(
      fruit,
      0.089 * sin((i * PI) / 3),
      0.081,
      0.088 * cos((i * PI) / 3),
      0.044,
      0.047,
      0.044,
      flat(i % 3 === 0 ? 0xc55727 : 0xec9d23),
      8,
    );
  object(fruit, 'cheese', -0.251, 0.021, 0.012, 0.077, 1.14);
  const stack = at(0.426, 0.01, -0.469, -0.063, centre);
  const bread = mat('stucco', 0xeec687);
  for (let j = 0; j < 3; j++) {
    const h = j * 0.061;
    box(stack, 0.191, 0.025, 0.144, bread, 0, 0.003 + h, 0);
    box(stack, 0.183, 0.013, 0.163, flat(0xa95242), 0, 0.027 + h, 0);
    box(stack, 0.192, 0.028, 0.141, bread, 0, 0.037 + h, 0);
  }
  join(blanket);
  a.on(() => {
    blanket.visible = !!a.s.lunch || a.s.tide >= 2 || a.s.gilly === 4 || a.s.tuck === 4 || a.s.minnow === 4;
  });
}
function stand(a) {
  const g = a.fixed;
  const paint = mat('stucco', 0xf6dba9);
  const sea = mat('stucco', 0x286862);
  box(g, 15.091, H - 0.041, 10.048, mat('stone', 0xa98b71), 93.445, 0, 33);
  box(g, 15.093, 0.058, 10.05, boards(), 93.445, H - 0.056, 33, 2.74);
  a.block(93.445, 33, 15.093, 10.05, H, 0, 'quay');
  rail(a, 86.058, 28.147, 100.801, 28.147, H);
  rail(a, 86.058, 28.187, 86.058, 31.317, H);
  rail(a, 100.82, 28.167, 100.82, 31.642, H);
  for (const [x, z] of [
    [97.917, 29.889],
    [95.125, 29.799],
  ]) {
    object(g, 'bistro', x, H, z, 1.052, 0.708 * x);
    a.pillar(x, z, 0.514, H + 0.946, H);
    shade(g, x, H, z, 1.975, 1.744);
  }
  const x = 94.03,
    z = 35.79;
  box(g, 9.22, 2.776, 3.42, paint, x, H, z);
  box(g, 9.313, 0.831, 3.475, sea, x, H, z);
  a.block(x, z, 9.341, 3.52, H + 3.289, H, 'wall');
  roof(g, x, H + 2.795, z, 10.143, 4.081, 1.07);
  for (const side of [-1, 1]) {
    const v = z + side * 1.722,
      dir = side === 1 ? 0 : PI;
    const p = at(x, H, v, dir, g);
    box(p, 8.79, 0.152, 0.081, blue(), 0, 2.41, 0);
    for (let i = 0; i < 6; i++) {
      const u = -3.477 + i * 1.391;
      box(p, 1.304, 1.347, 0.122, white(), u, 0.875, 0);
      box(p, 1.171, 1.174, 0.028, flat(0x25525b, { roughness: 0.22 }), u, 0.964, 0.077);
      box(p, 0.042, 1.224, 0.051, white(), u, 0.947, 0.089);
      box(p, 1.197, 0.06, 0.071, white(), u, 1.82, 0.096);
      if (i % 2 === 0) {
        box(p, 1.268, 0.172, 0.228, cedar(0xca9362), u, 0.851, 0.221);
        for (let k = 0; k < 3; k++) {
          object(p, 'leaves', u + (k - 1) * 0.36, 1.004, 0.213, 0.256, 0.33 * k);
          object(p, 'marigold', u + (k - 1) * 0.36, 1.022, 0.23, 0.401, 1.32 * k);
        }
      }
    }
    box(p, 8.71, 0.093, 0.37, blue(), 0, 0.818, 0.153);
    awning(p, 0, 2.278, 0.068, 8.86, side === -1 ? 1.45 : 1, 0.0);
    plaque(p, 0, 2.485, 0.043, 3.772, 0.336, 'THE APRICOT • TEA GARDEN', 0, '#1b544d');
    a.block(x, v + side * 0.185, 8.61, 0.371, H + 1.027, H + 0.805);
  }
  for (const dx of [-4.623, 4.623]) {
    const panel = at(x + dx, H, 35.81, dx < 0 ? -PI * 0.5 : PI * 0.5, g);
    box(panel, 1.187, 2.31, 0.069, blue(), 0, 0, 0);
    box(panel, 0.92, 0.83, 0.045, flat(0x334849), 0, 1.14, 0.032);
    box(panel, 0.087, 0.87, 0.039, white(), 0, 1.112, 0.063);
    disc(panel, 0.418, 0.884, 0.071, 0.06, 0.073, brass());
    plaque(panel, 0, 1.292, 0.091, 0.694, 0.143, 'Open');
    for (const s of [-1, 1]) pot(panel, s * 0.937, 0.016, 0.42, 0.76, s === 1 ? 'aloe' : 'marigold');
  }
  for (const [u, v] of [
    [87.4, 28.952],
    [99.451, 29.473],
    [100.17, 32.767],
    [86.81, 34.361],
  ])
    pot(g, u, H, v, 1.286, 'aloe');
  for (const [u, v] of [
    [89.43, 28.97],
    [98.68, 33.18],
  ])
    lamps(a, u, H, v, 2.379);
  bulbs(g, [89.43, H + 2.223, 28.97], [98.68, H + 2.283, 33.18], 0.302);
  bench(a, 86.658, H, 29.642, PI * 0.5);
  bench(a, 92.31, H, 28.73, 0);
  barrel(g, 88.61, H, 36.85, 0.721);
  a.pillar(88.61, 36.85, 0.217, H + 0.721, H);
  crate(g, 87.453, H, 36.014);
  a.block(87.453, 36.014, 0.618, 0.467, H + 0.46, H);
  // An open sunshade over the children's end of the terrace.
  const shadeMat = mat('sail', 0xe8bd77, { side: T.DoubleSide });
  for (const [u, v] of [
    [87.462, 29.191],
    [87.419, 33.261],
    [92.821, 32.766],
    [92.811, 29.141],
  ]) {
    cyl(g, 0.043, 0.067, 2.96, iron(), u, H, v);
    egg(g, u, H + 2.986, v, 0.061, 0.067, 0.061, brass());
    a.pillar(u, v, 0.063, H + 2.962, H);
  }
  for (const [corner, m] of [
    [
      [
        [87.466, 2.79, 29.19],
        [87.418, 2.48, 33.257],
        [92.811, 2.718, 32.773],
      ],
      shadeMat,
    ],
    [
      [
        [92.812, 2.887, 32.776],
        [92.809, 2.521, 29.136],
        [87.466, 2.879, 29.19],
      ],
      mat('sail', 0x427874, { side: T.DoubleSide }),
    ],
  ]) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(corner.flat(), 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0, 2, 3, 2], 2));
    geo.computeVertexNormals();
    const shade = new T.Mesh(geo, m);
    shade.castShadow = shade.receiveShadow = true;
    shade.position.y = H;
    g.add(shade);
    for (const [i, p] of corner.entries())
      rod(
        g,
        p.map((k, j) => (j === 1 ? k + H : k)),
        corner[(i + 1) % 3].map((k, j) => (j === 1 ? k + H : k)),
        0.014,
        brass(),
      );
  }
  feast(a);
}
function van(a) {
  const x = 77.1,
    z = 44.692,
    y = 2.821;
  const g = at(x, y, z, 0, a.fixed);
  const red = mat('stucco', 0xa03829),
    tan = mat('stucco', 0xf0c680),
    trim = flat(0xeee0bb);
  const pane = flat(0x324f56, { roughness: 0.34 });
  box(g, 4.48, 0.461, 1.746, red, 0, 0.322, 0);
  box(g, 3.12, 1.212, 1.728, tan, 0.719, 0.749, 0);
  box(g, 4.33, 0.107, 1.827, trim, 0.064, 1.926, 0);
  box(g, 4.162, 0.044, 1.702, red, 0.061, 2.031, 0);
  box(g, 1.15, 0.491, 1.778, red, -1.627, 0.527, 0);
  box(g, 1.165, 0.862, 1.65, pane, -1.566, 1.048, 0);
  box(g, 0.979, 0.074, 1.745, red, -1.685, 1.011, 0);
  for (const s of [-1, 1]) {
    const p = at(0, 0, s * 0.852, s === 1 ? 0 : PI, g);
    const u = s * 0.788;
    box(p, 0.104, 0.946, 0.067, red, -2.103 * s, 1, 0);
    box(p, 0.072, 0.933, 0.084, trim, -1.557 * s, 1, 0);
    box(p, 0.181, 0.04, 0.114, iron(), -1.19 * s, 0.911, 0.063);
    plaque(p, u, 1.471, 0.018, 2.651, 0.671, 'THE BAY POST', 0, '#eec47e', '#792c22');
    plaque(p, u, 1.015, 0.019, 1.92, 0.225, 'SATURDAY EDITION', 0, '#a03829', '#f0ce83', 'sans');
    for (const i of [-1, 1]) {
      const v = i * 1.487;
      disc(p, v, 0.363, 0.03, 0.344, 0.19, flat(0x282628), 24);
      disc(p, v, 0.363, 0.122, 0.206, 0.047, trim, 24);
      disc(p, v, 0.363, 0.161, 0.136, 0.041, red, 18);
      disc(p, v, 0.363, 0.187, 0.058, 0.046, brass(), 12);
    }
    egg(g, -2.246, 0.738, s * 0.637, 0.079, 0.113, 0.107, trim);
    egg(g, 2.232, 0.515, s * 0.697, 0.083, 0.073, 0.071, red);
  }
  box(g, 0.091, 0.157, 1.811, iron(), -2.211, 0.422, 0);
  box(g, 0.074, 0.552, 0.796, iron(), -2.231, 0.521, 0);
  for (let j = 0; j < 9; j++) box(g, 0.031, 0.482, 0.023, trim, -2.27, 0.571, -0.328 + j * 0.082);
  shade(g, 0, 0, 0, 5.986, 2.652);
  a.block(x, z, 4.58, 1.873, y + 2.034, y + 0.273);
  for (const u of [-1.49, 1.49]) a.block(x + u, z, 0.662, 2.12, y + 0.733, y - 0.077);
}
export function terrace(a, leave) {
  const g = a.fixed;
  // A pedestrian strip connects the open strand to the old boatworks.
  box(g, 108, 0.093, 3.78, mat('path', 0xe4c5a7), 98, H - 0.071, 39.91, 2.17);
  a.block(98, 39.91, 108, 3.78, H + 0.022, 0, 'road');
  for (const z of [38.081, 41.747]) box(g, 108, 0.041, 0.119, mat('sandstone', 0xe8c4ad), 98, H, z);
  for (const x of [49.427, 58.846, 69.71, 83.821, 102.781, 113.2, 144.9]) {
    palm(a, x, 37.143, 5.63 + 1.462 * cos(x));
    for (let i = 0; i < 3; i++) rushes(a, x + 0.451 * cos(2 * i), 37.16 + 0.442 * sin(2 * i), 0.42, 11);
  }
  for (const [u, v] of [
    [51.73, 42.448],
    [65.54, 42.47],
    [95.56, 42.485],
    [109.981, 42.51],
    [135.599, 42.818],
  ]) {
    bench(a, u, sand(u, v) + 0.016, v, PI);
    lamps(a, u - 1.232, H, v, 2.611);
  }
  for (const x of [57, 69.351, 82.781, 104.166, 114.684, 142.723]) {
    lamps(a, x, H, 42.237, 2.814);
  }
  for (const x of [74.882, 81.166]) {
    pot(g, x, H, 37.13, 1.237, 'marigold');
    a.pillar(x, 37.13, 0.179, H + 0.72, H);
  }
  van(a);
  stand(a);
  picnic(g, 76.788, H + 0.027, 41.108, 0.646);
  a.action(76.788, H + 0.246, 41.108, 'Check the basket', leave, { radius: 1.29 });
}
