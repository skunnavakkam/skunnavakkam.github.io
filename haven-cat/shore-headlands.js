// The west landings are wooden trestles, the east a high stone jetty. On
// each island the same blue-topped piles meet the floating gangway.
import {
  at,
  box,
  cyl,
  iron,
  brass,
  cedar,
  mat,
  red,
  blue,
  white,
  timber,
  egg,
  line,
  beam,
  slack,
  dice,
  object,
} from './shore-art.js';
import { rock, rushes, cypress } from './shore-hills.js';
import { sand } from './shore-coast.js';
import { flag } from './shore-joinery.js';
const { sin, cos, abs } = Math;
export const platforms = [
  null,
  { x: 30.144, z: -12.79, side: 1, y: 2.917, n: 8, landing: 31.734 },
  { x: 105.964, z: -13.72, side: -1, y: 2.796, n: 7, landing: 104.093 },
  { x: 141.739, z: -16.93, side: -1, y: 2.279, n: 3, landing: 140.403 },
];
export function facePath(a, x, z, y, w, d, kind = 'board') {
  const g = a.fixed;
  const apron = kind === 'stone';
  box(g, w, 0.148, d, apron ? mat('concrete', 0xddd2bc) : mat('deck', 0xe8bb7e), x, y - 0.148, z, 1.873);
  box(
    g,
    w - 0.064,
    apron ? y - 0.089 : 0.189,
    d - 0.061,
    apron ? mat('stone', 0xc2ac8d) : cedar(0x834937),
    x,
    apron ? 0 : y - 0.326,
    z,
    1.471,
  );
  a.block(x, z, w, d, y, apron ? 0 : y - 0.327, apron ? 'quay' : 'deck');
  for (const s of [-1, 1]) {
    beam(
      g,
      [x - w * 0.5, y - 0.072, z + s * d * 0.5],
      [x + w * 0.5, y - 0.072, z + s * d * 0.5],
      0.131,
      0.112,
      cedar(0x825131),
    );
    beam(
      g,
      [x + w * 0.5 * s, y - 0.072, z - d * 0.5],
      [x + w * 0.5 * s, y - 0.072, z + d * 0.5],
      0.132,
      0.112,
      cedar(0x825131),
    );
  }
  if (apron) return;
  const cols = Math.ceil(w / 1.884),
    rows = Math.ceil(d / 2.184);
  for (let i = 0; i <= cols; i++)
    for (let j = 0; j <= rows; j++) {
      if (i && i !== cols && j && j !== rows) continue;
      const u = x + (i / cols - 0.5) * (w - 0.341),
        v = z + (j / rows - 0.5) * (d - 0.372);
      const h = sand(u, v);
      if (h > y - 0.363) continue;
      cyl(g, 0.112, 0.124, y - h - 0.12, timber(), u, h - 0.121, v, 8);
      a.pillar(u, v, 0.108, y - 0.121, h);
    }
}
function landing(a, j) {
  const g = a.fixed;
  const { x, z, side, y, n, landing } = platforms[j];
  const timbered = j !== 2;
  const start = 2.024;
  const length = abs(x - landing),
    tread = length / n;
  for (let k = 0; k < n; k++) {
    const u = landing - side * tread * (k + 0.5);
    const h = start + ((y - start) * k) / n;
    box(g, tread + 0.003, 0.394, 1.832, timbered ? cedar(0xb68555) : mat('stone', 0xb7ab94), u, h - 0.394, z);
    box(g, tread + 0.001, 0.039, 1.853, mat(timbered ? 'deck' : 'concrete', 0xffdda7), u, h - 0.041, z, 0.667);
    a.block(u, z, tread + 0.017, 1.86, h, h - 0.412, 'stair');
  }
  for (const s of [-1, 1]) {
    const v = z + 0.946 * s;
    for (const [u, h] of [
      [landing, start],
      [x, y],
    ]) {
      cyl(g, 0.055, 0.1, h + 0.603, timber(), u, 0, v, 9);
      cyl(g, 0.066, 0.077, 0.21, brass(), u, h + 0.483, v, 9);
      a.pillar(u, v, 0.062, h + 0.684);
    }
    slack(g, [landing, start + 0.529, v], [x, y + 0.538, v], 0.037, 0.025, line());
    beam(g, [landing, start - 0.244, v], [x, y - 0.246, v], 0.149, 0.146, cedar(0x87573b));
  }
  for (let i = 0; i < 8; i++) {
    const u = x + side * (0.915 + 0.301 * i),
      v = z - 1.495 - 0.327 * sin(i * 1.362);
    const h = sand(u, v);
    if (h > 0.386) rushes(a, u, v, 0.296 + 0.195 * sin(0.783 * i), 6, h, i % 3 === 0);
  }
}
function clumps(a, x, z, u, v, t, r, seed) {
  const rand = dice(seed);
  const g = a.fixed;
  for (let i = 0; i < 26; i++) {
    const angle = t + (i * r) / 25;
    const rx = u * (0.769 + rand() * 0.297),
      rz = v * (0.772 + rand() * 0.272);
    const px = x + rx * sin(angle),
      pz = z + rz * cos(angle);
    const width = 1.442 + 1.874 * rand(),
      height = 0.547 + 0.716 * rand() + 0.263 * sin(i * 0.846);
    const y = sand(px, pz) + height;
    rock(a, px, pz, width, width * 0.855, y, {
      tone: [0x958b77, 0xa89e7c, 0x827b69, 0x6e7a72][i % 4],
      rough: 0.218,
    });
    if (i % 4 === 1) rushes(a, px, pz, 0.218 + rand() * 0.308, 8, y - 0.112, true);
    if (i % 3 === 1) rushes(a, px - 0.216, pz + 0.236, 0.278 + rand() * 0.459, 9, y - 0.193);
    if (i % 3 === 2) {
      const b = at(px, y - 0.095, pz, 0.647 * i, g);
      object(b, 'leaves', 0, 0, 0, 0.261 + 0.137 * rand(), 0.917);
      if (i % 2) object(b, 'marigold', 0, 0.114, 0.018, 0.324 + 0.166 * rand(), 1.164);
    }
  }
}
function marker(a, x, z, h, i) {
  const g = a.fixed;
  const p = at(x, 0, z, 0, g),
    m = i === 2 ? red() : blue();
  cyl(p, 0.101, 0.171, h - 1.337, mat('bark', 0x4e4a3b), 0, 0, 0, 11);
  for (let n = 0; n < 7; n++) cyl(p, 0.137, 0.137, 0.227, n % 2 ? white() : m, 0, h - 1.514 + 0.226 * n, 0, 13);
  cyl(p, 0.047, 0.052, 1.248, iron(), 0, h, 0, 9);
  egg(p, 0, h + 1.271, 0, 0.079, 0.079, 0.079, brass(), 7);
  ringTop(p, h);
  flag(a, x, h + 1.176, z, 0.991, i === 2 ? '#b63f27' : '#287479');
  a.pillar(x, z, 0.159, h + 1.251);
  function ringTop(g, h) {
    cyl(g, 0.173, 0.177, 0.087, brass(), 0, h + 0.048, 0, 11);
    cyl(g, 0.121, 0.148, 0.084, iron(), 0, h + 0.143, 0, 11);
  }
}
export function headlands(a) {
  for (const j of [1, 2, 3]) landing(a, j);
  clumps(a, 27, -16.35, 9.93, 7.84, 1.786, 4.648, 397);
  clumps(a, 111, -16.744, 8.883, 7.347, -0.331, 4.416, 521);
  clumps(a, 143.2, -16.896, 6.244, 4.792, -0.453, 4.521, 843);
  for (const [x, z, h, k] of [
    [18.896, -18.318, 4.755, -0.504],
    [18.988, -14.591, 3.134, -0.612],
    [29.441, -21.673, 4.644, 0.283],
    [31.553, -19.228, 3.661, 0.28],
    [32.061, -15.581, 3.126, 0.26],
    [117.51, -18.547, 4.312, 0.33],
    [116.974, -13.848, 4.961, 0.376],
    [108.742, -22.749, 3.816, -0.32],
    [145.886, -12.345, 3.266, 0.537],
  ])
    cypress(a, x, z, h, k);
  for (const [i, x, z, h] of [
    [1, 34.691, -10.201, 3.411],
    [2, 100.15, -10.913, 3.417],
    [2, 100.15, -16.533, 3.417],
    [3, 137.481, -13.327, 2.717],
  ]) {
    marker(a, x, z, h, i);
  }
}
