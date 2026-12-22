// A void below one of the landings. The upper landing is still the public
// path. The join to the glen is below and reached on the old stream steps.
import { X } from './steps-chart.js';
import { flat, mat, box, cyl, turned, at } from './steps-kit.js';

export const low = 1.524;
export const underneath = (x, y, z) => x < -2.699 && x > -8.49 && z > 31.148 && z < 38.012 && y < 2.823;
export function undercroft(b, a, k, v, q) {
  const { g, wall, iron, dark, rock, tiles, brass } = b;
  const w = v - a,
    d = q - k,
    u = (a + v) / 2,
    z = (k + q) / 2;
  const lime = mat('stucco', 0xc99372),
    wood = mat('deck', 0x9a6436);
  const slate = mat('slate', 0x915e52);
  const y = low;
  const top = 2.927;
  const panel = (x, z, w, d, h = 0.028, t = top, m = rock) => wall(x, h, z, w, t - h, d, m);
  panel(u, k + 0.073, w, 0.148);
  panel(a + 0.077, z, 0.156, d);
  // Two side walls frame a gap under a tilted louvred panel. In its
  // normal position a rat fits under the slats but a cat can't follow.
  const door = 36.122;
  panel(v - 0.076, (k + door - 0.578) / 2, 0.151, door - 0.578 - k);
  panel(v - 0.076, (q + door + 0.578) / 2, 0.151, q - door - 0.578);
  panel(v - 0.076, door, 0.151, 1.169, y + 0.911);
  b.live(
    (o) => {
      for (let i = 0; i < 6; i++) {
        const p = box(o, 0.114, 0.106, 1.17, mat('cedar', 0x2f657a), v - 0.064, y + 0.228 + i * 0.114, door);
        p.rotation.z = -0.394;
      }
      b.hit(v - 0.066, door, 0.159, 1.173, y + 0.219, y + 0.963, { door: true });
    },
    (s) => !s.screen,
    'screen',
  );
  for (const side of [-1, 1]) box(g, 0.198, 1.049, 0.09, dark, v - 0.062, y, door + 0.581 * side);
  box(g, 0.218, 0.045, 1.221, brass, v - 0.078, y + 0.936, door);
  const left = -8.118,
    right = -6.538,
    stair = (left + right) / 2,
    split = q - 0.255 * 11;
  panel((right + v) / 2, (q + k) / 2, v - right, d, 0, y, tiles);
  panel((right + a) / 2, (split + k) / 2, right - a, split - k, 0, y, tiles);
  panel((left + a) / 2, (split + q) / 2, left - a, q - split);
  panel(right + 0.046, (split + q) / 2, 0.106, q - split, y - 0.81, y + 0.171, lime);
  for (let n = 0; n < 11; n++) {
    const zz = q - 0.255 * (n + 0.5);
    const final = 0.24 + ((y - 0.24) * (n + 1)) / 11;
    const c = panel(stair, zz, right - left, 0.257, 0.018, final, tiles);
    c.grade = { x: stair + X, z: zz, a: 0, b: -(y - 0.24) / (11 * 0.255) };
    box(g, right - left, 0.024, 0.027, dark, stair, final - 0.031, zz + 0.121);
  }
  panel(stair, q - 0.046, right - left, 0.094, 2.134);
  panel((right + v) / 2, q - 0.083, v - right, 0.166);
  panel((left + a) / 2, q - 0.083, left - a, 0.166);
  b.live(
    (o) => {
      for (let i = 0; i < 12; i++) {
        box(
          o,
          (right - left) / 12 + 0.004,
          1.911,
          0.079,
          mat('deck', 0x635e51),
          left + ((i + 0.5) * (right - left)) / 12,
          0.238,
          q - 0.103,
          1.36,
        );
      }
      for (const h of [0.455, 1.276, 1.876]) {
        box(o, right - left, 0.073, 0.132, dark, stair, h, q - 0.118);
        for (const xx of [left + 0.085, right - 0.085])
          box(o, 0.105, 0.105, 0.151, iron, xx, h - 0.019, q - 0.117);
      }
      box(o, 0.056, 0.179, 0.12, brass, right - 0.216, 1.152, q - 0.147);
      b.hit(stair, q - 0.118, right - left, 0.147, 0.238, 2.172, { door: true });
    },
    (s) => !s.valley,
    'valley',
  );
  // A roofed landing, a rack of neatly folded scraps and two worklights.
  box(g, w - 0.18, 0.076, d - 0.25, wood, u, top - 0.041, z);
  for (let j = 0; j < 6; j++) {
    box(g, w - 0.115, 0.149, 0.125, dark, u, top - 0.101, k + 0.46 + j * 1.121);
  }
  for (const [xx, zz] of [
    [-6.865, 33.713],
    [-4.458, 35.218],
  ]) {
    box(g, 0.37, 0.098, 0.124, b.light, xx, 2.745, zz);
    box(g, 0.432, 0.047, 0.161, iron, xx, 2.817, zz);
    b.glow(xx, 2.532, zz, 1.196, 2.948, 0xffb560);
  }
  const quilt = mat('wool', 0xdab985),
    stripe = mat('linen', 0x49857b),
    chalk = flat(0xf1ddb3);
  for (const d of [-1, 1]) {
    const zz = 33.224 + 0.714 * d;
    for (const xx of [-3.562, -3.034]) wall(xx, y, zz, 0.061, 0.841, 0.077, dark);
  }
  for (let j = 0; j < 3; j++) {
    const h = y + 0.109 + 0.331 * j;
    wall(-3.294, h, 33.238, 0.672, 0.044, 1.58, wood);
    for (let n = 0; n < 4; n++) {
      const zz = 32.692 + 0.369 * n;
      box(g, 0.524, 0.153, 0.313, (j + n) % 3 ? quilt : stripe, -3.32, h + 0.043, zz);
      box(g, 0.551, 0.158, 0.052, chalk, -3.32, h + 0.042, zz);
    }
  }
  wall(-5.617, y, 31.682, 1.352, 0.368, 0.554, wood);
  box(g, 1.493, 0.042, 0.658, slate, -5.617, y + 0.366, 31.682);
  for (let j = 0; j < 5; j++) {
    cyl(g, 0.093, 0.087, 0.136, j % 2 ? stripe : quilt, -6.1 + j * 0.236, y + 0.414, 31.674, 9);
    cyl(g, 0.107, 0.107, 0.024, brass, -6.1 + j * 0.236, y + 0.548, 31.674, 9);
  }
  // Low woven nests rather than adult-sized furniture.
  for (const [x, z] of [
    [-7.493, 32.134],
    [-5.55, 36.914],
    [-3.661, 37.286],
  ]) {
    const p = at(x, y, z, x, g);
    p.scale.z = 0.68;
    turned(
      p,
      0,
      0,
      0,
      [
        [0, 0.035],
        [0.341, 0.035],
        [0.477, 0.199],
        [0.45, 0.208],
        [0.321, 0.127],
        [0, 0.11],
      ],
      mat('cane', 0xe1b579),
    );
    cyl(p, 0.322, 0.288, 0.043, quilt, 0, 0.105, 0, 12);
    b.round(x, z, 0.327, y, y + 0.155);
    b.spot(x, y, z, 1.239, 0.784);
  }
  // Several footfalls are just visible at the threshold, above the water.
  const mud = flat(0x544033);
  for (const sign of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const xx = v - 0.256 - 0.162 * j,
        zz = door + 0.178 * sign + (j % 2 ? 0.054 : -0.054);
      cyl(g, 0.029, 0.027, 0.006, mud, xx, y + 0.002, zz, 7).scale.x = 1.62;
      for (const k of [-1, 0, 1]) cyl(g, 0.009, 0.009, 0.006, mud, xx - 0.051, y + 0.002, zz + 0.017 * k, 6);
    }
}
