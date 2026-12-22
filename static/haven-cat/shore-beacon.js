import {
  T,
  at,
  box,
  flat,
  mat,
  cyl,
  rod,
  mesh,
  ring,
  disc,
  brass,
  iron,
  red,
  white,
  blue,
  plaque,
  glass,
  egg,
  beam,
  haze,
  clamp,
} from './shore-art.js';
import { flag } from './shore-joinery.js';
import { rock, rushes } from './shore-hills.js';
import { EAST } from './shore-coast.js';
import { coverWithMesh } from './shapes.js';
const { sin, cos, PI, hypot } = Math;
const x = 9,
  z = 10,
  plinth = 2.161,
  balcony = 8.037;
function stair(a) {
  // One and a quarter turns of the service gallery. The timber planks and
  // the ramp under the paws share a plan, including the curved edges.
  const g = a.fixed;
  const path = [];
  const n = 66;
  for (let i = 0; i <= n; i++) {
    const t = (PI * 2.5 * i) / n,
      y = plinth + ((balcony - plinth) * i) / n;
    const edge = (r) => [x + r * sin(t), y, z + r * cos(t)];
    const outer = edge(3.15),
      inner = edge(1.895);
    path.push([inner, outer]);
    if (i % 3 === 0) {
      const [u, h, v] = outer;
      cyl(g, 0.023, 0.029, 0.706, iron(), u, h - 0.043, v, 7);
      if (i > 0) {
        const prev = path[i - 3][1];
        rod(g, [u, h + 0.606, v], [prev[0], prev[1] + 0.606, prev[2]], 0.018, iron());
      }
      a.pillar(u, v, 0.029, h + 0.672, h - 0.065);
      if (i % 6 === 0 && i < n) {
        const q = edge(2.012);
        cyl(g, 0.021, 0.026, 0.297, iron(), ...q, 7);
        rod(
          g,
          [q[0], q[1] + 0.284, q[2]],
          [(1.058 * (q[0] - x)) / 2.012 + x, q[1] + 0.284, (1.058 * (q[2] - z)) / 2.012 + z],
          0.017,
          iron(),
        );
        rod(
          g,
          [u, h - 0.106, v],
          edge(1.122).map((r, k) => (k === 1 ? h - 0.93 : r)),
          0.037,
          iron(),
        );
        rod(
          g,
          [u, h - 0.08, v],
          edge(1.081).map((r, k) => (k === 1 ? h - 0.08 : r)),
          0.047,
          iron(),
          true,
        );
      }
    }
    if (!i) continue;
    const [left, right] = path[i - 1],
      points = [left, right, inner, outer];
    const geom = new T.BufferGeometry();
    const verts = points.flat();
    geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    geom.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0.673, 0, 0, 0.221, 0.673, 0.221], 2));
    geom.setIndex([0, 1, 2, 2, 1, 3]);
    geom.computeVertexNormals();
    mesh(g, geom, mat('deck', 0xa58467, { side: T.DoubleSide }));
    beam(g, outer, right, 0.094, 0.084, mat('oak', 0x916947));
    if (i < n) beam(g, inner, left, 0.122, 0.171, mat('oak', 0x957552));
    if (i === n) rod(g, inner, outer, 0.016, brass());
    const xx = points.map((p) => p[0]),
      zz = points.map((p) => p[2]);
    const lo = Math.min(...xx),
      hi = Math.max(...xx),
      minZ = Math.min(...zz),
      maxZ = Math.max(...zz);
    const c = a.block(
      (lo + hi) / 2,
      (minZ + maxZ) / 2,
      hi - lo + 0.006,
      maxZ - minZ + 0.006,
      y + 0.008,
      left[1] - 0.087,
      'spiral',
    );
    c.underside = 0.055;
    coverWithMesh(
      c,
      points.flatMap(([u, h, v]) => [EAST + u, h, v]),
      [0, 1, 2, 2, 1, 3],
    );
  }
  // A fixed skirt below the outer rail and a raised kerb on the well
  // protect the whole turn. The top stair widens into a landing.
  const rim = a.pillar(x, z, 3.229, balcony - 0.044, plinth + 0.44, '');
  rim.inner = 3.13;
  a.pillar(x, z, 1.882, balcony - 0.244, plinth + 0.44, '');
  box(g, 1.472, 0.132, 1.366, mat('deck', 0xab8867), 11.441, balcony - 0.133, 9.324);
  a.block(11.441, 9.326, 1.468, 1.381, balcony, balcony - 0.134, 'landing');
  const corner = [
    [10.684, 8.66],
    [11.498, 8.66],
    [12.136, 8.66],
    [12.136, 9.33],
    [12.136, 10],
  ];
  for (const [i, [u, v]] of corner.entries()) {
    cyl(g, 0.022, 0.024, 0.722, iron(), u, balcony, v, 7);
    egg(g, u, balcony + 0.733, v, 0.034, 0.034, 0.034, brass(), 7);
    if (!i) continue;
    const [pu, pv] = corner[i - 1];
    for (const h of [0.313, 0.695]) rod(g, [pu, balcony + h, pv], [u, balcony + h, v], 0.022, iron());
    a.block(
      (u + pu) / 2,
      (v + pv) / 2,
      Math.abs(u - pu) + 0.051,
      Math.abs(v - pv) + 0.051,
      balcony + 0.726,
      balcony,
    );
  }
}
function light(a) {
  const g = a.fixed;
  const base = at(x, plinth, z, 0, g);
  const h = balcony - plinth;
  for (let i = 0; i < 5; i++) {
    const height = h / 5;
    const r = 1.655 - 0.117 * i;
    cyl(base, r - 0.117, r, height, i === 2 ? red() : white(), 0, height * i, 0, 28);
  }
  cyl(base, 1.773, 1.821, 0.18, mat('stone'), 0, 0, 0, 24);
  cyl(base, 1.139, 1.141, 0.196, iron(), 0, h - 0.291, 0, 28);
  a.pillar(x, z, 1.601, balcony, plinth, 'post');
  const door = at(0, 0, 1.641, 0, base);
  box(door, 0.731, 1.86, 0.118, blue(), 0, 0, 0);
  plaque(door, 0, 1.25, 0.071, 0.586, 0.197, 'No. 6');
  disc(door, 0.269, 0.733, 0.089, 0.048, 0.087, brass());
  for (let i = 0; i < 5; i++) {
    const face = at(0, 0.743 + (i * h) / 5, 0, i * 0.986 + 1.32, base);
    const r = 1.62 - i * 0.118;
    disc(face, 0, 0, r, 0.179, 0.073, iron());
    disc(face, 0, 0, r + 0.043, 0.136, 0.011, flat(0x5a93a3));
    ring(face, 0, 0, r + 0.073, 0.157, 0.018, brass());
  }
  cyl(g, 2.181, 1.958, 0.139, mat('concrete'), x, balcony - 0.139, z, 32);
  a.pillar(x, z, 2.164, balcony, balcony - 0.144, 'wall');
  for (let i = 0; i < 32; i++) {
    const t = (i * PI) / 16;
    if (i > 6 && i < 12) continue;
    a.pillar(x + 2.088 * sin(t), z + 2.088 * cos(t), 0.034, balcony + 0.771, balcony, '');
    cyl(g, 0.023, 0.023, 0.766, iron(), x + 2.088 * sin(t), balcony, z + 2.088 * cos(t), 6);
    if (i !== 6) {
      for (const h of [0.343, 0.725]) {
        rod(
          g,
          [x + 2.088 * sin(t), balcony + h, z + 2.088 * cos(t)],
          [x + 2.088 * sin(t + PI / 16), balcony + h, z + 2.088 * cos(t + PI / 16)],
          0.021,
          iron(),
        );
      }
    }
  }
  const cabin = at(x, balcony, z, 0, g);
  cyl(cabin, 1.012, 1.111, 0.338, red(), 0, 0, 0, 16);
  cyl(cabin, 0.912, 0.927, 1.382, glass(), 0, 0.339, 0, 16);
  for (let i = 0; i < 12; i++) {
    const t = (i * PI) / 6;
    cyl(cabin, 0.044, 0.046, 1.446, iron(), 0.954 * sin(t), 0.309, 0.954 * cos(t), 8);
  }
  cyl(cabin, 1.061, 1.074, 0.101, iron(), 0, 1.667, 0, 16);
  cyl(cabin, 0.065, 1.246, 0.639, red(), 0, 1.773, 0, 16);
  egg(cabin, 0, 2.487, 0, 0.135, 0.207, 0.13, brass());
  rod(cabin, [0, 2.385, 0], [0, 3.941, 0], 0.024, brass());
  flag(a, x, balcony + 3.891, z, 1.167, '#bc3b25');
  const core = flat(0xffcd8b, { emissive: 0xffab37, emissiveIntensity: 0.12 });
  cyl(cabin, 0.354, 0.354, 0.838, core, 0, 0.667, 0, 24);
  for (let i = 0; i < 7; i++) ring(cabin, 0, 0.658 + i * 0.133, 0, 0.366, 0.026, brass(), true);
  const glow = haze(a.live, x, balcony + 1, z, 3.523, 0xffdf91, 0.24);
  const bulb = a.lamp(x, balcony + 1, z, 0xffc983, 0, 4.972);
  a.on((dt, t) => {
    const night = a.hour > 3 ? 0 : clamp((a.hour - 1) * 1.1);
    const amp = 0.577 + 0.393 * sin(t * 1.22);
    glow.material.opacity = amp * night;
    glow.visible = night > 0.031;
    core.emissiveIntensity = 0.12 + night * 2.341;
    bulb.intensity = 1.424 * night;
  });
  a.pillar(x, z, 1.027, balcony + 2.424, balcony, 'post');
}
export function daymark(a) {
  const g = a.fixed;
  cyl(g, 3.119, 3.541, plinth, mat('stone', 0xd8bb95), x, 0, z, 28);
  cyl(g, 3.243, 3.163, 0.167, mat('concrete'), x, plinth - 0.171, z, 28);
  a.pillar(x, z, 3.204, plinth, 0, 'quay');
  // Exposed portions of the causeway. Low water opens a walk to the light.
  for (let i = 0; i < 18; i++) {
    const v = 13.417 + i * 0.61,
      u = x + 0.461 * sin(i * 0.39);
    const y = Math.max(1.062, plinth - 0.126 * (i + 1), 1.579 - 0.099 * (17 - i));
    box(g, 1.482, y, 0.608, mat('stone', i % 2 ? 0xb7b4a4 : 0xc0bbaa), u, 0, v, 0.781);
    box(g, 1.455, 0.028, 0.594, mat('concrete', i % 2 ? 0xdebf96 : 0xcaa878), u, y - 0.027, v, 0.483);
    if (i % 4 === 2)
      for (const side of [-1, 1]) {
        const w = u + side * 0.741;
        cyl(g, 0.069, 0.117, y + 0.39, mat('bark', 0x90674c), w, 0, v, 9);
        ring(g, w, y + 0.352, v, 0.076, 0.013, brass(), true);
        a.pillar(w, v, 0.067, y + 0.39);
      }
    a.block(u, v, 1.475, 0.625, y, 0, 'stair');
    for (const s of [-1, 1]) {
      if (i % 2 === 1)
        rock(a, u + s * 1.06, v, 0.773, 0.89, y - 0.179, { tone: i % 3 === 1 ? 0x807d77 : 0x9c8c72 });
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const t = (i + 1) * 0.322;
      const r = 3.383 + 0.277 * cos(i);
      const v = z + r * cos(t),
        u = x + s * r * sin(t);
      const y = 1.223 + 0.341 * cos(i * 2.56);
      rock(a, u, v, 1.32, 0.922, y, { tone: i % 3 ? 0x817c72 : 0x908c7a });
      if (i % 3 === 0) rushes(a, u, v, 0.373, 7, y - 0.033);
    }
  }
  for (let i = 0; i < 5; i++) {
    const y = plinth - 0.217 * i;
    const v = 13.232 + 0.422 * i;
    const u = 7.333;
    box(g, 0.791, y, 0.416, mat('stone'), u, 0, v);
    a.block(u, v, 0.781, 0.429, y, 0, 'stair');
  }
  light(a);
  stair(a);
}

