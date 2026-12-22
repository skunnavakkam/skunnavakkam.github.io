// A light handcart below the Tea Garden. The space under the old wheels is
// just high enough for a small animal to see along the top of the beach.
import {
  T,
  at,
  box,
  disc,
  ring,
  egg,
  rod,
  arc,
  beam,
  flat,
  mat,
  line,
  brass,
  iron,
  cedar,
  white,
  dice,
  plaque,
  panel,
  shade,
  coil,
} from './shore-art.js';
import { sand } from './shore-coast.js';
const { sin, cos, PI } = Math;
const green = () => mat('siding', 0x236054);
const wood = () => cedar(0x8e502a);
const yellow = () => mat('siding', 0xdba14c);
export const hides = [
  [91.678, 25.813],
  [87.289, 25.949],
  [96.219, 26.314],
];
export const cart = [91.613, 27.146];
function reed(a, x, z, r) {
  const p = at(x, sand(x, z), z, r() * 2 * PI, a.fixed);
  const tall = 0.253 + r() * 0.375;
  const paints = [0x748546, 0x869858, 0x6a7849, 0xa9995a].map((n) => flat(n, { side: T.DoubleSide }));
  for (let j = 0; j < 15; j++) {
    const u = 0.228 * (r() - 0.5),
      k = r() > 0.511 ? -1 : 1;
    const blade = at(u, -0.043, 0.176 * (r() - 0.5), r() * 2 * PI, p);
    const w = 0.014 + r() * 0.018,
      h = tall * (0.763 + 0.424 * r());
    const b = 0.057 + 0.155 * r();
    panel(
      blade,
      paints[j % 4],
      [-w, 0, 0],
      [w, 0, 0],
      [w * 0.41, h * 0.61, k * b * 0.43],
      [-w * 0.61, h * 0.61, k * b * 0.43],
    );
    panel(
      blade,
      paints[(j + 1) % 4],
      [-w * 0.61, h * 0.61, k * b * 0.43],
      [w * 0.41, h * 0.61, k * b * 0.43],
      [0, h, k * b],
      [0, h, k * b],
    );
    if (j % 5 === 1)
      egg(blade, 0.012, h - 0.023, k * b, 0.014, 0.062, 0.013, flat(0xbf9d56), 7).rotation.x = k * 0.482;
  }
}
function trolley(a) {
  const [x, z] = cart;
  const y = sand(x, z),
    g = at(x, y, z, 0, a.fixed);
  box(g, 1.331, 0.059, 0.776, wood(), 0, 0.269, 0);
  for (const k of [-1, 1]) {
    const c = at(k * 0.634, 0.231, 0, k * PI * 0.5, g);
    ring(c, 0, 0, 0, 0.233, 0.026, iron());
    ring(c, 0, 0, 0, 0.198, 0.027, wood());
    for (let i = 0; i < 6; i++) {
      const s = (i * PI) / 6;
      rod(c, [-0.219 * sin(s), -0.219 * cos(s), 0], [0.219 * sin(s), 0.219 * cos(s), 0], 0.012, yellow());
    }
    disc(c, 0, 0, 0.021, 0.044, 0.128, brass());
    a.block(x + k * 0.635, z, 0.094, 0.482, y + 0.487, y - 0.067);
    box(g, 1.432, 0.229, 0.048, green(), 0, 0.311, k * 0.352);
    box(g, 1.422, 0.036, 0.063, yellow(), 0, 0.518, k * 0.356);
    box(g, 0.037, 0.227, 0.712, green(), k * 0.689, 0.314, 0);
    beam(g, [k * 0.467, 0.284, 0.347], [k * 0.467, 0.582, 0.789], 0.044, 0.044, wood());
    beam(g, [k * 0.467, 0.284, 0.347], [k * 0.467, 0.025, 0.423], 0.038, 0.04, green());
  }
  const al = at(0, 0.409, -0.389, PI, g);
  plaque(al, 0, 0.016, 0, 1.01, 0.171, 'T I D E   L I N E', 0, '#305952');
  box(g, 1.047, 0.038, 0.046, wood(), 0, 0.567, 0.787);
  for (let j = 0; j < 7; j++) {
    const rope = at(-0.54 + 0.167 * j, 0.412, 0.11, 0.119 * cos(j * 3), g);
    ring(rope, 0, 0.051, 0, 0.16, 0.044, j % 2 ? white() : yellow()).rotation.y = PI * 0.5;
  }
  coil(g, -0.517, 0.387, -0.046, 0.096, 0.009);
  shade(g, 0, 0.056, 0, 1.86, 1.023);
  a.block(x, z, 1.368, 0.769, y + 0.656, y + 0.269);
}
function drift(g, x, z, yaw) {
  const h = sand(x, z);
  const root = at(x, h, z, yaw, g);
  const m = mat('bark', 0x8e7157);
  arc(
    root,
    [
      [-0.58, 0.03, 0.12],
      [-0.13, 0.051, 0],
      [0.318, 0.042, 0.068],
      [0.652, 0.015, -0.012],
    ],
    0.066,
    m,
    12,
  );
  arc(
    root,
    [
      [0.239, 0.029, 0.032],
      [0.447, 0.146, -0.072],
      [0.552, 0.237, -0.12],
    ],
    0.029,
    m,
    9,
  );
  for (let k = 0; k < 4; k++) {
    const v = at(0.132 + 0.023 * k, 0.054, 0.024, PI * 0.46, root);
    ring(v, 0, 0, 0, 0.067, 0.008, line());
  }
}
function shells(g, x, z, r) {
  for (let i = 0; i < 14; i++) {
    const u = x + r() * 0.441 - 0.22,
      v = z + r() * 0.337 - 0.174;
    const s = at(u, sand(u, v), v, r() * PI * 2, g);
    const mark = flat([0xe5ca91, 0xf5c296, 0x74534d, 0xdcab81, 0xf5ddba][i % 5]);
    const w = 0.012 + r() * 0.039;
    egg(s, 0, 0.006, 0, w, 0.024 * r(), w * 0.743, mark, 7);
    if (i % 5 === 0) rod(s, [-w, 0.018, 0], [w, 0.018, 0], 0.003, flat(0x895743));
  }
}
export function reeds(a) {
  const r = dice(651992);
  trolley(a);
  for (const [x, z, k] of [
    [85.146, 26.886, 4],
    [86.391, 24.651, 2],
    [88.242, 27.474, 4],
    [89.218, 26.706, 2],
    [92.873, 27.367, 3],
    [93.463, 25.743, 1],
    [94.919, 27.294, 2],
    [97.737, 27.211, 3],
    [98.287, 25.773, 2],
  ]) {
    for (let j = 0; j < k; j++) reed(a, x + 0.173 * sin(j * 1.639), z + cos(j * 3.576) * 0.213, r);
  }
  for (const data of [
    [87.277, 27.033, -0.373],
    [94.833, 27.746, 0.251],
    [96.791, 25.199, -0.363],
  ])
    drift(a.fixed, ...data);
  for (const [x, z] of [
    [85.291, 24.327],
    [89.186, 24.994],
    [93.479, 24.736],
    [96.262, 25.634],
    [92.991, 26.18],
  ])
    shells(a.fixed, x, z, r);
  const st = at(89.671, sand(89.671, 27.352), 27.352, -PI * 0.251, a.fixed);
  const front = at(0, 0.421, 0, PI, st);
  box(st, 0.051, 0.62, 0.049, wood(), 0, -0.056, 0);
  box(st, 0.514, 0.202, 0.046, green(), 0, 0.294, 0);
  plaque(front, 0, -0.031, 0.028, 0.489, 0.174, 'NESTING', 0, '#355d54');
  a.pillar(89.671, 27.352, 0.041, sand(89.671, 27.352) + 0.52, sand(89.671, 27.352) - 0.05);
}
