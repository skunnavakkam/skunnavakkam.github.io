import {
  T,
  flat,
  mat,
  mesh,
  box,
  cyl,
  rod,
  turned,
  arc,
  at,
  panel,
  cushion,
  canvasTex,
  random,
  tau,
} from './steps-kit.js';
import { homes } from './steps-chart.js';
import { pot } from './steps-garden.js';
const { sin, cos, PI } = Math;
const spruce = () => mat('cedar', 0xb88652, { rough: 0.618 });
const patch = () => mat('wool', 0xdbba84);
const green = () => mat('linen', 0x3c685e);
const wine = () => mat('wool', 0x994635);
function base(b, x, y, z, w, d, h, m = spruce()) {
  for (const xx of [-1, 1])
    for (const zz of [-1, 1]) {
      const u = x + xx * (w * 0.5 - 0.054),
        k = z + zz * (d * 0.5 - 0.054);
      b.wall(u, y, k, 0.076, h, 0.076, b.dark);
      b.spot(u, y, k, 0.293);
    }
  b.wall(x, y + h - 0.075, z, w, 0.075, d, m);
  b.spot(x, y, z, w * 1.447, d * 1.476);
}
function bolt(b, x, y, z, tint) {
  const { g } = b;
  box(g, 0.462, 0.071, 0.365, tint, x, y, z);
  box(g, 0.479, 0.071, 0.339, tint, x, y + 0.074, z - 0.012);
  box(g, 0.488, 0.017, 0.068, patch(), x, y + 0.141, z + 0.052);
}
function basket(b, x, y, z, r = 0.398, h = 0.46, angle = 0) {
  const holder = at(x, y, z, angle, b.g);
  const fibre = mat('cane', 0xb47a43);
  turned(
    holder,
    0,
    0,
    0,
    [
      [0, 0],
      [r * 0.74, 0.03],
      [r * 0.959, h * 0.78],
      [r, h * 0.95],
      [r * 0.971, h],
      [r * 0.832, h],
      [r * 0.684, 0.088],
      [0, 0.061],
    ],
    fibre,
    15,
  );
  for (const n of [0, 0.043])
    mesh(holder, new T.TorusGeometry(r * 0.938, 0.021, 5, 20), b.dark, 0, h - n, 0).rotation.x = PI / 2;
  for (const d of [-1, 1]) {
    const u = d * r * 0.934;
    arc(
      holder,
      [
        [u, h - 0.066, -0.09],
        [u * 1.12, h + 0.043, -0.076],
        [u * 1.12, h + 0.063, 0.049],
        [u, h - 0.066, 0.104],
      ],
      0.017,
      fibre,
      7,
    );
  }
  b.round(x, z, r * 0.931, y, y + h);
  b.spot(x, y, z, r * 3.156);
  const quilt = box(holder, r * 1.175, 0.115, r * 1.055, green(), 0, h - 0.081, 0);
  quilt.rotation.y = 0.183;
  box(holder, r * 1.071, 0.065, r * 0.81, patch(), 0, h + 0.011, 0.013).rotation.y = -0.316;
}
function rug(b, x, y, z, w, d, m) {
  const { g } = b;
  box(g, w, 0.009, d, m, x, y + 0.001, z, 0.874).castShadow = false;
  for (const q of [-1, 1]) {
    box(g, w - 0.075, 0.007, 0.071, patch(), x, y + 0.008, z + q * (d * 0.5 - 0.117), 0.17).castShadow = false;
    box(g, w - 0.184, 0.007, 0.022, patch(), x, y + 0.008, z + q * (d * 0.5 - 0.212), 0.17).castShadow = false;
  }
}
function tub(b, x, y, z) {
  const { g, wall, iron, brass } = b;
  const soap = flat(0x8caaa3, { roughness: 0.269, metalness: 0.3 }),
    enamel = flat(0xced2b6, { roughness: 0.349 });
  const block = mat('siding', 0x3f6156);
  wall(x, y, z, 1.623, 0.766, 0.644, block);
  wall(x, y + 0.764, z, 1.687, 0.054, 0.734, enamel);
  for (const u of [-0.401, 0.401]) {
    const xx = x + u;
    box(g, 0.738, 0.669, 0.068, soap, xx, y + 0.056, z + 0.329);
    box(g, 0.646, 0.571, 0.034, block, xx, y + 0.107, z + 0.361);
    box(g, 0.319, 0.052, 0.049, brass, xx, y + 0.571, z + 0.399);
  }
  box(g, 1.299, 0.034, 0.518, soap, x, y + 0.823, z);
  box(g, 1.213, 0.029, 0.452, flat(0x375356), x, y + 0.833, z);
  for (const side of [-1, 1]) {
    const xx = x + side * 0.207;
    cyl(g, 0.035, 0.043, 0.096, brass, xx, y + 0.857, z - 0.231, 10);
    cyl(g, 0.061, 0.041, 0.017, iron, xx, y + 0.948, z - 0.233, 8);
  }
  arc(
    g,
    [
      [x, 0.846 + y, z - 0.264],
      [x, 1.145 + y, z - 0.264],
      [x, 1.179 + y, z + 0.041],
      [x, 1.066 + y, z + 0.077],
    ],
    0.026,
    brass,
  );
}
function washroom(b) {
  const h = homes.wash,
    y = h.y + 0.086;
  const { g, wall, iron, brass } = b;
  const pane = flat(0x4b6767, { roughness: 0.213, metalness: 0.19 });
  const aid = flat(0x537765);
  const wood = spruce();
  // The wringers have an open jaw, a cranked handle and an old brass badge.
  for (const xx of [-23.462, -22.451]) {
    const zz = 30.695;
    wall(xx, y, zz, 0.919, 0.944, 0.854, flat(0xb3bfaf));
    box(g, 0.907, 0.186, 0.079, aid, xx, y + 0.713, zz + 0.427);
    const p = at(xx, y + 0.371, zz + 0.431, 0, g);
    mesh(p, new T.TorusGeometry(0.309, 0.041, 6, 21), pane);
    cyl(p, 0.288, 0.281, 0.028, iron, 0, -0.011, 0, 20).rotation.x = PI / 2;
    cyl(p, 0.219, 0.219, 0.021, pane, 0, -0.008, 0.041, 18).rotation.x = PI / 2;
    for (const s of [-1, 1]) {
      cyl(p, 0.053, 0.051, 0.038, brass, s * 0.308, 0.399, 0.057).rotation.x = PI / 2;
      box(p, 0.051, 0.431, 0.089, aid, s * 0.346, 0.573, -0.273);
    }
    for (const k of [1.109, 1.271])
      cyl(g, 0.069, 0.071, 0.634, wood, xx, y + k - 0.317, zz + 0.16).rotation.z = PI / 2;
    arc(
      g,
      [
        [xx + 0.341, y + 1.109, zz + 0.159],
        [xx + 0.418, y + 1.109, zz + 0.159],
        [xx + 0.417, y + 1.05, zz + 0.279],
        [xx + 0.404, y + 0.953, zz + 0.259],
      ],
      0.016,
      iron,
    );
  }
  tub(b, -20.912, y, 30.641);
  // Linen shelves leave the low return chute open.
  for (const z of [32.042, 34.919]) for (const x of [-18.506, -18.067]) wall(x, y, z, 0.08, 1.516, 0.075, wood);
  for (let j = 0; j < 3; j++) {
    const yy = y + 0.243 + j * 0.476;
    wall(-18.272, yy, 33.481, 0.544, 0.064, 2.969, wood);
    for (let k = 0; k < 6; k++) {
      const z = 32.327 + k * 0.444;
      bolt(b, -18.279, yy + 0.064, z, [green(), wine(), patch()][(k + j) % 3]);
      if ((j + k) % 2) bolt(b, -18.284, yy + 0.214, z, patch());
    }
  }
  for (const [x, z, r] of [
    [-23.229, 34.982, 0.39],
    [-22.747, 35.383, 0.264],
    [-19.118, 35.482, 0.371],
  ])
    basket(b, x, y, z, r, r * 1.11, x);
  base(b, -23.598, y, 32.663, 0.927, 1.758, 0.739);
  const plan = at(-23.503, y + 0.779, 32.625, -PI / 2, g);
  box(plan, 1.126, 0.055, 0.682, mat('sail', 0xffda98), 0, 0, 0);
  for (const d of [-1, 1]) cyl(plan, 0.098, 0.097, 0.698, patch(), d * 0.489, -0.309, 0, 11).rotation.x = PI / 2;
  for (let j = 0; j < 6; j++) box(plan, 0.507, 0.006, 0.021, iron, 0, 0.058, 0.246 - j * 0.092);
  rug(b, -21.371, y, 33.224, 2.989, 2.271, wine());
  for (let j = 0; j < 3; j++) {
    const z = 31.958 + j * 0.596;
    const a = [h.a + 0.18, y + 1.873, z],
      u = [h.b - 0.18, y + 1.897, z];
    arc(g, [a, [h.x, y + 1.628, z + 0.081], u], 0.013, mat('sail', 0xefddbc), 21);
    for (let k = 0; k < 3; k++) {
      const xx = h.a + 0.886 + 1.67 * k;
      const yy = y + 1.641 + Math.abs(xx - h.x) * 0.049;
      box(g, 0.773, 0.549, 0.037, [wine(), green(), patch()][(k + j) % 3], xx, yy - 0.509, z + 0.067);
      for (const s of [-1, 1]) box(g, 0.033, 0.116, 0.047, wood, xx + 0.277 * s, yy - 0.058, z + 0.078);
    }
  }
}
function cot(b, x, y, z, key = 0) {
  const { g, dark } = b;
  const linen = [wine(), green(), patch()][key % 3];
  base(b, x, y, z, 0.924, 1.694, 0.257, dark);
  b.hit(x, z, 0.897, 1.647, y + 0.257, y + 0.456);
  box(g, 0.899, 0.091, 1.654, mat('linen', 0xc0b594), x, y + 0.255, z);
  box(g, 0.966, 0.133, 1.112, linen, x, y + 0.346, z + 0.256);
  for (const u of [-0.15, -0.089]) box(g, 0.969, 0.014, 0.024, patch(), x, y + 0.471, z + u);
  cushion(g, x, y + 0.446, z - 0.517, 0.693, 0.178, 0.363, mat('linen', 0xf2d69e), 0.054);
}
function lodge(b) {
  const h = homes.hall,
    y = h.y + 0.086;
  const { g, wall, iron, dark } = b;
  // The sleeping alcoves face the common table and the high shelter sign.
  for (const z of [11.693, 14.338]) {
    cot(b, -15.063, y, z, 0);
    cot(b, -21.281, y, z, 1);
  }
  rug(b, -18.18, y, 13.047, 3.816, 4.738, green());
  const display = mat('cedar', 0x976536);
  wall(-18.132, y, 10.614, 3.244, 0.637, 0.723, display);
  wall(-18.134, y + 0.631, 10.612, 3.419, 0.071, 0.817, spruce());
  for (const s of [-1, 1]) {
    bolt(b, h.x + 1.305 * s, y + 0.712, 10.746, patch());
    bolt(b, h.x + 1.315 * s, y + 0.86, 10.722, wine());
    box(g, 0.426, 1.436, 0.124, wine(), h.x + 2.579 * s, y + 0.972, 10.143);
    for (let k = 0; k < 3; k++) {
      const xx = h.x + 2.579 * s,
        yy = y + 1.481 + k * 0.23;
      rod(g, [xx - 0.149, yy, 10.246], [xx, yy + 0.094, 10.246], 0.022, b.brass, true);
      rod(g, [xx + 0.149, yy, 10.246], [xx, yy + 0.094, 10.246], 0.022, b.brass, true);
    }
  }
  box(g, 3.436, 1.485, 0.116, dark, h.x, y + 1.158, 10.163);
  const map = canvasTex(864, 384, (c, w, H) => {
    c.fillStyle = '#204951';
    c.fillRect(0, 0, w, H);
    c.textAlign = 'center';
    c.fillStyle = '#f3dcac';
    c.font = 'bold 34px Georgia';
    c.fillText('The Hundred Steps', 432, 46);
    const dice = random(77);
    for (let n = 0; n < 5; n++) {
      c.fillStyle = ['#7e9f87', '#61856c', '#597a6f', '#3a675f', '#2a574e'][n];
      c.beginPath();
      c.moveTo(0, H);
      for (let j = 0; j <= 120; j++) {
        c.lineTo(
          (w * j) / 120,
          177 + n * 35 + sin(0.063 * j + n * 0.88) * 53 + cos(0.137 * j + n) * 22 - dice() * 11,
        );
      }
      c.lineTo(w, H);
      c.fill();
    }
    c.lineWidth = 7;
    c.strokeStyle = '#eabf69';
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(298, 378);
    for (const [a, k, u, v, x, z] of [
      [254, 298, 566, 362, 516, 293],
      [490, 248, 267, 277, 288, 196],
      [304, 157, 534, 218, 555, 137],
      [569, 107, 514, 92, 424, 84],
    ])
      c.bezierCurveTo(a, k, u, v, x, z);
    c.stroke();
    c.fillStyle = '#fed38b';
    for (const [x, z] of [
      [298, 379],
      [517, 293],
      [289, 197],
      [556, 137],
      [424, 84],
    ]) {
      c.beginPath();
      c.arc(x, z, 13, 0, tau);
      c.fill();
    }
  });
  mesh(
    g,
    new T.PlaneGeometry(3.291, 1.405),
    new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.268 }),
    h.x,
    y + 1.893,
    10.236,
  );
  for (let k = 0; k < 5; k++) {
    const xx = h.x - 0.758 + k * 0.373;
    box(g, 0.309, 0.024, 0.411, mat('sail', 0xffdfa4), xx, y + 0.716, 10.74);
    for (let i = 0; i < 3; i++) box(g, 0.227, 0.005, 0.011, iron, xx, y + 0.741, 10.616 + i * 0.067);
  }
  basket(b, -16.409, y, 14.932, 0.347, 0.306);
  basket(b, -19.835, y, 14.869, 0.338, 0.287);
}
function nursery(b) {
  const h = homes.glass,
    y = h.y + 0.086;
  const { g, dark } = b;
  for (const d of [-1, 1]) {
    const x = h.x + d * 2.684;
    for (let i = 0; i < 2; i++) {
      const z = h.z + (i === 0 ? -1.28 : 1.28);
      base(b, x, y, z, 0.858, 2.439, 0.607);
      for (let j = 0; j < 3; j++)
        pot(
          b,
          x,
          y + 0.619,
          z + (j - 1) * 0.759,
          0.779 + sin(i * j + x) * 0.232,
          ['marigold', 'houseplant', 'fan'][j],
        );
      for (const s of [-1, 1]) {
        const xx = x + s * 0.387;
        box(g, 0.042, 0.106, 2.448, dark, xx, y + 0.609, z);
      }
    }
  }
  for (const d of [-1, 1]) {
    const x = h.x + 1.621 * d;
    cot(b, x, y, 12.026, 2);
    basket(b, x, y, 14.147, 0.413, 0.397);
    const cord = flat(0x584f38);
    rod(g, [x, y + 1.836, 13.425], [x, y + 3.828, 13.425], 0.016, cord);
    turned(
      g,
      x,
      y + 1.683,
      13.425,
      [
        [0, 0],
        [0.256, 0.115],
        [0.293, 0.159],
        [0.299, 0.217],
        [0.261, 0.222],
        [0, 0.179],
      ],
      mat('stucco', 0xaa5032),
    );
    b.put('ivy', x, y + 0.994, 13.425, 0.888, d * 1.032);
    b.put('leaves', x, y + 1.884, 13.419, 0.724, 1.51);
  }
  rug(b, h.x, y, 13.758, 1.976, 3.197, mat('plaid', 0xb88761));
  base(b, h.x, y, 10.897, 2.869, 0.779, 0.662);
  for (const d of [-1, 1]) {
    bolt(b, h.x + d * 0.899, y + 0.673, 10.94, green());
    bolt(b, h.x + d * 0.901, y + 0.824, 10.94, patch());
    pot(b, h.x + d * 2.299, y, 15.438, 1.467, 'houseplant');
  }
  b.wall(h.x, y + 0.663, 10.944, 0.847, 0.136, 0.48, dark);
  for (let i = 0; i < 4; i++) box(g, 0.16, 0.076, 0.394, patch(), h.x + (i - 1.5) * 0.185, y + 0.799, 10.96);
}
function loft(b) {
  const h = homes.attic,
    y = h.y + 0.086;
  const { wall, g, dark, brass } = b;
  const finish = y + 2.374;
  wall(19.107, finish - 0.11, -0.512, 5.942, 0.111, 2.629, spruce(), { dry: true });
  for (const s of [-1, 1]) {
    wall(19.123 + s * 2.839, y, 0.603, 0.148, 2.305, 0.144, dark);
    box(g, 0.184, 0.247, 0.189, brass, 19.122 + s * 2.843, y + 0.135, 0.601);
  }
  // A shelf, the flat top of the instrument case, a stack of drawers
  // and the narrow sleeping loft. Each rise is a normal cat-sized bound.
  for (const [x, z, w, d, r] of [
    [15.853, 3.521, 1.194, 1.165, 0.548],
    [15.888, 2.304, 1.187, 1.154, 1.062],
    [15.826, 0.986, 1.199, 1.142, 1.592],
    [15.745, -0.328, 1.319, 1.127, 2.131],
  ]) {
    wall(x, y, z, w, r, d, mat('siding', 0x694633));
    box(g, w + 0.092, 0.074, d + 0.091, spruce(), x, y + r - 0.073, z);
    for (let n = 0; n < Math.floor(r / 0.213); n++) {
      const yy = y + 0.132 + 0.203 * n;
      box(g, 0.066, 0.169, d - 0.106, mat('cedar', 0xb77a50), x + w * 0.5, yy - 0.084, z);
      box(g, 0.099, 0.048, 0.188, brass, x + w * 0.5 + 0.053, yy - 0.018, z);
    }
  }
  rug(b, h.x, y, 2.239, 3.557, 3.162, wine());
  base(b, 21.781, y, 2.494, 0.853, 2.034, 0.836);
  for (let j = 0; j < 8; j++) {
    const zz = 1.722 + j * 0.206;
    box(g, 0.382, 0.352, 0.17, [patch(), dark, green(), wine()][j % 4], 21.812, y + 0.838, zz);
    box(g, 0.407, 0.031, 0.182, brass, 21.808, y + 0.941, zz);
  }
  // A drying rack, facing the view across the shower.
  box(g, 3.283, 0.103, 0.067, dark, 19.282, finish + 0.727, -1.612);
  for (const u of [-1, 1]) {
    box(g, 0.072, 0.822, 0.084, brass, 19.282 + u * 1.482, finish, -1.612);
    box(g, 0.621, 0.456, 0.071, green(), 19.282 + u * 1.179, finish + 0.348, -1.604);
  }
  basket(b, 21.243, finish, -1.035, 0.293, 0.276);
  b.glow(19.086, finish + 0.771, -0.479, 2.69, 4.397);
  for (const d of [-1, 1]) {
    box(g, 0.128, 0.309, 0.125, b.light, 19.046 + 1.527 * d, finish + 0.153, -1.496);
  }
  panel(g, h.x, y + 1.506, -1.893, 1.884, 0.397, 'THE STARLING');
}
export function furnish(b) {
  washroom(b);
  lodge(b);
  nursery(b);
  loft(b);
}