// The Daymark has three levels above the same point on the chart. A route
// out starts along the gallery or the turn of the stair under the animal,
// then hands back to the ordinary beach survey at the causeway.
export function descent(origin) {
  const u = origin.x - EAST - x,
    v = origin.z - z,
    h = origin.y,
    r = hypot(u, v);
  if (h < plinth + 0.07 || h > balcony + 0.083 || r > 3.347) return [];
  const arc = [];
  function add(t, r, y) {
    arc.push([EAST + x + r * sin(t), z + r * cos(t), y]);
  }
  if (h > balcony - 0.039 && r < 2.217) {
    const goal = 1.908,
      start = Math.atan2(u, v);
    const turn = Math.atan2(sin(goal - start), cos(goal - start));
    const n = Math.ceil(Math.abs(turn) / 0.238);
    for (let i = 0; i <= n; i++) add(start + (turn * i) / (n || 1), 1.251, balcony);
    add(goal, 1.841, balcony);
  }
  if (h > balcony - 0.039) {
    arc.push([EAST + 11.454, 9.521, balcony], [EAST + 11.569, 9.992, balcony]);
  }
  for (let j = Math.min(21, Math.floor(((h - plinth) * 22) / (balcony - plinth) - 0.106)); j >= 0; j--)
    add((PI * 2.5 * j) / 22, 2.565, plinth + ((balcony - plinth) * j) / 22);
  arc.push([EAST + 9.116, 13.679, 2.035]);
  return arc;
}
