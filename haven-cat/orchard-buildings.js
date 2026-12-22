import { WIDTH, DEPTH, gates, districts, roll, liftY, clamp } from './orchard-land.js';
import {
  T,
  flat,
  mat,
  board,
  trim,
  grain,
  metal,
  bronze,
  button,
  group,
  mesh,
  box,
  join,
  link,
  oval,
  bend,
  beam,
  arc,
  pot,
  spindle,
  turned,
  postSign,
  wheel,
  crate,
  stone,
  lantern,
  glow,
  live,
} from './orchard-craft.js';
import { pondWater } from './orchard-pond.js';
import { cypress } from './orchard-boughs.js';
const { PI, abs, floor, hypot, sin, cos, atan2, sqrt } = Math;
const tau = 2 * PI;
const chalk = () => mat('stucco', 0xe6cb93);
const red = () => mat('shingle', 0xc15b3f);
const stonework = () => mat('stone', 0xebddc2);
const birch = () => mat('slate', 0xffe4ad);
const paintWood = () => mat('deck', 0x49968e);
const iron = () => metal(0x203632);
const strut = () => mat('deck', 0x936547);

export function hollow(root, x, y, z, r, thickness, d, material, steps = 15) {
  const g = group(root, x, y, z);
  const geom = new T.RingGeometry(r, r + thickness, steps, 1, 0, PI);
  mesh(g, geom, material, 0, 0, d * 0.5);
  mesh(g, geom, material, 0, 0, -d * 0.5).rotation.y = PI;
  for (let i = 0; i < steps; i++) {
    const a = (i * PI) / steps,
      b = ((i + 1) * PI) / steps;
    for (const j of [0, 1]) {
      const rad = r + j * thickness;
      const a1 = [cos(a) * rad, sin(a) * rad],
        a2 = [cos(b) * rad, sin(b) * rad];
      const midX = (a1[0] + a2[0]) / 2,
        midY = (a1[1] + a2[1]) / 2;
      const width = hypot(a2[0] - a1[0], a2[1] - a1[1]);
      box(g, width + 0.01, 0.036, d, material, midX, midY, 0, 1.81).rotation.z = (a + b + PI) / 2;
    }
  }
  return g;
}
function voussoirs(g, x, y, z, r, thickness, n = 17, depth = 0.288) {
  for (let i = 0; i < n; i++) {
    const keystone = i === (n - 1) / 2;
    const a = ((i + 0.5) * PI) / n;
    const rr = r + thickness * 0.5;
    const arch = box(
      g,
      2 * rr * sin((0.5 * PI) / n) - 0.014,
      thickness * (keystone ? 1.253 : 1),
      depth + (keystone ? 0.08 : 0),
      keystone ? mat('slate', 0xffe8aa) : i % 3 === 1 ? birch() : stonework(),
      x + rr * cos(a),
      y + rr * sin(a),
      z,
      0.931,
    );
    arch.rotation.z = a - PI / 2;
  }
}
export function cooper(g, x, y, z, size = 1, lid = true) {
  const r = group(g, x, y, z);
  r.scale.setScalar(size);
  turned(
    r,
    0,
    0,
    0,
    [
      [0.002, 0],
      [0.24, 0],
      [0.286, 0.12],
      [0.31, 0.34],
      [0.311, 0.49],
      [0.296, 0.662],
      [0.255, 0.802],
      [0.22, 0.802],
      [0.225, 0.716],
      [0.011, 0.721],
    ],
    mat('laminate', 0xc69564),
    14,
  );
  for (const [u, v] of [
    [0.287, 0.12],
    [0.312, 0.326],
    [0.307, 0.594],
    [0.271, 0.774],
  ])
    arc(r, 0, v, 0, u, 0.018, iron(), true, 14);
  pot(r, 0, 0.773, 0, 0.234, 0.024, lid ? grain() : flat(0x28180f), 0.234, 14);
  if (!lid) pot(r, 0, 0.762, 0, 0.226, 0.094, flat(0x241508), 0.2, 14);
  spindle(r, 0, 0.174, 0.306, 0.047, 0.147, bronze());
  pot(r, 0, 0.143, 0.361, 0.021, 0.081, bronze(), 0.028, 8);
  return r;
}
function pineDoor(p, x, y, z, yaw = 0, r = 0.78) {
  const q = group(p, x, y, z, yaw);
  const wall = mat('deck', 0x687a64);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) box(q, r / 4 - 0.006, 2.352, 0.065, wall, (s * r * (i + 0.5)) / 4, 1.176, 0, 0.88);
    for (const side of [0, 2]) box(q, r - 0.024, 0.109, 0.071, trim(), s * r * 0.5, 0.214 + side * 0.957, 0.051);
    beam(q, [0.075 * s, 0.22, 0.088], [(r - 0.067) * s, 2.11, 0.088], 0.098, 0.042, grain(0x673b30));
    for (const k of [0, 1]) box(q, 0.37, 0.068, 0.029, metal(), s * (r - 0.24), 0.35 + k * 1.516, 0.086);
    pot(q, s * (r + 0.061), 1.17, 0.051, 0.072, 2.36, board(), 0.072, 4);
    spindle(q, s * 0.124, 0.985, 0.148, 0.038, 0.088, bronze());
  }
  box(q, r * 2 + 0.34, 0.156, 0.123, trim(), 0, 2.372, 0.057);
}
function panes(q, x, y, z, w = 1.37, h = 1.22, yaw = 0, lit = false) {
  const p = group(q, x, y, z, yaw);
  const glass = lit ? glow(0xe1aa62, 0.55) : flat(0x365562, { roughness: 0.123, metalness: 0.34 });
  box(p, w, h, 0.091, glass, 0, 0, 0);
  for (const s of [-1, 0, 1]) {
    box(p, 0.059, h + 0.08, 0.079, paintWood(), (s * w) / 2, 0, 0.05);
    box(p, w + 0.096, 0.062, 0.087, paintWood(), 0, (s * h) / 2, 0.058);
  }
  box(p, w + 0.32, 0.114, 0.297, board(), 0, -h * 0.5 - 0.06, 0.06);
  box(p, w + 0.213, 0.091, 0.131, board(), 0, h * 0.5 + 0.086, 0.052);
}
function tiles(g, w, d, eave, rise, cover = red()) {
  const l = sqrt(rise * rise + (w * w) / 4);
  for (const s of [-1, 1]) {
    const r = group(g, (w * s) / 4, eave + rise * 0.5, 0);
    r.rotation.z = -s * atan2(rise, w / 2);
    box(r, l + 0.041, 0.142, d, cover, 0, 0, 0, 1.53);
    box(r, l + 0.029, 0.12, d - 0.06, board(), 0, -0.129, 0, 1.81);
    box(r, 0.117, 0.104, d + 0.114, birch(), s * (l / 2 - 0.046), -0.09, 0);
    for (const side of [-1, 1]) box(r, l + 0.054, 0.186, 0.132, board(0x734438), 0, -0.042, side * d * 0.5);
    const count = floor(d / 0.211);
    for (let i = 0; i < count; i++)
      pot(r, 0, 0.086, (i - (count - 1) / 2) * 0.211, 0.049, l + 0.034, cover, 0.049, 6).rotation.z = PI / 2;
  }
  pot(g, 0, eave + rise + 0.06, 0, 0.118, d + 0.124, cover, 0.128, 9).rotation.x = PI / 2;
}
function truss(h, w, eave, rise, z, m = trim()) {
  const p = group(h, 0, eave, z);
  for (const side of [-1, 1]) {
    beam(p, [w * side * 0.5, 0, 0], [0, rise, 0], 0.173, 0.211, m);
    beam(p, [w * side * 0.242, 0, 0.01], [0, rise * 0.787, 0.01], 0.096, 0.152, m);
  }
  box(p, w, 0.179, 0.215, m, 0, 0, 0);
  box(p, 0.174, rise + 0.261, 0.26, m, 0, rise * 0.5, 0);
}
export function edgeRails(a) {
  const {
    group: scene,
    land: { ground },
    id,
  } = a;
  const g = group(scene),
    next = roll(913 + id);
  const fixed = [
    [
      [0.51, 0.51],
      [WIDTH - 0.51, 0.51],
    ],
    [
      [WIDTH - 0.51, 0.51],
      [WIDTH - 0.51, DEPTH - 0.51],
    ],
    [
      [WIDTH - 0.51, DEPTH - 0.51],
      [0.51, DEPTH - 0.51],
    ],
    [
      [0.51, DEPTH - 0.51],
      [0.51, 0.51],
    ],
  ];
  const guide = gates[id].filter(Boolean);
  for (const [[x, z], [u, v]] of fixed) {
    const n = Math.round(hypot(u - x, v - z) / 2.19);
    let prev;
    for (let i = 0; i <= n; i++) {
      const X = x + ((u - x) * i) / n,
        Z = z + ((v - z) * i) / n,
        Y = ground(X, Z);
      const near = guide.some(([px, pz]) => hypot(X - px, Z - pz) < 3.18);
      if (!near) {
        box(g, 0.148, 1.477, 0.15, board(), X, Y + 0.542, Z, 1.2).rotation.z = next() * 0.063 - 0.031;
        box(g, 0.176, 0.057, 0.176, metal(), X, Y + 1.277, Z);
        if (prev)
          for (const h of [0.462, 1.096])
            beam(g, [prev[0], prev[1] + h, prev[2]], [X, Y + h, Z], 0.083, 0.128, grain(0x98724e));
        prev = [X, Y, Z];
      } else prev = null;
    }
  }
  join(g);
  a.wall(0.33, 24, 0.382, 48, 21, 0, { fence: true });
  a.wall(WIDTH - 0.33, 24, 0.382, 48, 21, 0, { fence: true });
  a.wall(28, 0.33, WIDTH, 0.382, 21, 0, { fence: true });
  a.wall(28, DEPTH - 0.33, WIDTH, 0.382, 21, 0, { fence: true });
  for (const [j, gate] of gates[id].entries()) {
    if (!gate) continue;
    const [x, z, angle] = gate,
      y = ground(x, z);
    const p = group(scene, x, y, z, angle + PI);
    for (const s of [-1, 1]) {
      box(p, 0.217, 2.814, 0.22, trim(), s * 1.197, 1.143, 0);
      box(p, 0.341, 0.468, 0.321, stonework(), s * 1.197, 0.134, 0);
      beam(p, [s * 0.697, 2.249, 0], [s * 1.208, 1.71, 0], 0.106, 0.098, board());
      const X = x + 1.197 * s * cos(angle),
        Z = z - 1.197 * s * sin(angle);
      a.trunk(X, Z, 0.13, 2.52);
      for (let i = 0; i < 3; i++)
        stone(
          p,
          s * (1.52 + 0.3 * next()),
          0.049,
          -i * 0.283,
          0.44,
          0.32 + 0.24 * next(),
          0.43,
          0xcdceb0,
          j + 0.2 * i,
        );
    }
    box(p, 3.16, 0.166, 0.28, trim(), 0, 2.342, 0);
    box(p, 3.27, 0.045, 0.333, bronze(), 0, 2.444, 0);
    const sign = postSign(p, 0, 2.148, 0.153, 0, districts[j], '', j === 1 ? 'cobalt' : j === 2 ? 'ox' : 'pine');
    sign.scale.setScalar(1.534);
    postSign(p, 0, 2.148, -0.153, PI, districts[j]).scale.setScalar(1.534);
    lantern(p, -1.191, 1.42, 0.187, 0.653);
    a.lamp(x, y + 1.54, z, 0xffc365, 0.98, 3.23);
    join(p);
  }
}
function winch(g, x, y, z, yaw = 0) {
  const h = group(g, x, y, z, yaw);
  box(h, 0.792, 0.112, 0.669, trim(), 0, 0.056, 0);
  for (const side of [-1, 1]) {
    box(h, 0.116, 0.703, 0.589, board(), side * 0.288, 0.388, 0);
    pot(h, side * 0.211, 0.429, 0, 0.227, 0.062, metal()).rotation.z = PI / 2;
  }
  pot(h, 0, 0.429, 0, 0.126, 0.546, trim()).rotation.z = PI / 2;
  for (let i = -3; i <= 3; i++) arc(h, 0.043 * i, 0.429, 0, 0.145, 0.02, grain(), false, 16).rotation.y = PI / 2;
  const w = wheel(h, 0.407, 0.429, 0, 0.293, 7);
  w.rotation.y = PI / 2;
  spindle(w, 0.173, 0, 0.068, 0.028, 0.177, bronze());
}
function vaultLift(a) {
  const {
    group: scene,
    land: { ground },
  } = a;
  const h = group(scene);
  const stone = mat('stone', 0xffe0a0);
  for (let j = 0; j < 6; j++) {
    const z = 30.58 + j * 2.66,
      y = liftY(z);
    const arch = group(h, 12, y, z);
    const roof = group(arch, 0, 1.52, 0);
    roof.rotation.x = Math.atan(0.105);
    hollow(roof, 0, 0, 0, 1.511, 0.374, 2.707, mat('brick', 0xfddbba), 17);
    voussoirs(roof, 0, 0, -1.244, 1.47, 0.507, 19, 0.266);
    if (j === 5) voussoirs(roof, 0, 0, 1.339, 1.47, 0.506, 19, 0.288);
    a.wall(12, z, 3.81, 2.68, y + 3.325, y + 2.872);
    for (const s of [-1, 1]) {
      box(arch, 0.367, 1.953, 2.678, stone, s * 1.69, 0.57, 0, 1.46);
      box(arch, 0.431, 2.186, 0.318, birch(), s * 1.64, 0.702, -1.256, 1.417);
      box(arch, 0.557, 0.19, 0.42, stone, s * 1.611, 1.59, -1.257);
      box(arch, 0.535, 0.237, 0.431, birch(), s * 1.629, 0.202, -1.255);
      a.wall(12 + s * 1.66, z, 0.464, 2.681, y + 2.57, y - 0.416);
      box(arch, 0.296, 0.321, 2.667, trim(), s * 1.67, 1.52, 0.15);
      if (j % 2 === Number(s === 1)) {
        lantern(arch, 1.36 * s, 1.233, -1.25, 0.861);
        box(arch, 0.314, 0.066, 0.168, iron(), 1.415 * s, 1.212, -1.25);
        a.lamp(12 + 1.098 * s, y + 1.49, z - 1.204, 0xff993c, 1.76, 4.67);
      }
    }
  }
  for (let i = 0; i < 48; i++) {
    const z = 29.464 + i * 0.317,
      y = ground(12, z);
    box(h, 1.664, 0.043, 0.169, grain(0x9e704a), 12, y + 0.017, z, 0.88).rotation.x = 0.106;
    if (i % 2)
      for (const s of [-1, 1]) spindle(h, 12 + s * 0.58, y + 0.062, z, 0.029, 0.049, iron()).rotation.x = PI / 2;
  }
  for (const s of [-1, 1]) {
    for (const [z1, z2] of [
      [29.33, 30],
      [30, 43],
      [43, 44.75],
    ])
      beam(
        h,
        [12 + s * 0.492, ground(12, z1) + 0.061, z1],
        [12 + s * 0.492, ground(12, z2) + 0.061, z2],
        0.074,
        0.072,
        metal(0x506262),
      );
    bend(
      h,
      [
        [12 + s * 1.04, 5.866, 29.3],
        [12 + s * 1.04, 5.19, 36.05],
        [12 + s * 1.04, 4.478, 44.8],
      ],
      0.018,
      bronze(),
      13,
    );
  }
  const y = liftY(44.8);
  box(h, 3.243, 2.511, 0.277, board(), 12, y + 1.109, 44.92);
  pineDoor(h, 12, y, 44.748, PI, 0.89);
  postSign(h, 12, y + 2.121, 44.611, PI, 'Lighthaven', 'Down car', 'ox').scale.setScalar(1.38);
  a.wall(12, 44.945, 3.478, 0.278, y + 3.428, 0);
  const cart = group(h, 12, y + 0.094, 43.1);
  for (let i = -3; i <= 3; i++) box(cart, 0.173, 0.11, 1.721, strut(), 0.18 * i, 0.142, 0);
  for (const side of [-1, 1]) {
    for (const s of [-1, 1]) wheel(cart, side * 0.493, 0.106, s * 0.577, 0.135, 7).rotation.y = PI / 2;
    box(cart, 0.062, 0.254, 1.84, board(), side * 0.65, 0.288, 0);
    for (const zz of [-0.744, 0.744]) box(cart, 0.097, 0.464, 0.092, trim(), side * 0.636, 0.301, zz);
  }
  crate(cart, -0.218, 0.191, 0.269, 0.09, 0.679, 0.517, 0.351, paintWood(), true);
  crate(cart, 0.31, 0.191, -0.221, 1.616, 0.696, 0.447, 0.4, grain(), false);
  a.wall(12, 43.1, 1.323, 1.69, y + 0.29, y);
  a.wall(12, 43.1, 1.1, 0.71, y + 0.696, y + 0.23);
  winch(h, 10.904, ground(10.904, 27.66), 27.66);
  a.wall(10.904, 27.66, 0.781, 0.614, ground(10.904, 27.66) + 0.75, 0);
  a.clearings.push([12, 37, 1.75, 8.561], [10.9, 27.66, 0.55, 0.48]);
  join(h);
}
function pressHouse(a) {
  const {
    group: scene,
    land: { ground },
  } = a;
  const x = 16,
    z = 14,
    y = ground(x, z);
  const p = group(scene, x, y, z);
  a.clearings.push([x, z, 4.53, 3.658], [16, 18.39, 1.782, 1.164]);
  box(p, 8.6, 0.181, 6.913, mat('sandstone'), 0, -0.044, 0, 1.52);
  a.wall(x, z, 8.58, 6.91, y + 0.047, y - 0.213);
  box(p, 8.272, 3.653, 0.273, chalk(), 0, 1.734, -3.117, 1.761);
  a.wall(x, z - 3.117, 8.352, 0.306, y + 3.654, y - 0.175);
  for (const s of [-1, 1]) {
    for (const i of [-1, 0, 1]) {
      const X = 3.945 * s,
        Z = 3.12 * i;
      box(p, 0.213, 3.596, 0.226, trim(), X, 1.724, Z);
      box(p, 0.31, 0.529, 0.316, birch(), X, 0.181, Z);
      box(p, 0.28, 0.22, 0.28, board(), X, 3.39, Z);
      if (i > -1) beam(p, [X, 3.355, Z - 0.768], [X, 2.59, Z], 0.128, 0.14, trim());
      if (i < 1) beam(p, [X, 3.355, Z + 0.768], [X, 2.59, Z], 0.128, 0.14, trim());
      a.wall(x + X, z + Z, 0.25, 0.243, y + 3.64, y - 0.1);
    }
    panes(p, s * 2.505, 1.61, -2.973, 1.355, 1.745);
    panes(p, s * 2.505, 1.61, -3.256, 1.355, 1.745, PI);
    box(p, 0.186, 0.15, 6.67, trim(), s * 3.945, 3.437, 0);
    box(p, 0.152, 0.476, 6.193, stonework(), s * 3.945, 0.186, 0, 0.94);
    a.wall(x + 3.945 * s, z, 0.148, 6.33, y + 0.424, y - 0.12);
    beam(p, [s * 2.66, 3.373, 3.147], [s * 3.99, 2.134, 3.147], 0.183, 0.198, board());
    box(p, 0.128, 3.701, 0.14, trim(), s * 0.862, 1.75, -2.937);
  }
  pineDoor(p, 0, 0.049, -2.89, 0, 0.644);
  tiles(p, 9.352, 7.87, 3.306, 1.886);
  for (const j of [-3.33, 0, 3.33]) truss(p, 8.226, 3.422, 1.708, j);
  a.wall(x, z, 9.274, 7.722, y + 5.197, y + 3.277);
  const banner = postSign(p, 0, 3.301, 3.48, 0, 'Cider House', 'Windfall Mill', 'ox');
  banner.scale.setScalar(2.217);
  const vat = group(p, 0, 0.048, 0.064);
  const m = trim();
  for (const s of [-1, 1]) {
    box(vat, 0.187, 2.181, 0.214, m, 1.019 * s, 1.09, 0);
    beam(vat, [1.026 * s, 0.849, 0], [1.025 * s, 0.099, 0.697], 0.126, 0.163, grain());
    box(vat, 0.266, 0.188, 1.497, m, 1.011 * s, 0.084, 0);
    for (const h of [0.32, 1.838]) spindle(vat, 1.018 * s, h, 0.099, 0.047, 0.065, bronze());
    a.wall(x + 1.014 * s, z + 0.064, 0.241, 0.416, y + 2.217, y);
  }
  box(vat, 2.537, 0.247, 0.274, board(), 0, 1.942, 0);
  box(vat, 2.25, 0.108, 1.503, grain(), 0, 0.514, -0.059);
  pot(vat, 0, 0.634, 0, 0.674, 0.163, grain(0x986242), 0.619, 28);
  for (let k = 0; k < 28; k++) {
    const angle = (tau * k) / 28;
    box(
      vat,
      0.112,
      0.394,
      0.069,
      grain(k % 2 ? 0xc88845 : 0xcf9f52),
      0.577 * sin(angle),
      0.872,
      0.577 * cos(angle),
      0.614,
    ).rotation.y = angle;
  }
  for (const r of [0.728, 1.019]) arc(vat, 0, r, 0, 0.613, 0.026, iron(), true, 28);
  pot(vat, 0, 1.11, 0, 0.553, 0.166, board(), 0.552, 24);
  pot(vat, 0, 1.768, 0, 0.088, 1.36, metal(), 0.088, 14);
  for (let h = 1.244; h < 2.412; h += 0.06) arc(vat, 0, h, 0, 0.104, 0.019, bronze(), true, 14);
  link(vat, [-0.77, 2.322, 0], [0.77, 2.322, 0], 0.054, grain());
  a.wall(x, z + 0.064, 2.232, 1.494, y + 0.642, y + 0.493);
  a.round(x, z + 0.064, 0.623, y + 1.231, y + 0.576);
  a.wall(x, z + 0.064, 0.182, 0.178, y + 2.487, y + 1.189);
  for (let i = 0; i < 6; i++) {
    const u = (i % 2 ? -1 : 1) * (2.731 + 0.647 * (i % 3 === 1 ? 1 : 0)),
      v = -2.337 + floor(i / 2) * 0.756;
    cooper(p, u, 0.045, v, 1.09);
    a.round(x + u, z + v, 0.343, y + 0.919, y);
  }
  for (const side of [-1, 1]) {
    const X = 3.743 * side;
    lantern(p, X, 1.944, 3.26, 0.981);
    box(p, 0.366, 0.062, 0.304, board(), X, 1.924, 3.19);
    a.lamp(x + X, y + 2.094, z + 3.413, 0xffc976, 1.46, 4.14);
  }
  join(p);
}

