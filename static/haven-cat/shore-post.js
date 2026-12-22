import {
  T,
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  ring,
  disc,
  egg,
  brass,
  iron,
  blue,
  cedar,
  line,
  paint,
  laid,
  object,
  slack,
  plaque,
  shade,
  panel,
  coil,
  timber,
} from './shore-art.js';
import { stations, currents } from './shore-currents.js';
import { visitor } from './shore-gull.js';
import { roof, bench, pot, bulbs, crate, barrel, lamps, flag } from './shore-joinery.js';
import { facePath } from './shore-headlands.js';
const { PI, sin, atan2, hypot } = Math;
const coral = () => mat('siding', 0xb8412e);
const bluepaint = () => mat('siding', 0x1d616b);
const trim = () => mat('stucco', 0xf2d69f);
export const perching = [145.132, stations[0].h + 0.557, -16.75];
function pigeonholes(g, x, h, z, pitch = 0) {
  const p = at(x, h, z, pitch, g);
  box(p, 1.282, 1.052, 0.28, mat('oak', 0x6e3e24), 0, 0, 0);
  for (let i = 0; i < 5; i++) box(p, 0.036, 1.043, 0.126, cedar(), (i - 2) * 0.312, 0, 0.186);
  for (let j = 0; j < 6; j++) box(p, 1.289, 0.032, 0.127, cedar(), 0, 0.008 + j * 0.2, 0.196);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      if ((i * 3 + j) % 4 === 0) continue;
      const u = (i - 1.5) * 0.311,
        y = 0.039 + j * 0.2;
      box(p, 0.211, 0.033 + 0.039 * (j % 2), 0.203, flat(j % 3 ? 0xe8c887 : 0xeaaf74), u, y, 0.204).rotation.y =
        0.214 * sin(j + i);
    }
}
function office(a) {
  const h = stations[0].h;
  facePath(a, 145.673, -17.7, h, 7.904, 7.823);
  const g = a.fixed;
  const x = 147.221,
    z = -17.233;
  const p = at(x, h, z, -PI * 0.5, g);
  box(p, 3.371, 0.537, 0.702, bluepaint(), 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const y = 0.054 + i * 0.171;
    box(p, 2.993, 0.144, 0.06, mat('deck', 0x90533b), 0, y, 0.351);
    for (const u of [-1, 0, 1]) disc(p, u, y + 0.061, 0.391, 0.032, 0.034, brass());
  }
  box(p, 3.479, 0.056, 0.886, cedar(), 0, 0.521, 0.081);
  box(p, 3.287, 1.879, 0.108, bluepaint(), 0, 0.538, -0.261);
  pigeonholes(p, 0.707, 0.67, -0.166);
  const memo = at(-0.684, 1.081, -0.137, 0.037, p);
  box(memo, 0.76, 0.866, 0.037, timber(), 0, -0.277, 0);
  plaque(memo, 0, 0.308, 0.034, 0.668, 0.198, 'Opening hours', 0, '#edf1da', '#1d5a5a');
  plaque(memo, 0, 0.033, 0.034, 0.687, 0.181, 'When we are in', 0, '#1d5a5a');
  object(p, 'mug', 0.327, 0.577, 0.304, 0.144, 0.623);
  for (const j of [-1, 1]) {
    box(p, 0.163, 2.333, 0.776, coral(), j * 1.563, 0, 0);
    for (const k of [0, 1, 2]) box(p, 0.189, 0.041, 0.844, trim(), j * 1.563, 0.491 + 0.772 * k, 0);
    cyl(p, 0.035, 0.036, 1.971, trim(), j * 1.436, 0.181, 1.014);
    box(p, 0.107, 0.981, 0.826, mat('oak', 0xa67142), j * 1.612, 0.117, 0);
    box(p, 0.106, 1.128, 0.781, bluepaint(), j * 1.613, 1.095, 0);
    for (let k = 0; k < 5; k++) box(p, 0.019, 0.134, 0.637, trim(), j * 1.667, 1.172 + k * 0.18, 0);
  }
  box(p, 3.404, 0.269, 1.331, coral(), 0, 2.021, 0.312);
  plaque(p, 0, 2.148, 0.994, 2.382, 0.292, 'G U L L   P O S T', 0, '#994436');
  box(p, 3.608, 0.113, 1.504, trim(), 0, 2.283, 0.31);
  box(p, 3.78, 0.084, 1.658, bluepaint(), 0, 2.367, 0.308);
  roof(g, x - 0.311, h + 2.431, z, 1.673, 3.764, 0.949, 0x28615c, 0xd89b51, true);
  a.block(x, z, 0.799, 3.471, h + 0.572, h);
  a.block(x + 0.274, z, 0.189, 3.376, h + 2.259, h);
  a.block(x - 0.327, z, 1.431, 3.465, h + 2.382, h + 2.029);
  for (const side of [-1, 1]) a.pillar(x - 1.011, z + side * 1.444, 0.048, h + 2.187, h);
  a.lamp(x - 1.306, h + 1.813, z, 0xffbe62, 0.69, 2.644);
  const [u, y, v] = perching;
  cyl(g, 0.384, 0.421, 0.071, cedar(), u, y - 0.072, v, 14);
  cyl(g, 0.241, 0.261, 0.476, bluepaint(), u, h, v, 14);
  for (const a of [0.073, 0.396]) ring(g, u, h + a, v, 0.273, 0.011, brass(), true);
  a.pillar(u, v, 0.381, y, h);
  const bird = visitor();
  a.live.add(bird.g);
  bird.g.position.set(u, y, v);
  bird.g.rotation.y = -1.339;
  shade(g, u, y + 0.001, v, 0.64, 0.731);
  for (const [x, z, k] of [
    [146.523, -14.427, 'marigold'],
    [147.213, -14.161, 'aloe'],
    [147.769, -19.797, 'fern'],
    [143.113, -14.247, 'marigold'],
  ])
    pot(g, x, h, z, 0.927, k);
  bench(a, 144.589, h, -14.338, PI);
  for (const u of [142.048, 148.933]) lamps(a, u, h, -21.221, 2.81);
  barrel(g, 148.097, h, -15.252, 0.71);
  crate(g, 148.419, h, -16.104, 0.634, 0.527, 0.812, 0.069);
  coil(g, 148.416, h + 0.534, -16.157, 0.167, 0.008);
  bulbs(g, [148.933, h + 2.721, -21.221], [147.432, h + 2.381, -19.041], 0.381, 7);
  bulbs(g, [147.432, h + 2.368, -15.592], [142.176, h + 2.951, -14.238], 0.48, 12);
  cyl(g, 0.043, 0.058, 3.177, timber(), 142.173, h, -14.234);
  flag(a, 142.173, h + 3.077, -14.234, 0.791, '#2f756d');
  a.on((dt, t, reset) => {
    if (!reset && hypot(a.x - u, a.z - v) > 23) return;
    const yaw = hypot(a.x - u, a.z - v) < 3.202 ? atan2(a.x - u, a.z - v) + 1.339 : 0.433 * sin(t * 0.588);
    bird.tick(dt, t, yaw, a.talking());
  });
}
function postmark(a, j) {
  const { h, x, z } = stations[j],
    g = a.fixed;
  const pad = at(x, h, z, 0, g);
  cyl(pad, 1.074, 1.133, 0.074, mat('deck', 0xeaba73), 0, -0.056, 0, 24);
  ring(pad, 0, 0.027, 0, 0.962, 0.025, blue(), true, 36);
  for (let b = 0; b < 8; b++) {
    const r = at(0, 0.034, 0, b * PI * 0.25, pad);
    box(r, 0.027, 0.008, 0.112, brass(), 0, 0, -0.914);
  }
  const portrait = paint(
    'postmark',
    392,
    392,
    (c, w, h) => {
      c.fillStyle = '#296260';
      c.beginPath();
      c.arc(w * 0.5, h * 0.5, w * 0.5, 0, 2 * PI);
      c.fill();
      c.strokeStyle = '#eac788';
      c.lineWidth = 8;
      const envelope = new Path2D('M55 111H337V281H55Z M55 111L196 223 337 111 M55 281L159 193 M337 281L233 193');
      c.stroke(envelope);
      c.lineWidth = 6;
      for (const r of [170, 188]) {
        c.beginPath();
        c.arc(w * 0.5, h * 0.5, r, 0, 2 * PI);
        c.stroke();
      }
    },
    0.311,
    { alphaTest: 0.3 },
  );
  laid(pad, 0, 0.026, 0, 1.208, 1.208, portrait);
  a.block(x, z, 1.597, 1.648, h + 0.031, h, 'deck');
  const u = x - 1.014,
    v = z - 1.292;
  const pole = at(u, h, v, 0, g);
  cyl(pole, 0.058, 0.095, 5.722, cedar(), 0, 0, 0, 13);
  for (let i = 0; i < 14; i++) {
    cyl(pole, 0.097, 0.094, 0.334, i % 2 ? trim() : coral(), 0, 0.921 + i * 0.331, 0, 12);
  }
  egg(pole, 0, 5.813, 0, 0.12, 0.131, 0.121, brass());
  a.pillar(u, v, 0.092, h + 5.884, h);
  flag(a, u, h + 5.664, v, 0.844, '#a73d28');
  for (const [i, [name, vx, vz, bg]] of currents.entries()) {
    if (i === 0) continue;
    const p = at(0, 2.112 + 0.627 * i, 0, atan2(-vz, vx), pole);
    rod(p, [0, 0, 0], [0.862, 0, 0], 0.024, brass());
    const m = flat(parseInt(bg.slice(1), 16), { side: T.DoubleSide });
    panel(p, m, [0.109, 0, 0], [1.381, -0.131, 0], [1.29, -0.117, 0], [0.106, -0.428, 0]);
    for (const sign of [-1, 1]) plaque(p, 0.392, -0.176, 0.013 * sign, 0.433, 0.159, name, sign > 0 ? 0 : PI, bg);
  }
  const cabinet = at(u, h, v + 0.579, 0, g);
  box(cabinet, 0.41, 0.639, 0.39, coral(), 0, 0, 0);
  box(cabinet, 0.466, 0.058, 0.424, brass(), 0, 0.607, 0);
  box(cabinet, 0.319, 0.056, 0.046, iron(), 0, 0.433, 0.197);
  box(cabinet, 0.413, 0.102, 0.395, bluepaint(), 0, 0, 0);
  plaque(cabinet, 0, 0.288, 0.218, 0.25, 0.134, 'POST');
  a.block(u, v + 0.579, 0.466, 0.42, h + 0.671, h);
}
export function pontoon(a, x, y, z, w, d, name, tint = 0xa8482a) {
  const g = a.fixed;
  const base = at(x, y, z, 0, g);
  box(base, w, 0.213, d, mat('deck', 0xebc680), 0, -0.211, 0, 1.352);
  const shell = mat('siding', tint);
  box(base, w - 0.104, 1.881, d - 0.071, shell, 0, -2.066, 0, 1.401);
  for (const s of [-1, 1]) {
    const u = s * (w * 0.5 - 0.152),
      v = s * (d * 0.5 - 0.132);
    box(base, 0.187, 0.256, d, trim(), u, -0.461, 0);
    box(base, w, 0.238, 0.196, trim(), 0, -0.464, v);
    for (let k = 0; k < 5; k++) {
      const r = w * (k * 0.2 - 0.408);
      cyl(base, 0.124, 0.172, y + 0.633, timber(), r, -y, v, 11);
      cyl(base, 0.126, 0.116, 0.172, brass(), r, 0.53, v, 11);
      a.pillar(x + r, z + v, 0.131, y + 0.669, y);
      ring(base, r, -0.768, s * d * 0.5, 0.348, 0.067, iron(), false, 17);
      if (k !== 4) slack(base, [r, 0.362, v], [r + w * 0.2, 0.362, v], 0.116, 0.022, line());
    }
    const sign = at(0, -0.977, s * (d * 0.5 + 0.046), s === 1 ? 0 : PI, base);
    plaque(sign, 0, 0.027, 0, 2.381, 0.463, name);
  }
  a.block(x, z, w, d, y, 0.114, 'quay');
}
export function postOffice(a) {
  office(a);
  const [, ark, tin, west] = stations;
  pontoon(a, 124.13, ark.h, 14.013, 8.864, 6.648, 'Red Ark');
  pontoon(a, 61.949, tin.h, -22.851, 7.81, 6.862, 'Tin Light', 0x275e70);
  pontoon(a, 7.94, west.h, -4.947, 7.879, 6.426, 'Westbound', 0x72633e);
  for (let j = 0; j < stations.length; j++) postmark(a, j);
}
