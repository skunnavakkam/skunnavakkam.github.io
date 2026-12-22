// A real room between the slates and the ceiling over Aumann. The roof
// aperture, its lid, and both stair strings use these same measurements.
import { THREE as T, flat, box, cyl, solid, mat } from './engine.js';
import { at, rod } from './details.js';
import { passage } from './linen.js';
import { shop } from './roof-work.js';
import { coverWithMesh } from './shapes.js';
const { PI, abs, hypot } = Math;
export const hatch = { x1: 8.561, x2: 10.191, z1: 8.727, z2: 12.031 };
const slope = 2.63 / 9.7;
export const atticHeight = (x, z) => Math.min(8.83 - abs(z - 6.75) * slope, 6.2 + ((x + 0.45) * 2.63) / 3.2);
export const atticFloor = 6.236;
const west = 1.281,
  east = 11.012,
  north = 1.097,
  south = 12.511;
export function inGarret(x, y, z) {
  return x > west && x < east && z > north && z < south && y > 6.178 && y < atticHeight(x, z) - 0.108;
}
export const upstairs = (state) =>
  state?.episode >= 34 || (state?.episode === 33 && state.decisions?.trapOpen === true);

// Cut a rectangle into a trapezoidal roof face, retaining its old texture
// coordinates. Paw positions and the eye ray use these exact triangles.
export function opening(pos, uv, P, a1, a2, r1, r2, bc, b2, h, tile) {
  const { x1, x2, z1, z2 } = hatch;
  const frac = (z) => (b2 - z) / (b2 - bc);
  const append = (a, b, c, d, v, w) => {
    for (const [x, z] of [
      [b, v],
      [a, v],
      [c, w],
      [b, v],
      [c, w],
      [d, w],
    ]) {
      pos.push(...P(x, z, frac(z) * h));
      uv.push(x / tile, (frac(z) * hypot(bc - b2, h)) / tile);
    }
  };
  const min = (z) => a1 + (r1 - a1) * frac(z),
    max = (z) => a2 + (r2 - a2) * frac(z);
  append(a1, a2, min(z2), max(z2), b2, z2);
  append(min(z2), x1, min(z1), x1, z2, z1);
  append(x2, max(z2), x2, max(z1), z2, z1);
  append(min(z1), max(z1), r1, r2, z1, bc);
}
export function roofDoor(parent) {
  const { x1, x2, z1, z2 } = hatch,
    w = x2 - x1,
    d = (z2 - z1) * hypot(1, slope),
    z = (z1 + z2) / 2;
  const base = at(x2, atticHeight(x2, z), z, 0, parent);
  base.rotation.x = Math.atan(slope);
  const metal = flat(0x314449, { roughness: 0.44, metalness: 0.29 }),
    copper = flat(0x9b552d, { metalness: 0.41, roughness: 0.6 });
  const ring = flat(0xdb9b57, { roughness: 0.47, metalness: 0.54 }),
    boards = mat('cedar', 0x7e755d);
  for (const x of [-w, 0]) box(base, 0.062, 0.046, d + 0.126, copper, x, -0.013, 0);
  for (const s of [-1, 1]) box(base, w + 0.11, 0.046, 0.064, metal, -w / 2, -0.013, d * 0.5 * s);
  for (let i = 0; i < 4; i++)
    rod(base, [0, 0, d * (-0.392 + 0.26 * i)], [0, 0, d * (-0.281 + 0.26 * i)], 0.046, ring);
  const door = at(0, 0, 0, 0, base);
  box(door, w, 0.018, d, metal, -w / 2, -0.061, 0);
  for (let i = 0; i < 8; i++) {
    const x = (-w * (i + 0.5)) / 8;
    box(door, w / 8 - 0.007, 0.056, d - 0.009, boards, x, -0.047, 0, 1.01);
    for (const s of [1, -1]) {
      cyl(door, 0.014, 0.014, 0.007, ring, x, 0.019, s * (d * 0.5 - 0.083), 8);
      cyl(door, 0.013, 0.015, 0.008, copper, x, 0.03, s * 0.79, 8);
    }
  }
  for (const dz of [-0.79, 0.79]) {
    box(door, w - 0.078, 0.021, 0.133, metal, -w / 2, 0.009, dz);
    box(door, 0.214, 0.025, 0.182, copper, -0.173, 0.029, dz);
  }
  cyl(door, 0.085, 0.082, 0.025, copper, -w + 0.181, 0.019, -1.343, 18);
  box(door, 0.022, 0.008, 0.07, metal, -w + 0.181, 0.045, -1.343);
  const corners = [];
  for (const [x, z] of [
    [x1, z1],
    [x2, z1],
    [x2, z2],
    [x1, z2],
  ])
    corners.push(x, atticHeight(x, z) + 0.01, z);
  const c = coverWithMesh(
    solid(x1 - 0.001, z1 - 0.001, x2 + 0.001, z2 + 0.001, atticHeight(x2, z1) + 0.06, atticHeight(x2, z2) - 0.084),
    corners,
    [0, 1, 2, 0, 2, 3],
  );
  const panel = c.cloth,
    missing = [];
  let open = false;
  return {
    door,
    state(on, snap = false) {
      open = on;
      c.cloth = on ? missing : panel;
      if (snap) door.rotation.z = on ? -PI / 2 : 0;
    },
    tick(dt) {
      const target = open ? -PI / 2 : 0;
      if (door.rotation.z !== target) door.rotation.z = T.MathUtils.damp(door.rotation.z, target, 6.12, dt);
    },
  };
}
export function garret(g) {
  const { plank, rail, stair } = shop(g);
  const y = atticFloor;
  const { x1, x2, z1, z2 } = hatch;
  const cover = mat('cedar', 0xd7a86f);
  box(
    g,
    east - west,
    0.052,
    south - north,
    mat('parquet', 0xe4c2a4),
    0.5 * (east + west),
    y - 0.052,
    0.5 * (south + north),
    1.42,
  );
  solid(west, north, east, south, y, 6.18);
  // Low eave walls hide roof spaces that have too little head height.
  for (const z of [north, south]) {
    const h = atticHeight(4, z) - y;
    const { x, r } = passage;
    for (const [a, b] of z === north
      ? [
          [west, x - r],
          [x + r, east],
        ]
      : [[west, east]]) {
      box(g, b - a, h, 0.083, cover, (a + b) / 2, y, z, 1.74);
      box(g, b - a, 0.142, 0.129, plank[0], (a + b) / 2, y, z, 1.12);
      solid(a, z - 0.071, b, z + 0.071, y + h, y);
    }
  }
  for (const x of [west, east]) {
    const n = 36;
    for (let i = 0; i < n; i++) {
      const step = (south - north) / n,
        z = north + (i + 0.5) * step;
      const h = atticHeight(x, z) - y + 0.023;
      box(g, 0.089, h, step + 0.004, cover, x, y, z, 0.916);
    }
    solid(x - 0.058, north, x + 0.058, south, atticHeight(x, 6.75), y);
  }
  // The stair only touches the top step on a narrow line, exactly as
  // does the opening in the roof. A low rail leaves both landings free.
  const top = 8.899;
  stair([(x1 + x2) * 0.5, y, 11.764], [(x1 + x2) * 0.5, top, 8.608], x2 - x1 - 0.064, 22);
  solid(x2 - 0.034, z1 - 0.015, x2 + 0.032, z2 + 0.462, 9.86, 7.398);
  rail([x1 + 0.058, top, 8.627], [x1 + 0.058, y + 0.674, 10.953], { rise: 0.389 });
  box(g, 0.064, 7.46 - y, z2 - z1, cover, x2 - 0.002, y, (z1 + z2) * 0.5);
  solid(x2 - 0.035, z1, x2 + 0.035, z2, top, y);
}