function hobPorch(a) {
  const x = 32,
    z = 35,
    y = a.land.ground(x, z);
  const p = group(a.group, x, y, z, PI);
  a.clearings.push([x, z, 3.82, 2.81]);
  box(p, 5.676, 2.656, 3.02, chalk(), 0, 1.247, -0.988);
  a.wall(x, z + 0.988, 5.676, 3.022, y + 2.596, y - 0.11);
  box(p, 6.112, 0.191, 1.963, board(), 0, 0.018, 1.489);
  a.wall(x, z - 1.489, 6.11, 1.963, y + 0.113, y - 0.013, { deck: true });
  box(p, 1.886, 0.091, 0.349, grain(), 0, 0.047, 2.562);
  for (const s of [-1, 1]) {
    box(p, 0.192, 2.668, 0.242, trim(), s * 2.731, 1.296, 2.249);
    box(p, 0.219, 2.622, 0.29, trim(), s * 2.766, 1.24, 0.433);
    panes(p, s * 1.796, 1.515, 0.527, 1.249, 1.342);
    panes(p, s * 1.796, 1.515, -2.501, 1.249, 1.342, PI);
    panes(p, s * 2.861, 1.36, -0.986, 1.478, 1.04, (s * PI) / 2);
    for (const side of [1, -1])
      beam(p, [s * 2.74, 1.971, 2.271], [s * (2.74 + 0.637 * side), 2.636, 2.271], 0.136, 0.129, board());
    a.wall(x + s * 2.731, z - 2.249, 0.214, 0.236, y + 2.632, y);
  }
  pineDoor(p, 0, 0.115, 0.568, 0, 0.628);
  box(p, 6.416, 0.128, 0.223, board(), 0, 2.537, 2.26);
  const roof = group(p, 0, 0, -0.096, PI / 2);
  tiles(roof, 6.258, 6.634, 2.476, 1.497, mat('shingle', 0x51736f));
  for (const i of [-1, 1]) truss(roof, 5.46, 2.578, 1.316, 3.01 * i);
  a.wall(x, z, 6.644, 6.213, y + 3.967, y + 2.487);
  box(p, 0.679, 2.087, 0.522, mat('brick', 0xfff2db), 2.184, 3.718, -1.061, 0.591);
  box(p, 0.89, 0.267, 0.683, stonework(), 2.184, 4.823, -1.061);
  postSign(p, -1.784, 2.338, 2.269, 0, 'Hob');
  const seat = group(p, 1.687, 0.113, 1.368);
  for (let i = 0; i < 5; i++) box(seat, 1.403, 0.044, 0.127, grain(0x866049), 0, 0.363, (i - 2) * 0.138);
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) box(seat, 0.076, 0.387, 0.071, trim(), 0.577 * s, 0.175, 0.23 * j);
    box(seat, 0.067, 0.473, 0.061, trim(), 0.587 * s, 0.594, -0.278);
  }
  for (const h of [0.566, 0.727]) box(seat, 1.424, 0.141, 0.084, strut(), 0, h, -0.291);
  a.wall(x - 1.687, z - 1.368, 1.415, 0.696, y + 0.502, y + 0.447);
  a.wall(x - 1.687, z - 1.089, 1.466, 0.079, y + 0.918, y + 0.497);
  crate(p, -1.911, 0.114, 1.31, 0, 0.811, 0.614, 0.398, grain(), true);
  a.wall(x + 1.911, z - 1.31, 0.82, 0.607, y + 0.527, y + 0.096);
  lantern(p, 0.846, 1.691, 0.697);
  a.lamp(x - 0.814, y + 1.762, z - 0.943, 0xffb667, 1.27, 4.01);
  join(p);
}
export function wagon(root, x, y, z, yaw = 0, size = 1) {
  const g = group(root, x, y, z, yaw);
  g.scale.setScalar(size);
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) wheel(g, 0.887 * s, 0.446, j * 0.872, 0.418).rotation.y = PI / 2;
    link(g, [-0.948, 0.456, 0.871 * s], [0.948, 0.456, 0.871 * s], 0.065, metal());
    for (let i = -1; i < 2; i++) box(g, 0.049, 0.169, 2.281, paintWood(), 0.727 * s, 0.974 + i * 0.187, 0, 0.825);
    for (const q of [-1, 0, 1]) box(g, 0.088, 0.726, 0.09, board(), s * 0.771, 0.927, q * 1.081);
    for (const k of [-1, 0, 1]) box(g, 1.417, 0.171, 0.058, paintWood(), 0, 0.974 + k * 0.187, 1.118 * s, 0.946);
    beam(g, [s * 0.383, 0.548, -0.9], [s * 0.518, 0.231, -2.843], 0.08, 0.082, board());
    box(g, 0.096, 0.33, 0.099, metal(), s * 0.515, 0.154, -2.671);
  }
  box(g, 1.554, 0.138, 2.31, grain(), 0, 0.579, 0);
  box(g, 1.468, 0.113, 0.403, trim(), 0, 1.218, -0.927);
  return g;
}
function windfall(a) {
  const {
    group: root,
    grove,
    land: { ground },
  } = a;
  vaultLift(a);
  pressHouse(a);
  hobPorch(a);
  const h = group(root);
  wagon(h, 45, ground(45, 37), 37);
  a.wall(45, 37, 1.707, 2.374, ground(45, 37) + 1.21, ground(45, 37) + 0.479);
  for (const k of [-1, 1])
    for (const j of [-1, 1]) a.wall(45 + 0.883 * k, 37 + 0.857 * j, 0.11, 0.884, ground(45, 37) + 0.891, 0);
  a.clearings.push([45, 37, 2.12, 2.81]);
  for (const [x, z, size] of [
    [47, 38, 0.83],
    [47.55, 37.778, 0.734],
    [46.843, 37.344, 0.746],
    [43.419, 37.167, 0.974],
  ]) {
    cooper(h, x, ground(x, z), z, size);
    a.round(x, z, 0.311 * size, ground(x, z) + size * 0.817, 0);
  }
  for (let i = 0; i < 3; i++)
    crate(h, 43.48, ground(43.48, 38.412) + i * 0.391, 38.412, 0.12 * i, 0.716, 0.592, 0.38, grain(), false);
  a.wall(43.48, 38.412, 0.724, 0.59, ground(43.48, 38.412) + 1.18, 0);
  postSign(h, 43.48, ground(43.48, 38.412) + 0.565, 38.742, 0, 'Fruit car');
  join(h);
  const old = [
    [33, 9],
    [37, 9],
    [41, 9],
    [33, 15],
    [37, 15],
    [41, 15],
  ];
  for (const [i, [x, z]] of old.entries()) grove.tree(x, z, 1 - 0.074 * (i % 3), i === 4 ? 1 : 0, 'old' + i);
  a.clearings.push([37, 12, 5.83, 4.46]);
  for (const [x, z, r] of [
    [8, 10, 1.59],
    [8, 37, 1.24],
    [5, 35, 1.01],
    [48, 14, 1.41],
    [46, 7, 1.11],
    [51, 8, 1.16],
    [39, 33, 1.14],
    [24, 39, 1.185],
    [22, 41, 0.871],
    [49, 43, 1.21],
    [34, 42, 1.08],
    [14, 5, 1.08],
    [19, 5, 0.97],
    [4, 14, 0.832],
  ])
    grove.tree(x, z, r, 2);
  cypress(a, [
    [4, 5, 6.6],
    [6, 6, 6],
    [22, 8, 5.8],
    [24, 7, 7],
    [7, 24, 5.9],
    [6, 27, 6.7],
    [6, 28.6, 5.4],
    [51, 21, 6.5],
    [50, 19.3, 7.2],
    [37, 37, 6.2],
    [38, 38, 5.3],
    [28, 41, 6.4],
    [27, 42, 5.3],
    [50, 35, 6.1],
  ]);
}
export function village(a) {
  edgeRails(a);
  [windfall, millrace, larkBank, saddle][a.id]?.(a);
  a.grove.finish();
}

function bridge(a) {
  const h = group(a.group, 28, 6.049, 26);
  for (let i = 0; i < 66; i++) {
    const x = -9.2625 + i * 0.285;
    box(h, 0.281, 0.121, 2.281, grain(i % 3 === 1 ? 0xa9815a : 0xb18a66), x, -0.06, 0, 1.13);
    for (const s of [-1, 1]) pot(h, x, 0.002, 0.926 * s, 0.016, 0.008, iron(), 0.014, 5);
  }
  a.wall(28, 26, 18.81, 2.274, 6.051, 5.93, { deck: true, style: '#c4a06c' });
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      box(h, 9.398, 0.251, 0.212, trim(), j * 4.712, -0.198, 0.938 * s);
      beam(h, [j * 0.887, 0.787, s * 1.073], [j * 9.226, 0.787, s * 1.073], 0.11, 0.127, board());
      a.wall(28 + j * 5.086, 26 + s * 1.072, 8.411, 0.144, 6.909, 6.041);
      for (let k = 0; k < 5; k++) {
        const x = j * (0.937 + 2.061 * k);
        box(h, 0.132, 2.518, 0.144, board(), x, -0.301, s * 1.073);
        box(h, 0.169, 0.111, 0.161, bronze(), x, 0.972, s * 1.073);
        a.wall(28 + x, 26 + s * 1.073, 0.142, 0.161, 7.064, 4.46);
        if (k === 0 || k === 4) {
          lantern(h, x, 1.029, s * 1.073, 0.822);
          a.lamp(28 + x, 7.25, 26 + s * 1.073, 0xffbd69, 1.38, 4.44);
        }
        if (k > 0)
          bend(
            h,
            [
              [x, 0.658, s * 1.073],
              [x - j * 1.03, 0.346, s * 1.073],
              [x - j * 2.06, 0.659, s * 1.073],
            ],
            0.019,
            grain(),
            11,
          );
      }
    }
  }
  // Two landings just above the shallows. The space beneath is navigable.
  for (let i = 0; i < 3; i++) {
    const x = 27.32 + i * 0.68;
    box(h, 0.636, 0.107, 0.501, board(), x, -0.196, 1.352);
    box(h, 0.636, 0.11, 0.522, board(), x, -0.343, 1.799);
  }
  a.wall(28, 27.352, 1.997, 0.49, 5.902, 5.798);
  a.wall(28, 27.799, 1.997, 0.531, 5.761, 5.646);
  join(h);
}
function spill(a) {
  const {
    group: scene,
    land: { ground },
  } = a;
  const y = ground(30, 7);
  const h = group(scene, 30, y, 7);
  a.clearings.push([30, 7.44, 3.87, 2.63]);
  const slate = mat('slate', 0x74868a);
  box(h, 7.32, 0.267, 3.727, slate, 0, -0.072, -0.167);
  a.wall(30, 6.833, 7.315, 3.73, y + 0.062, y - 0.186);
  box(h, 7.516, 2.426, 0.591, mat('stone', 0xc6c3b2), 0, 1.156, -2.069, 1.44);
  a.wall(30, 4.931, 7.514, 0.591, y + 2.367, y - 0.066);
  for (const j of [-1, 0, 1]) {
    const x = j * 2.248;
    const inner = group(h, x, 0.758, -1.737);
    const m = j ? stonework() : mat('sandstone');
    box(inner, 1.332, 0.846, 0.049, flat(0x181f19), 0, -0.317, 0.039);
    spindle(inner, 0, 0, 0.036, 0.655, 0.082, flat(0x181f19), 18);
    voussoirs(inner, 0, 0, 0.136, 0.662, 0.213, 11, 0.206);
    for (const s of [-1, 1]) {
      box(inner, 0.283, 0.913, 0.238, m, 0.777 * s, -0.418, 0.132);
      box(inner, 0.38, 0.21, 0.311, birch(), 0.777 * s, 0, 0.141);
    }
    for (let i = -2; i < 3; i++) box(inner, 0.026, 1.18, 0.032, metal(), i * 0.23, -0.133, 0.111);
    const copper = metal(0xb5834f);
    spindle(inner, 0, -0.014, 0.211, 0.132, 0.624, copper, 16);
    spindle(inner, 0, -0.014, 0.531, 0.104, 0.023, button(), 18);
    const water = flat(0x60bdc6, { roughness: 0.11, transparent: true, opacity: 0.74 });
    const q = group(inner);
    q.userData.live = true;
    bend(
      q,
      [
        [0, -0.015, 0.526],
        [0, -0.062, 0.681],
        [0, -0.25, 0.809],
        [0, -0.586, 0.852],
      ],
      0.056,
      water,
      18,
      7,
    );
    a.ticks.push((_, t) => {
      q.scale.x = 0.96 + 0.078 * sin(t * 6.4 + j);
    });
  }
  box(h, 7.934, 0.202, 0.807, birch(), 0, 2.421, -2.096);
  postSign(h, 0, 1.994, -1.737, 0, 'Upper Spring');
  for (const side of [-1, 1]) {
    box(h, 0.219, 0.412, 2.021, slate, 3.478 * side, 0.227, -0.61);
    a.wall(30 + 3.478 * side, 6.39, 0.211, 2.011, y + 0.427, y);
  }
  box(h, 6.804, 0.34, 1.921, flat(0x286565, { roughness: 0.184, metalness: 0.18 }), 0, 0.167, -0.629);
  box(h, 6.824, 0.098, 0.398, trim(), 0, 0.279, 0.372);
  a.wall(30, 6.427, 6.793, 2.061, y + 0.341, y + 0.056);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 1.61;
    const chute = group(h, x, 0.076, 1.084);
    box(chute, 1.316, 0.151, 1.287, slate, 0, 0.068, 0);
    for (const side of [-1, 1]) {
      box(chute, 0.11, 0.293, 1.337, stonework(), side * 0.594, 0.131, 0);
      box(chute, 0.082, 0.812, 0.114, metal(), side * 0.46, 0.476, 0.429);
    }
    box(chute, 1.12, 0.052, 0.111, bronze(), 0, 0.826, 0.429);
    postSign(
      chute,
      0,
      0.884,
      0.494,
      0,
      ['Red Row', 'Terrace', 'Bank', 'High Row'][i],
      '',
      ['ox', 'cobalt', 'pine', 'ox'][i],
    ).scale.setScalar(0.654);
    a.wall(30 + x, 8.087, 1.319, 1.279, y + 0.409, y + 0.047);
  }
  for (let j = 0; j < 3; j++) {
    const x = 34.46 + j * 1.271;
    const stand = ground(x, 5.387);
    box(h, 0.33, y + 0.681 - stand, 0.46, stonework(), x - 30, (0.681 + stand - y) / 2, -1.613);
    a.wall(x, 5.387, 0.331, 0.458, y + 0.681, stand - 0.048);
  }
  const race = group(h, 3.619, 0.704, -1.613);
  for (const k of [-1, 1]) box(race, 4.116, 0.313, 0.061, grain(), 2.048, 0, k * 0.216);
  box(race, 4.116, 0.162, 0.383, flat(0x47948c, { roughness: 0.166 }), 2.048, -0.041, 0);
  a.wall(35.683, 5.387, 4.113, 0.499, y + 0.859, y + 0.541);
  join(h);
}
function mill(a) {
  const x = 42,
    z = 14,
    y = a.land.ground(x, z),
    q = group(a.group, x, y, z);
  a.clearings.push([x, z, 4.27, 4.04]);
  box(q, 6.391, 3.108, 4.596, stonework(), 0, 1.432, -0.782, 1.532);
  box(q, 6.663, 2.063, 4.741, mat('stucco', 0xeed3a4), 0, 3.955, -0.782);
  box(q, 6.993, 0.222, 5.065, trim(), 0, 2.989, -0.782);
  const roof = group(q, 0, 0, -0.773, PI / 2);
  tiles(roof, 5.724, 7.375, 4.843, 2.611, mat('shingle', 0x83563b));
  for (const side of [-1, 1]) {
    truss(roof, 5.279, 4.92, 2.339, side * 3.361);
    panes(q, side * 1.775, 3.979, 1.614, 1.353, 1.218);
    panes(q, side * 1.642, 1.459, -3.133, 1.38, 1.41, PI);
    panes(q, side * 3.214, 1.711, -0.574, 1.37, 1.302, (side * PI) / 2);
    panes(q, side * 3.399, 4.143, -0.574, 1.48, 1.18, (side * PI) / 2);
    for (let j = -1; j <= 1; j++) box(q, 0.141, 2.063, 0.143, trim(), 3.34 * side, 3.96, -0.771 + j * 2.341);
  }
  for (let j = -1; j < 2; j++) box(q, 0.141, 2.041, 0.132, trim(), j * 2.853, 3.964, 1.644);
  pineDoor(q, 1.864, 0, 1.579, 0, 0.631);
  a.wall(x, z - 0.781, 6.541, 4.826, y + 6.784, 0);
  postSign(q, 1.866, 2.69, 1.622, 0, 'Millrace');
  lantern(q, 2.801, 1.769, 1.731);
  a.lamp(44.831, y + 1.921, 15.972, 0xffc672, 1.931, 5.17);
  const paddle = group(q, -1.248, 1.471, 2.373);
  const m = paintWood();
  for (const s of [-1, 1]) {
    const f = group(paddle, 0, 0, 0.36 * s);
    for (const r of [1.196, 1.354]) arc(f, 0, 0, 0, r, 0.067, board(), false, 32);
    for (let j = 0; j < 8; j++) {
      const v = (tau * j) / 8;
      const p = group(f);
      p.rotation.z = v;
      box(p, 0.162, 1.34, 0.144, board(), 0, 0.617, 0, 0.98);
      spindle(p, 0, 1.183, s * 0.077, 0.046, 0.081, bronze());
    }
  }
  for (let j = 0; j < 22; j++) {
    const q = group(paddle);
    q.rotation.z = (tau * j) / 22;
    box(q, 0.077, 0.333, 0.91, m, 0, 1.278, 0, 0.69);
  }
  spindle(paddle, 0, 0, -0.229, 0.186, 1.346, metal());
  spindle(paddle, 0, 0, 0.486, 0.107, 0.113, bronze());
  join(paddle);
  live(paddle);
  a.ticks.push((dt) => {
    paddle.rotation.z -= dt * (a.flow ?? 0.192);
  });
  a.wall(x - 1.248, z + 2.373, 2.947, 0.967, y + 2.937, y);
  // An undershot wheel. The fall from the spring is visible along the
  // trestle and passes under the axle before the water sinks below ground.
  const trough = group(a.group);
  const water = flat(0x447d7a, { roughness: 0.11 });
  const height = (z) => 8.63 - (z - 5.38) * 0.041;
  for (let j = 0; j <= 4; j++) {
    const zz = 5.357 + j * 2.746,
      t = a.land.ground(37.68, zz);
    const h = height(zz) - t;
    box(trough, 0.229, h + 0.137, 0.226, board(), 37.68, t + h / 2 - 0.092, zz);
    box(trough, 0.541, 0.106, 0.399, trim(), 37.68, height(zz) - 0.117, zz);
    a.wall(37.68, zz, 0.237, 0.24, height(zz), t - 0.1);
    if (j === 4) break;
    const u = zz + 2.746;
    beam(trough, [37.68, height(zz), zz], [37.68, height(u), u], 0.431, 0.156, water);
    for (const s of [-1, 1])
      beam(trough, [37.68 + 0.191 * s, height(zz), zz], [37.68 + 0.191 * s, height(u), u], 0.066, 0.264, grain());
    a.wall(37.68, (zz + u) / 2, 0.426, u - zz, height(zz) + 0.136, height(u) - 0.119);
  }
  for (const s of [-1, 1])
    beam(
      trough,
      [37.68, height(16.34), 16.373 + 0.15 * s],
      [40.141, 7.414, 16.373 + 0.15 * s],
      0.187,
      0.058,
      grain(),
    );
  beam(trough, [37.68, height(16.34), 16.373], [40.141, 7.416, 16.373], 0.103, 0.261, water);
  a.wall(38.86, 16.373, 2.385, 0.357, 8.324, 7.336);
  box(trough, 2.746, 0.105, 0.556, stonework(), 40.969, 7.364, 16.373);
  box(trough, 2.653, 0.082, 0.421, water, 40.971, 7.419, 16.373);
  join(trough);

  join(q);
}
function washingGreen(a) {
  const g = group(a.group);
  const next = roll(862);
  const y = a.land.ground(14, 37);
  const m = group(g, 14, y, 37);
  for (const j of [-1, 1]) {
    box(m, 0.137, 1.951, 0.136, board(), 2.581 * j, 0.866, 0);
    a.wall(14 + 2.581 * j, 37, 0.133, 0.147, y + 1.839, y - 0.25);
  }
  link(m, [-2.581, 1.781, 0], [2.581, 1.781, 0], 0.019, grain());
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.857;
    const cloth = group(m, x, 1.758, 0);
    box(
      cloth,
      0.721,
      0.748 + 0.438 * next(),
      0.012,
      mat('linen', [0xf7e8aa, 0xb1becd, 0xd8ab6f, 0xec7469, 0xe9d299][i]),
      0,
      -0.439,
      0,
      0.82,
    );
    for (const s of [-1, 1]) box(cloth, 0.041, 0.149, 0.051, grain(), 0.279 * s, 0, 0);
    live(cloth);
    a.ticks.push((_, t) => {
      cloth.rotation.x = 0.123 * sin(1.39 * t + i * 0.5) + 0.062 * sin(2.64 * t + i * 0.624);
    });
  }
  for (const [x, z, r] of [
    [15, 35, 0.38],
    [13.43, 34.9, 0.48],
  ]) {
    const yy = a.land.ground(x, z);
    turned(
      g,
      x,
      yy,
      z,
      [
        [0.01, 0.024],
        [r * 0.86, 0.024],
        [r, 0.317],
        [r * 0.915, 0.317],
        [r * 0.796, 0.066],
        [0.002, 0.066],
      ],
      grain(),
      16,
    );
    for (const v of [0.084, 0.279]) arc(g, x, yy + v, z, r * (v < 0.1 ? 0.89 : 0.983), 0.019, metal(), true, 16);
    pot(g, x, yy + 0.218, z, r * 0.932, 0.018, flat(0x508584, { roughness: 0.18 }), r * 0.927, 16);
    a.round(x, z, r, yy + 0.328, yy - 0.023);
  }
  const x = 12,
    z = 14,
    h = a.land.ground(x, z);
  const reed = group(g, x, h, z);
  box(reed, 4.728, 0.168, 1.612, stonework(), 0, 0.058, 0, 0.936);
  box(reed, 4.523, 0.046, 1.454, flat(0x486d5e), 0, 0.145, 0);
  for (const s of [-1, 1]) {
    box(reed, 4.713, 0.278, 0.166, trim(), 0, 0.149, s * 0.724);
    box(reed, 0.129, 0.28, 1.644, trim(), s * 2.227, 0.141, 0);
  }
  a.wall(x, z, 4.713, 1.512, h + 0.283, h - 0.059);
  for (let j = 0; j < 109; j++) {
    const u = next() * 4.32 - 2.16,
      v = next() * 1.134 - 0.567,
      b = next() * 0.748 + 0.442;
    link(reed, [u, 0.158, v], [u + 0.142, b, v - 0.061], 0.023, flat(j % 3 === 0 ? 0xa2993b : 0x737f38), 0.004, 5);
    if (j % 3 === 1) oval(reed, u + 0.134, b - 0.04, v - 0.06, 0.029, 0.138, 0.027, flat(0x68411c), 7);
  }
  join(g);
}
function millrace(a) {
  pondWater(a);
  bridge(a);
  spill(a);
  mill(a);
  washingGreen(a);
  for (const [i, [x, z]] of [
    [43.5, 31.7],
    [48, 31.7],
    [44, 37],
    [48, 37],
  ].entries())
    a.grove.tree(x, z, 0.842 + (i % 3) * 0.08, 2, 'mill' + i);
  for (const [x, z, size] of [
    [8, 14, 1.13],
    [7, 9, 1.01],
    [8, 36, 1.09],
    [7, 41, 1.18],
    [12, 43, 0.98],
    [20, 6, 1.06],
    [35, 11, 0.89],
    [52, 22, 1.06],
    [28, 38, 0.84],
    [48, 9, 1.17],
    [21, 18, 0.69],
  ])
    a.grove.tree(x, z, size, 1);
  cypress(a, [
    [4, 5, 7.7],
    [6, 5, 6.3],
    [9, 20, 6],
    [8, 19.5, 5.5],
    [24, 42, 5.6],
    [41, 40, 6.4],
    [43, 42, 5.3],
    [50, 18, 7.4],
    [48, 21, 6.5],
    [23, 8, 5.8],
    [21.6, 7.8, 6.6],
    [32, 15, 7.51],
  ]);
}

function greenhouse(a) {
  const x = 13,
    z = 34,
    y = a.land.ground(x, z);
  const q = group(a.group, x, y, z);
  a.clearings.push([x, z, 4.572, 3.371]);
  const frosted = flat(0x88cdbe, {
    transparent: true,
    roughness: 0.091,
    metalness: 0.28,
    opacity: 0.207,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const m = mat('deck', 0x57968a),
    walls = mat('brick', 0xffd3a4);
  const pane = group(q);
  const geom = [],
    faces = [];
  function glass(a, b, c, d = null) {
    const start = geom.length / 3;
    geom.push(...a, ...b, ...c);
    faces.push(start, start + 1, start + 2);
    if (d) {
      geom.push(...d);
      faces.push(start, start + 2, start + 3);
    }
  }
  const sideWidth = 2.879,
    rise = 1.55,
    base = 2.359;
  const step = 1.05,
    x0 = 4.201;
  for (let i = -4; i <= 4; i++) {
    const dx = i * step;
    for (const s of [-1, 1]) {
      if (abs(i) > 1) {
        box(q, 0.096, 2.464, 0.079, m, dx, 1.153, s * sideWidth);
        if (abs(i) === 2) beam(q, [dx, 2.267, s * sideWidth], [dx * 0.54, 1.866, s * sideWidth], 0.065, 0.081, m);
        a.wall(x + dx, z + s * sideWidth, 0.101, 0.083, y + base, y - 0.17);
      }
      beam(q, [dx, base, s * sideWidth], [dx, base + rise, 0], 0.081, 0.093, m);
      if (i === 4) continue;
      const u = dx + step,
        h = base + rise,
        b = s * sideWidth;
      // A roof tree has taken three lights out of the old conservatory.
      if ((s === 1 && i < 0) || (s === -1 && i > 1)) {
        if (i % 2 === 1) glass([dx, base, b], [u, base, b], [u, h, 0]);
        continue;
      }
      glass([dx, base, b], [u, base, b], [u, h, 0], [dx, h, 0]);
      if (i < -2 || i >= 2) {
        glass([dx, 0.886, b], [u, 0.886, b], [u, base, b], [dx, base, b]);
      }
    }
  }
  for (const s of [-1, 1]) {
    box(q, 0.112, 1.136, 2 * sideWidth, walls, s * x0, 0.376, 0, 0.931);
    a.wall(x + s * x0, z, 0.172, sideWidth * 2, y + 0.942, y - 0.13);
    for (let i = -2; i <= 2; i++) {
      const zz = i * 0.956,
        top = base + rise * (1 - abs(zz) / sideWidth);
      box(q, 0.069, top - 0.831, 0.057, m, s * x0, 0.832 + (top - 0.831) * 0.5, zz);
    }
    glass(
      [s * x0, 0.931, -sideWidth],
      [s * x0, base, -sideWidth],
      [s * x0, base, sideWidth],
      [s * x0, 0.931, sideWidth],
    );
    glass([s * x0, base, -sideWidth], [s * x0, base + rise, 0], [s * x0, base, sideWidth]);
    a.wall(x + s * x0, z, 0.101, sideWidth * 2, y + base, y + 0.855);
    box(q, 0.172, 0.099, 2 * sideWidth + 0.27, m, x0 * s, 0.969, 0);
    for (const j of [-1, 1]) {
      box(q, 2.13, 0.932, 0.122, walls, s * 3.144, 0.344, sideWidth * j, 0.843);
      box(q, 2.241, 0.102, 0.217, m, s * 3.144, 0.861, sideWidth * j);
      a.wall(x + s * 3.144, z + sideWidth * j, 2.151, 0.189, y + base, y - 0.166);
    }
    box(q, x0 * 2 + 0.2, 0.131, 0.109, m, 0, base, sideWidth * s);
    beam(
      q,
      [-x0, base + rise * 0.56, sideWidth * 0.448 * s],
      [x0, base + rise * 0.56, sideWidth * 0.448 * s],
      0.063,
      0.063,
      m,
    );
    box(q, x0 * 2 + 0.309, 0.096, 0.094, bronze(), 0, base + rise + 0.026, 0.081 * s);
    box(q, 2.169, 0.164, 0.109, m, 0, base - 0.103, s * sideWidth);
  }
  const glassGeom = new T.BufferGeometry();
  glassGeom.setAttribute('position', new T.Float32BufferAttribute(geom, 3));
  glassGeom.setIndex(faces);
  glassGeom.computeVertexNormals();
  mesh(pane, glassGeom, frosted).castShadow = false;
  a.wall(x, z, 8.49, 5.846, y + 3.931, y + base - 0.093);
  postSign(q, 0, base - 0.184, sideWidth + 0.079, 0, 'Winter Garden', 'Lark Bank', 'pine').scale.setScalar(1.36);
  postSign(q, 0, base - 0.184, -sideWidth - 0.079, PI, 'Winter Garden', 'Lark Bank', 'pine').scale.setScalar(1.36);
  for (const s of [-1, 1]) {
    const dx = s * 2.633;
    box(q, 1.192, 0.081, 3.46, grain(), dx, 0.759, 0, 0.744);
    a.wall(x + dx, z, 1.192, 3.46, y + 0.802, y + 0.714);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        box(q, 0.11, 0.791, 0.127, board(), dx + i * 0.476, 0.362, j * 1.643);
        a.wall(x + dx + i * 0.476, z + j * 1.643, 0.108, 0.119, y + 0.775, y - 0.068);
      }
    for (let i = 0; i < 5; i++) {
      const z0 = -1.42 + i * 0.667;
      const pad = group(q, dx + 0.33 * s, 0.798, z0);
      turned(
        pad,
        0,
        0,
        0,
        [
          [0.01, 0.004],
          [0.114, 0.004],
          [0.167, 0.188],
          [0.184, 0.191],
          [0.18, 0.221],
          [0.149, 0.223],
          [0.119, 0.152],
          [0.005, 0.166],
        ],
        flat(i % 2 ? 0x924b37 : 0xbc6f4a),
        12,
      );
      pot(pad, 0, 0.198, 0, 0.151, 0.014, mat('mulch'), 0.15, 12);
      for (let k = 0; k < 5; k++) {
        const u = sin(k * 2.4),
          v = cos(k * 2.4);
        const leaf = oval(
          pad,
          u * 0.102,
          0.322 + (i % 3) * 0.014,
          v * 0.082,
          0.048,
          0.142,
          0.061,
          flat(k % 2 ? 0x618350 : 0x789839),
          7,
        );
        leaf.rotation.set(v * 0.735, 0, -u * 0.663);
      }
    }
    lantern(q, dx, 0.801, -1.322, 0.88);
    a.lamp(x + dx, y + 1.062, z - 1.23, 0xffcd82, 0.86, 3.49);
  }
  const tubs = group(q);
  for (let j = 0; j < 3; j++) {
    crate(tubs, 0.797 + j * 0.396, 0.02, 1.902 + j * 0.258, PI / 2, 0.598, 0.352, 0.269, grain(0x955d34), false);
  }
  a.wall(x + 1.147, z + 2.197, 1.084, 1.136, y + 0.292, y);
  join(q);
}
function wallGarden(a, x, z, w) {
  const y = a.land.ground(x, z);
  const q = group(a.group, x, y, z);
  const next = roll(34 + Math.round(x + z));
  const m = mat('slate', 0xddc5a2);
  for (const s of [-1, 1]) {
    const p = group(q, s * w * 0.318, 0, 0);
    box(p, w * 0.376, 0.681, 0.784, m, 0, 0.272, 0, 0.824);
    box(p, w * 0.396, 0.134, 0.858, birch(), 0, 0.672, 0, 0.764);
    box(p, w * 0.353, 0.083, 0.637, mat('mulch'), 0, 0.742, 0);
    a.wall(x + s * w * 0.318, z, w * 0.384, 0.817, y + 0.789, y - 0.291);
    for (let i = 0; i < 51; i++) {
      const u = next() * w * 0.344 - w * 0.172,
        v = next() * 0.619 - 0.29,
        h = 0.16 + 0.233 * next();
      const shade = [0x418a51, 0x556b45, 0x7ca243][i % 3];
      const leaf = oval(p, u, 0.707 + h / 2, v, 0.066, h * 0.61, 0.045, flat(shade), 8);
      leaf.rotation.z = 0.89 * (next() - 0.5);
      if (i % 4 === 1) {
        const t = group(p, u, 0.76 + h, v);
        const petal = flat([0xe5a345, 0xd55e48, 0xdb839c, 0xffda92][(i % 5) % 4]);
        for (let j = 0; j < 5; j++) {
          const dx = 0.053 * sin((j * tau) / 5),
            dz = 0.053 * cos((j * tau) / 5);
          oval(t, dx, 0.022, dz, 0.049, 0.023, 0.045, petal, 6);
        }
        oval(t, 0, 0.032, 0, 0.041, 0.03, 0.041, flat(0xf4ce44), 7);
      }
    }
  }
  return join(q);
}
function burrows(a) {
  const {
    group: scene,
    land: { ground },
  } = a;
  const x = 11,
    z = 11,
    y = ground(x, z),
    p = group(scene, x, y, z);
  a.clearings.push([11, 11, 3.146, 1.07]);
  const rng = roll(339);
  // Carve one coherent face out of broken layers of ochre. Every nest has a
  // sunlit lip at the lower edge, a dark tunnel and a different angle.
  const strata = mat('sandstone', 0xfad59a, { side: T.DoubleSide });
  const xyz = [],
    uv = [],
    ix = [];
  const high = (u) =>
    1.262 + 0.147 * cos(1.47 * u) + 0.078 * sin(4.22 * u) - 0.529 * clamp((abs(u) - 2.421) * 1.129);
  const rear = (u) => -0.754 + 0.046 * cos(u * 4.21);
  const faceZ = (u, v) => 0.251 + 0.036 * sin(3.218 * u + v) - 0.094 * v;
  const layers = 6,
    slices = 28;
  for (let j = 0; j <= slices; j++) {
    const u = (j / slices - 0.5) * 6.711,
      h = high(u),
      depth = rear(u);
    const side = clamp((abs(u) - 2.933) * 2.384);
    const section = [
      [u, -0.123, depth],
      [u, -0.123, faceZ(u, 0) - 0.148 * side],
    ];
    for (let k = 1; k < layers; k++) {
      const v = ((h - 0.054) * k) / (layers - 1);
      section.push([u, v, faceZ(u, v) - 0.148 * side]);
    }
    section.push([u, h, 0.011 - 0.226 * side], [u, h - 0.114, depth + 0.061], [u, 0.097, depth]);
    const len = section.length;
    for (let i = 0; i < len; i++) {
      const [u, v, w] = section[i];
      xyz.push(u, v, w);
      uv.push(u * 0.61, (v - w) * 0.543);
      const k = xyz.length / 3 - 1;
      if (i && j) ix.push(k - len - 1, k - 1, k, k - len - 1, k, k - len);
      if ((j === 0 || j === slices) && i > 1) ix.push(k - i, k - 1, k);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(ix);
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  mesh(p, geo, strata);
  a.wall(x, z - 0.282, 6.801, 1.15, y + 1.174, y - 0.21);
  for (let j = 0; j < 31; j++) {
    const u = ((j % 11) - 5) * 0.467 + 0.113 * rng(),
      v = 0.179 + 0.293 * floor(j / 11) + 0.088 * rng();
    if (v > high(u) - 0.17) continue;
    const tunnel = group(p, u, v, faceZ(u, v) + 0.014, 0.13 * rng() - 0.071);
    const r = 0.032 + 0.032 * rng();
    tunnel.rotation.x = -0.089;
    spindle(tunnel, 0, 0, 0, r, 0.023, flat(0x342117), 12);
    arc(tunnel, 0, 0, 0.006, r, 0.012, mat('sandstone', 0xffce92), false, 16);
    oval(tunnel, 0, -r, 0.019, 0.063, 0.012, 0.049, mat('sandstone', 0xffcc83), 7);
  }
  for (let i = 0; i < 77; i++) {
    const u = (rng() - 0.5) * 6.59,
      v = high(u);
    const w = -0.041 - 0.451 * rng();
    const clump = group(p, u, v - 0.073, w, 6.283 * rng());
    for (let j = 0; j < 4; j++) {
      const angle = 1.57 * j;
      const b = oval(
        clump,
        0.041 * sin(angle),
        0.03,
        0.041 * cos(angle),
        0.031,
        0.082 + 0.089 * rng(),
        0.037,
        flat([0x717c34, 0x979044, 0x506936][(i + j) % 3]),
        6,
      );
      b.rotation.set(0.63 * cos(angle), 0, -0.63 * sin(angle));
    }
    if (i % 7 === 1) {
      const end = high(u) - 0.163 - rng() * 0.311;
      const k = faceZ(u, end) + 0.047;
      bend(
        p,
        [
          [u, v - 0.013, w],
          [u + 0.094, v + 0.041, 0.137],
          [u + 0.173, end, k],
        ],
        0.012,
        grain(0x86713c),
      );
      for (let j = 0; j < 4; j++)
        oval(
          p,
          u + 0.169 + 0.051 * sin(j * 4.77),
          end + 0.051 * j,
          k,
          0.047,
          0.059,
          0.022,
          flat(0x678332),
          6,
        ).rotation.z = 0.371 * sin(j * 5.839);
    }
  }
  for (let i = 0; i < 41; i++) {
    const u = (rng() - 0.5) * 6.643;
    stone(p, u, 0.017, 0.275 + 0.141 * rng(), 0.08 + 0.092 * rng(), 0.018 + 0.091 * rng(), 0.11, 0xd8c598, i);
  }
  for (const u of [-2.377, -1.515]) box(p, 0.063, 1.314, 0.067, board(), u, 0.569, 0.397);
  postSign(p, -1.943, 1.093, 0.432, 0, 'Lark Bank', 'South face', 'ox');
  // A rotten bollard and a deep shade tube by the bee hollow.
  const hole = group(scene, 39, ground(39, 18), 18);
  box(hole, 3.891, 0.122, 0.893, board(), 0, 0.827, 0.016);
  a.wall(39, 18, 3.891, 0.893, ground(39, 18) + 0.889, ground(39, 18) + 0.761);
  for (const s of [-1, 1]) {
    box(hole, 0.227, 1.292, 0.201, trim(), 1.753 * s, 0.482, 0);
    a.wall(39 + 1.753 * s, 18, 0.226, 0.206, ground(39, 18) + 1.171, ground(39, 18) - 0.331);
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 3; k++) {
        const xx = s * (1.329 - 0.176 * j),
          yy = 0.963 + 0.159 * k;
        spindle(hole, xx, yy, 0, 0.081, 0.738, grain(j % 2 ? 0xe5bc7e : 0xb37b40), 9);
        spindle(hole, xx, yy, 0.369, 0.064, 0.006, flat(k % 2 ? 0x40271b : 0x5e3724), 9);
      }
    }
  }
  box(hole, 3.886, 0.116, 1.186, mat('shingle'), 0, 1.423, 0);
  a.wall(39, 18, 3.879, 0.931, ground(39, 18) + 1.49, ground(39, 18) + 0.827);
  postSign(hole, 0, 1.16, 0.466, 0, 'Hollow');
  const low = group(scene, 21, ground(21, 21), 21);
  // Fallen limb propped in a fork. A small, dry space survives underneath.
  const middle = group(low);
  link(middle, [-0.638, 0.332, -0.23], [0.638, 0.331, -0.231], 0.183, mat('bark'), 0.177, 12);
  for (const s of [-1, 1]) {
    pot(low, s * 0.831, 0.108, -0.253, 0.142, 0.29, mat('bark'), 0.171, 10);
    a.round(21 + s * 0.831, 20.758, 0.172, ground(21, 21) + 0.251, ground(21, 21) - 0.186);
    link(low, [s * 1.327, 0.333, -0.23], [s * 0.642, 0.331, -0.231], 0.188, mat('bark'), 0.179, 12);
    link(low, [s * 0.642, 0.331, -0.231], [s * 0.633, 0.331, -0.231], 0.171, grain(), 0.17, 12);
    a.wall(21 + s * 0.977, 20.77, 0.682, 0.363, ground(21, 21) + 0.533, ground(21, 21) + 0.156);
  }
  const chamber = a.wall(21, 20.77, 1.29, 0.363, ground(21, 21) + 0.533, ground(21, 21) + 0.156);
  a.chambers = (gone) => {
    if (middle.visible === !gone) return;
    middle.visible = !gone;
    if (gone) a.solids.splice(a.solids.indexOf(chamber), 1);
    else a.solids.push(chamber);
  };
  for (let i = -2; i < 3; i++) spindle(middle, i * 0.219, 0.351, -0.043, 0.031, 0.012, button(), 10);
  join(p);
  join(hole);
  join(middle);
  live(middle);
  join(low);
}
function larkBank(a) {
  greenhouse(a);
  burrows(a);
  const { ground } = a.land;
  wallGarden(a, 39, 33, 6.2);
  for (const [i, [x, z]] of [
    [26, 12],
    [31, 12],
    [35, 15],
  ].entries())
    a.grove.tree(x, z, 0.87, 3, 'crab' + i);
  a.grove.tree(21.4, 19.67, 1.17, 3, 'snag', true);
  for (const [x, z, size] of [
    [17.1, 31.13, 1.54],
    [6, 32, 1.01],
    [20, 14, 0.83],
    [14, 16, 1.142],
    [7, 24, 1.17],
    [32, 32, 1.061],
    [43, 13, 0.93],
    [45, 14, 1.035],
    [50, 13, 1.37],
    [47, 25, 1.093],
    [23, 43, 0.96],
    [41, 37, 0.98],
    [19, 7, 0.91],
    [48, 40, 1.1],
  ])
    a.grove.tree(x, z, size, 2);
  cypress(a, [
    [7, 10, 7.51],
    [8, 12, 6.83],
    [6, 15, 7.037],
    [20, 6, 6.71],
    [27, 38, 6.1],
    [24, 40, 5.9],
    [44, 37, 6.1],
    [45, 35, 7.5],
    [49, 8, 6.83],
    [49, 31, 6.89],
    [22, 32, 5.591],
  ]);
  const g = group(a.group);
  for (let j = 0; j < 9; j++) {
    const x = 5 + j * 1.627,
      z = 40 + 1.519 * sin(j * 0.479);
    stone(g, x, ground(x, z) - 0.361, z, 1.218, 0.861, 0.71, 0xb8b596, j);
  }
  join(g);
}

function turntable(a) {
  const {
    group: scene,
    land: { ground },
  } = a;
  const x = 28,
    z = 36,
    y = ground(x, z);
  const g = group(scene, x, y, z);
  a.clearings.push([x, z, 4.41, 3.21]);
  pot(g, 0, -0.033, 0, 2.664, 0.142, mat('slate'), 2.661, 48);
  pot(g, 0, 0.04, 0, 2.363, 0.092, mat('oak'), 2.344, 48);
  a.round(x, z, 2.641, y + 0.083, y - 0.125, { deck: true });
  for (const u of [2.301, 2.466]) arc(g, 0, 0.079, 0, u, 0.041, bronze(), true, 48);
  for (let k = 0; k < 32; k++) {
    const b = (tau * k) / 32;
    pot(g, sin(b) * 2.168, 0.09, cos(b) * 2.168, 0.029, 0.021, metal(), 0.033, 6);
  }
  for (const [label, u, v, idx] of [
    ['Bay walk', -3.41, -0.973, 0],
    ['The gap', -0.714, -2.807, 1],
    ['Dogleg', 3.327, -1.053, 2],
  ]) {
    const p = group(g, u, 0, v, -u * 0.36);
    box(p, 0.106, 1.132, 0.107, board(), 0, 0.49, 0);
    postSign(p, 0, 0.94, 0.064, 0, label, '', ['cobalt', 'ox', 'pine'][idx]);
    spindle(p, 0, 0.672, 0.113, 0.106, 0.064, bronze());
    a.trunk(x + u, z + v, 0.087, 1.069);
  }
  const ramp = group(g, -4.334, -0.031, 0.418);
  for (const s of [-1, 1]) {
    const r = group(ramp, 0.544 * s, 0, 0);
    beam(r, [0, 0.043, -1.284], [0, 0.525, 0.629], 0.081, 0.127, board());
    box(r, 0.116, 0.55, 0.181, trim(), 0, 0.291, 0.669);
  }
  for (let j = -4; j <= 4; j++) {
    const z = j * 0.206 - 0.312;
    box(ramp, 1.132, 0.057, 0.183, grain(), 0, 0.315 + 0.254 * z, z).rotation.x = -0.247;
    a.wall(x - 4.334, 36.418 + z, 1.154, 0.201, y + 0.322 + 0.254 * z, y - 0.112);
  }
  join(g);
}
function roadLanes(a) {
  const {
    group: root,
    land: { ground },
  } = a;
  const low = group(root);
  const next = roll(33);
  // A dry wall occupies the terrace to either side of the cart notch.
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const x = 28 + s * (1.39 + 1.412 * i),
        z = 24 + 0.237 * sin(i * 0.79);
      const y = ground(x, z);
      box(low, 1.476, 1.163, 0.773, stonework(), x, y + 0.263, z, 1.13);
      box(low, 1.402, 0.132, 0.859, birch(), x, y + 0.881, z, 0.767).rotation.x = 0.059 * next() - 0.029;
      a.wall(x, z, 1.43, 0.781, y + 0.947, y - 0.214);
      for (let j = 0; j < 3; j++) {
        const xx = x + next() * 1.073 - 0.63,
          zz = z + 0.69 + next() * 0.52;
        stone(low, xx, ground(xx, zz) - 0.037, zz, 0.383, 0.139 + 0.223 * next(), 0.37, 0xc4cfa7, j);
      }
    }
  const arch = group(low, 28, ground(28, 24), 24);
  hollow(arch, 0, 1.52, 0, 0.735, 0.271, 0.911, stonework());
  for (const s of [-1, 1]) {
    box(arch, 0.369, 1.641, 0.979, stonework(), 0.842 * s, 0.714, 0);
    box(arch, 0.451, 0.137, 1.089, birch(), 0.842 * s, 1.537, 0);
    a.wall(28 + s * 0.854, 24, 0.341, 0.937, 9.37, 6.89);
    voussoirs(arch, 0, 1.523, 0.414 * s, 0.686, 0.341, 13, 0.179);
  }
  a.wall(28, 24, 1.533, 0.928, 9.751, 8.877);
  postSign(arch, 0, 2.283, 0.539, 0, 'The gap', '', 'ox');
  postSign(arch, 0, 2.283, -0.539, PI, 'The gap', '', 'ox');
  const walkY = ground(11, 22);
  const bridge = group(low, 11, walkY, 22);
  for (let k = 0; k < 27; k++) {
    const z = (k - 13) * 0.179;
    box(bridge, 1.789, 0.128, 0.171, grain(k % 3 === 1 ? 0xb88453 : 0x947450), 0, 0.013, z, 0.633);
  }
  a.wall(11, 22, 1.789, 4.798, walkY + 0.077, walkY - 0.067, { deck: true, style: '#b97e51' });
  for (const s of [-1, 1]) {
    box(bridge, 0.107, 0.133, 5.149, trim(), s * 0.853, 0.813, 0);
    box(bridge, 0.118, 0.119, 5.074, board(), s * 0.853, 0.161, 0);
    a.wall(11 + s * 0.853, 22, 0.115, 5.013, walkY + 0.872, walkY + 0.055);
    for (let j = -2; j < 3; j++) {
      box(bridge, 0.143, 1.114, 0.149, board(), 0.853 * s, 0.406, j * 1.191);
      box(bridge, 0.168, 0.102, 0.179, bronze(), 0.853 * s, 0.934, j * 1.191);
      if (j < 2)
        bend(
          bridge,
          [
            [s * 0.853, 0.693, j * 1.191],
            [s * 0.853, 0.413, (j + 0.5) * 1.191],
            [s * 0.853, 0.693, (j + 1) * 1.191],
          ],
          0.027,
          grain(),
          11,
        );
    }
  }
  postSign(bridge, 1.012, 1.173, 2.323, 0, 'Bay walk', '', 'cobalt');
  const dip = group(low, 45, ground(45, 21), 21);
  for (const s of [-1, 1]) {
    const x = 1.378 * s,
      z = s * 1.36;
    box(dip, 2.971, 0.588, 0.41, mat('brick', 0xe49a79), x, 0.132, z, 0.866);
    box(dip, 3.133, 0.117, 0.516, birch(), x, 0.456, z, 0.896);
    for (const k of [-1, 1]) {
      box(dip, 0.343, 1.069, 0.426, stonework(), x + 1.351 * k, 0.466, z, 0.906);
      box(dip, 0.411, 0.104, 0.501, birch(), x + 1.351 * k, 1.029, z);
      a.wall(45 + x + k * 1.351, 21 + z, 0.352, 0.434, ground(45, 21) + 1.08, ground(45, 21) - 0.14);
    }
    a.wall(45 + x, 21 + z, 3.067, 0.467, ground(45, 21) + 0.507, ground(45, 21) - 0.137);
  }
  postSign(dip, 1.361, 0.764, 1.533, 0, 'Dogleg');
  const seatY = ground(43, 8);
  const p = group(low, 43, seatY, 8);
  for (let i = -2; i <= 2; i++) {
    box(p, 2.337, 0.087, 0.164, strut(), 0, 0.426, 0.171 * i);
    if (i >= 0) box(p, 2.337, 0.138, 0.081, paintWood(), 0, 0.643 + i * 0.164, -0.386);
  }
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) box(p, 0.14, 0.449, 0.122, board(), 0.882 * s, 0.163, 0.291 * j);
    box(p, 0.114, 1.101, 0.135, board(), s * 0.882, 0.462, -0.461);
    a.wall(43 + 0.882 * s, 8, 0.141, 0.804, seatY + 0.461, seatY - 0.101);
  }
  a.wall(43, 8, 2.31, 0.843, seatY + 0.475, seatY + 0.386);
  a.wall(43, 7.56, 2.31, 0.138, seatY + 1.046, seatY + 0.419);
  // The old spring platform is set in stone and left open at both sides.
  const y = ground(28, 12);
  const well = group(low, 28, y, 8.18);
  const m = mat('stone', 0xffe3af);
  pot(well, 0, 0.174, 0, 0.763, 0.534, m, 0.82, 14);
  for (const s of [-1, 1]) {
    box(well, 0.083, 1.957, 0.118, board(), s * 0.628, 0.864, 0);
    a.wall(28 + s * 0.628, 8.18, 0.093, 0.116, y + 1.841, y - 0.231);
  }
  arc(well, 0, 0.481, 0, 0.692, 0.11, birch(), true, 14);
  pot(well, 0, 0.511, 0, 0.6, 0.021, flat(0x3b6067, { roughness: 0.087 }), 0.6, 22);
  a.round(28, 8.18, 0.789, y + 0.549, y - 0.242);
  link(well, [-0.78, 1.424, 0], [0.83, 1.424, 0], 0.063, trim());
  wheel(well, 0.831, 1.424, 0, 0.247, 6).rotation.y = PI / 2;
  bend(
    well,
    [
      [0.2, 1.427, 0],
      [0.17, 1.33, 0.04],
      [0.149, 0.552, 0.039],
    ],
    0.023,
    grain(),
  );
  tiles(well, 1.922, 1.651, 1.688, 0.683);
  a.wall(28, 8.18, 1.925, 1.665, y + 2.367, y + 1.643);
  join(low);
}
function saddle(a) {
  turntable(a);
  roadLanes(a);
  const row = [
    [23, 10],
    [32, 10],
    [23, 14],
    [33, 14],
    [26.616, 22.913],
    [29.553, 24.939],
  ];
  for (const [i, [x, z]] of row.entries()) a.grove.tree(x, z, i >= 4 ? 1.342 : 0.983, 1, 'high' + i);
  for (const [x, z, r] of [
    [15, 8, 1.37],
    [7, 14, 1.06],
    [14, 17, 0.98],
    [6, 36, 1.379],
    [16, 38, 1.484],
    [34, 39, 1.21],
    [35, 43, 0.981],
    [49, 24, 1.31],
    [48, 12, 1.08],
    [43, 42, 1.1],
    [47, 37, 0.98],
    [36, 6, 1.091],
    [23, 29, 0.912],
    [37, 28, 0.983],
  ])
    a.grove.tree(x, z, r, 1);
  cypress(a, [
    [6, 18, 6.1],
    [7, 22, 7.6],
    [5, 25, 6.9],
    [9, 39, 7.083],
    [11, 40, 6.246],
    [38, 11, 7.14],
    [39, 10, 6.27],
    [51, 17, 6.5],
    [50, 18, 6.13],
    [47, 28, 7.63],
    [20, 30, 5.38],
  ]);
  a.clearings.push([28, 35, 4.461, 4.344], [28, 12, 6.314, 4.438]);
}
