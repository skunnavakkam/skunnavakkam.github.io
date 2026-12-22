// The rooms off the service corridor are the places a small animal can
// reach from the basket. Hard surfaces and low passages are in room space.
import { THREE as T, box, cyl, solid, mat, flat, canvasTex } from './engine.js';
import { mesh, at, arc, cushion, rod, turned, sign } from './details.js';
import { loop, sphere } from './events/stage.js';
import { localBoxes } from './scenery-contact.js';
import { floor, ceiling } from './inn-plan.js';
import { carriageLine } from './inn-rail.js';
import { seaLight, tower } from './inn-beacon.js';
import { coast } from './inn-prints.js';
const { sin, cos, PI } = Math;
const half = PI / 2;
const loc = (g, x, z, yaw = 0, y = 0) => at(x, floor + y, z, yaw, g);
const hard = (x, y, z, w, h, d) =>
  solid(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5, y + h + floor, y + floor);
function pile(a, p, x, y, z, n, turn = 0.13) {
  for (let j = 0; j < n; j++) {
    const b = at(x + 0.009 * cos(j * 13), y + 0.045 * j, z, turn + 0.15 * sin(j * 5), a);
    const m = [p.red, p.moss, p.cream, p.blue, p.tide][j % 5];
    const w = 0.227 + cos(j * 2.452) * 0.023;
    box(b, w, 0.04, 0.165, m, 0, 0, 0);
    box(b, w - 0.011, 0.027, 0.168, p.linen, 0, 0.007, 0);
    box(b, 0.009, 0.041, 0.176, m, w * 0.5 - 0.006, 0, 0);
    for (let x of [-0.048, 0.051]) box(b, 0.015, 0.037, 0.009, p.gold, x, 0.003, 0.083);
  }
}
function lamp(g, p, x, y, z) {
  const a = loc(g, x, z, 0, y);
  turned(
    a,
    0,
    0,
    0,
    [
      [0.006, 0],
      [0.121, 0],
      [0.104, 0.034],
      [0.048, 0.059],
      [0.027, 0.092],
      [0.021, 0.213],
      [0.03, 0.244],
      [0.03, 0.281],
      [0, 0.283],
    ],
    p.gold,
    24,
  );
  cyl(a, 0.102, 0.174, 0.221, mat('sail', 0xf7deb4), 0, 0.229, 0, 20);
  for (const [h, r] of [
    [0.226, 0.175],
    [0.449, 0.105],
  ])
    loop(a, r, 0.006, p.red, 0, h, 0);
  rod(a, [0.078, 0.193, 0], [0.078, 0.338, 0], 0.003, p.walnut);
  sphere(a, 0.009, p.gold, 0.078, 0.193, 0);
  hard(x, y, z, 0.224, 0.436, 0.244);
}
function drawer(g, p, x, z, w, h, d, yaw = 0, color = p.red, n = 3) {
  const a = loc(g, x, z, yaw);
  const hit = localBoxes(x, floor, z, yaw);
  box(a, w - 0.031, h - 0.099, d - 0.033, p.walnut, 0, 0.062, 0);
  box(a, w, 0.043, d, p.oak, 0, h - 0.043, 0);
  const dy = (h - 0.157) / n;
  for (let j = 0; j < n; j++) {
    const y = 0.091 + j * dy;
    box(a, w - 0.097, dy - 0.014, 0.029, color, 0, y, d * 0.5 - 0.011);
    box(a, w - 0.156, dy - 0.055, 0.01, p.walnut, 0, y + 0.02, d * 0.5 + 0.003);
    box(a, w - 0.159, dy - 0.061, 0.009, color, 0, y + 0.023, d * 0.5 + 0.009);
    for (let k of [-1, 1]) {
      const x = k * w * 0.263;
      const b = at(x, y + dy * 0.5, d * 0.5 + 0.027, 0, a);
      cyl(b, 0.029, 0.029, 0.012, p.gold, 0, 0, 0).rotation.x = half;
      sphere(b, 0.016, p.gold, 0, 0, 0.019);
    }
  }
  for (let i of [-1, 1])
    for (let j of [-1, 1]) cyl(a, 0.041, 0.034, 0.072, p.walnut, i * (w * 0.5 - 0.074), 0, j * (d * 0.5 - 0.07));
  hit(0, 0, w, d, h);
  return at(0, h, 0, 0, a);
}
function suitcase(g, p, x, z, angle, w = 0.77, y = 0, color = p.rose) {
  const a = loc(g, x, z, angle, y),
    d = w * 0.646,
    h = w * 0.331;
  for (let s of [0, 1]) cushion(a, 0, h * (s ? 0.837 : 0.322), 0, w, h * (s ? 0.315 : 0.638), d, color, 0.053);
  for (let j of [-1, 1]) {
    const xx = w * 0.297 * j;
    for (let s of [-1, 1]) box(a, 0.041, h - 0.016, 0.013, p.walnut, xx, 0.008, s * (d / 2));
    box(a, 0.041, 0.012, d - 0.012, p.walnut, xx, h - 0.007, 0);
    box(a, 0.054, 0.048, 0.025, p.gold, xx, h * 0.574, d / 2 + 0.004);
    box(a, 0.011, 0.028, 0.008, p.iron, xx, h * 0.608, d / 2 + 0.017);
  }
  arc(
    a,
    [
      [-0.096, h * 0.394, d * 0.51],
      [-0.081, h * 0.399, d * 0.64],
      [0, h * 0.404, d * 0.64],
      [0.081, h * 0.399, d * 0.64],
      [0.096, h * 0.394, d * 0.51],
    ],
    0.011,
    p.walnut,
  );
  localBoxes(x, y + floor, z, angle)(0, 0, w, d, h);
  return a;
}
function bed(g, p, x, z, q, color, { put, shade }, w = 1) {
  const angle = q * half;
  put(g, 'bed', x, z, 1.129 * w, q, 0.002, { collide: false });
  const hit = localBoxes(x, floor, z, angle, w);
  const a = loc(g, x, z, angle);
  a.scale.setScalar(w);
  hit(0, 0, 1.778, 2.086, 0.591, 0.161);
  hit(0, -0.992, 1.784, 0.181, 1.123);
  for (const s of [-1, 1]) for (const d of [-1, 1]) hit(s * 0.816, d * 0.971, 0.097, 0.113, 0.338);
  // The runner drapes off both sides. The under-bed passage is high
  // enough for a rat to get to the wall without clipping the mattress.
  const layer = cushion(a, 0, 0.598, 0.604, 1.806, 0.062, 0.658, color, 0.024);
  for (const s of [-1, 1]) {
    cushion(a, s * 0.892, 0.412, 0.607, 0.037, 0.391, 0.647, color, 0.018);
    hit(s * 0.892, 0.607, 0.037, 0.647, 0.623, 0.221);
    for (const dz of [-0.264, 0.261]) box(a, 0.017, 0.374, 0.017, p.braid, s * 0.908, 0.224, 0.607 + dz);
  }
  for (const dz of [-0.264, 0.261]) box(a, 1.812, 0.005, 0.021, p.braid, 0, 0.63, 0.607 + dz);
  hit(0, 0.6, 1.806, 0.66, 0.63, 0.568);
  shade(a, p, 2.334, 2.48);
  return a;
}
function landing(g, p, kit) {
  const { put, rug, bench, shade } = kit;
  rug(g, p, 10.193, 5.257, 1.003, 16.314, half, p.rust);
  rug(g, p, 9.802, 9.689, 1.188, 7.73, 0, p.rust);
  for (const [x, z, y, r, w, k] of [
    [1.311, 3.698, 1.593, 0, 1.291, 4],
    [6.894, 3.699, 1.62, 0, 1.371, 3],
    [12.523, 3.698, 1.576, 0, 1.746, 1],
    [17.364, 6.307, 1.618, PI, 1.312, 5],
    [6.44, 6.309, 1.727, PI, 1.546, 0],
    [8.249, 9.976, 1.586, half, 1.62, 2],
    [11.405, 10.083, 1.627, -half, 1.002, 4],
    [11.405, 8.234, 1.627, -half, 1.014, 1],
    [8.248, 7.731, 1.586, half, 1.166, 3],
  ])
    coast(g, p, x, z, y, r, w, k);
  kit.pot(g, p, 0.818, 5.411, 1.314, 'hazel');
  put(g, 'settee', 12.492, 4.168, 0.871, 0);
  kit.pot(g, p, 11.041, 4.198, 0.744);
  put(g, 'vase', 13.852, 4.059, 0.567, 0);
  const bell = drawer(g, p, 6.936, 4.054, 1.913, 0.886, 0.597, 0, p.pine);
  put(g, 'clock', 6.924, 4.084, 0.358, 0, 0.887);
  pile(bell, p, -0.638, 0, 0.04, 3);
  put(g, 'vase', 7.567, 4.061, 0.352, 0, 0.886);
  for (const x of [1.252, 17.648]) {
    const a = bench(g, p, x, 5.964, PI, 1.352, 0.492, 0.411);
    cushion(a, 0, 0.03, 0, 1.322, 0.091, 0.476, p.tide, 0.032);
    hard(x, 0.411, 5.964, 1.322, 0.072, 0.479);
  }
  const luggage = loc(g, 18.854, 4.833, -half);
  const hit = localBoxes(18.854, floor, 4.833, -half);
  for (const y of [0.171, 0.891]) {
    box(luggage, 1.713, 0.057, 0.781, p.oak, 0, y, 0);
    hit(0, 0, 1.713, 0.781, y + 0.057, y);
  }
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      rod(luggage, [0.81 * i, 0.068, 0.332 * j], [0.81 * i, 1.284, 0.332 * j], 0.023, p.gold);
      sphere(luggage, 0.037, p.gold, 0.81 * i, 1.282, 0.332 * j);
      sphere(luggage, 0.076, p.ink, 0.81 * i, 0.077, 0.332 * j);
      hit(0.81 * i, 0.332 * j, 0.06, 0.057, 1.269);
    }
  suitcase(g, p, 18.857, 4.447, -half, 0.746, 0.23, p.tide);
  suitcase(g, p, 18.829, 5.248, -half, 0.683, 0.23, p.red);
  suitcase(g, p, 18.839, 4.816, -1.468, 0.994, 0.951, p.wicker);
  shade(luggage, p, 1.958, 1.035);
  bench(g, p, tower.x, tower.z, PI, 2.237, 1.328, tower.y);
  put(g, 'vase', 8.604, 14.081, 0.451);
  return seaLight(g, p);
}
export function staying(g, p, kit) {
  const post = landing(g, p, kit);
  const siding = nursery(g, p, kit);
  numberTwo(g, p, kit);
  numberFour(g, p, kit);
  numberZero(g, p, kit);
  return (root, W) => {
    const lighthouse = post(root, W),
      train = siding(root, W);
    return (...args) => {
      lighthouse(...args);
      train(...args);
    };
  };
}
// An old play room. The remaining third of the railway is a loop around
// a hill, easily mistaken from the floor for a through line to the sea.
function railway(g, p) {
  const x = 4.174,
    z = 8.823;
  const a = loc(g, x, z, -0.161, 0.009);
  const ties = mat('oak', 0x956446);
  const rail = flat(0xb79c84, { metalness: 0.316, roughness: 0.576 });
  const pnt = (t) => [1.522 * cos(t), 0.813 * sin(t)];
  for (let i = 0; i < 44; i++) {
    const t = (2 * PI * i) / 44;
    const [x, z] = pnt(t);
    const k = Math.atan2(-1.522 * sin(t), 0.813 * cos(t));
    const e = at(x, 0, z, k, a);
    box(e, 0.228, 0.016, 0.077, ties, 0, 0, 0);
  }
  for (let s of [-1, 1]) {
    const line = new T.CatmullRomCurve3(
      Array.from({ length: 48 }, (_, i) => {
        const t = (i * PI) / 24;
        const [x, z] = pnt(t);
        const k = Math.atan2(-1.522 * sin(t), 0.813 * cos(t));
        return new T.Vector3(x + s * 0.072 * cos(k), 0.022, z - s * 0.072 * sin(k));
      }),
      true,
    );
    mesh(a, new T.TubeGeometry(line, 99, 0.009, 6, true), rail);
  }
  const hit = localBoxes(x, floor + 0.009, z, -0.161);
  const siding = carriageLine(p, hit);
  const hill = mesh(a, new T.SphereGeometry(0.371, 24, 18, 0, 2 * PI, 0, half), p.moss, -0.579, 0, 0.143);
  hill.scale.set(1.26, 0.62, 0.94);
  hit(-0.579, 0.143, 0.739, 0.625, 0.216);
  for (let j = 0; j < 4; j++) {
    const u = -0.624 + sin(j * 2.194) * 0.201,
      v = 0.149 + cos(j * 3.582) * 0.119;
    cyl(a, 0.019, 0.024, 0.147, p.walnut, u, 0.151, v);
    cyl(a, 0.003, 0.085, 0.245, j === 0 ? p.rose : p.emerald, u, 0.268, v, 8);
    hit(u, v, 0.099, 0.099, 0.456);
  }
  for (const s of [-1, 1]) {
    const b = at(0.453 + 0.443 * s, 0, 0.078 * s, 0.181 * s, a);
    box(b, 0.277, 0.185, 0.335, s === -1 ? p.cream : p.honey, 0, 0.01, 0);
    for (const j of [-1, 1]) {
      const slat = box(b, 0.204, 0.026, 0.374, s === -1 ? p.red : p.blue, j * 0.079, 0.24, 0);
      slat.rotation.z = -0.629 * j;
    }
    for (const side of [-1, 1]) {
      // Matching station fronts, including the chip in the lintel.
      const face = at(0, 0, 0.17 * side, side === 1 ? 0 : PI, b);
      box(face, 0.053, 0.111, 0.011, p.red, 0, 0.009, 0);
      box(face, 0.069, 0.012, 0.017, p.linen, 0, 0.118, 0.001);
      box(face, 0.013, 0.01, 0.004, p.walnut, -0.022, 0.118, 0.01).rotation.z = -0.65;
      sphere(face, 0.0048, p.gold, 0.015, 0.059, 0.006);
      for (const j of [-1, 1]) {
        box(face, 0.06, 0.068, 0.013, p.cream, 0.082 * j, 0.068, 0.003);
        box(face, 0.049, 0.056, 0.014, p.blue, 0.082 * j, 0.074, 0.004);
        box(face, 0.004, 0.056, 0.015, p.linen, 0.082 * j, 0.074, 0.005);
        box(face, 0.05, 0.004, 0.015, p.linen, 0.082 * j, 0.099, 0.005);
      }
    }
    hit(0.453 + 0.443 * s, 0.078 * s, 0.309, 0.346, 0.296);
  }
  return siding;
}
function nursery(g, p, kit) {
  const { put, shade, rug, washBasket } = kit;
  rug(g, p, 4.24, 8.755, 4.665, 2.841, -0.015, p.tide);
  const siding = railway(g, p);
  // A set of low outward-facing bookshelves.
  const cases = loc(g, 6.123, 6.793);
  for (let j = 0; j < 2; j++) {
    const u = (j - 0.5) * 1.563,
      book = at(u, 0, 0, 0, cases);
    box(book, 1.507, 0.993, 0.053, p.moss, 0, 0, -0.162);
    for (let s of [-1, 1]) box(book, 0.059, 1.036, 0.426, p.cream, s * 0.741, 0, 0);
    for (let y of [0.061, 0.516, 0.977]) box(book, 1.595, 0.069, 0.429, p.cream, 0, y, 0);
    for (let i = 0; i < 2; i++)
      for (let b = 0; b < 14; b++) {
        const h = 0.213 + 0.118 * (0.5 + 0.5 * sin(i * 18 + b * 22.489 + j * 3));
        const x = -0.65 + b * 0.098,
          z = -0.021 + 0.028 * sin(j * i * 4.16 + b);
        const c = [p.tide, p.rose, p.blue, p.honey, p.red, p.moss, p.rust, p.bed][(i * 4 + b * 5 + j) % 8];
        const v = at(x, 0.131 + 0.454 * i, z, 0, book);
        box(v, 0.092, h, 0.237, c, 0, 0, 0);
        box(v, 0.081, 0.018, 0.01, p.braid, 0, h - 0.054, 0.121);
        box(v, 0.077, 0.013, 0.01, p.braid, 0, 0.031, 0.121);
      }
  }
  hard(6.123, 0, 6.793, 3.14, 1.046, 0.421);
  coast(g, p, 5.423, 6.511, 1.756, 0, 1.04, 2);
  coast(g, p, 6.817, 6.511, 1.756, 0, 1.04, 1);
  put(g, 'armchair', 1.321, 7.416, 0.981, 1, 0, { yaw: -0.416 });
  put(g, 'reading', 0.744, 8.526, 1.536, 1, 0, { pad: -0.148 });
  washBasket(g, p, 1.251, 9.587, 0.324, 0.475, p.honey);
  kit.pot(g, p, 7.292, 9.758, 0.758);
  // A small desk built into the wall, beside a row of coat pegs.
  const drawerTop = drawer(g, p, 7.711, 8.478, 1.378, 0.573, 0.493, -half, p.blue, 2);
  pile(drawerTop, p, 0.19, 0, 0.029, 3);
  lamp(g, p, 7.67, 0.574, 8.031);
  for (let s of [-1, 1]) {
    const v = loc(g, 3.319 + s * 0.518, 10.351, PI);
    box(v, 0.924, 0.173, 0.06, p.oak, 0, 1.132, 0);
    for (let i of [-0.307, 0, 0.307]) {
      rod(v, [i, 1.209, 0.012], [i, 1.246, 0.148], 0.015, p.gold);
      sphere(v, 0.029, p.oak, i, 1.246, 0.148);
      if (i * s < 0) continue;
      const bag = at(i, 0, 0.127, 0, v);
      arc(
        bag,
        [
          [-0.064, 1.009, 0],
          [0, 1.244, 0],
          [0.067, 1.009, 0],
        ],
        0.012,
        p.braid,
      );
      const color = i === 0 ? p.tide : s < 0 ? p.rust : p.honey;
      cushion(bag, 0, 0.894, 0, 0.247, 0.288, 0.12, color, 0.052);
      cushion(bag, 0, 0.979, 0.046, 0.237, 0.108, 0.04, color, 0.024);
      sphere(bag, 0.018, p.gold, 0, 0.965, 0.067);
    }
  }
  return siding;
}
// Both beds have a nearly identical height. The room in the photograph
// can be recognised from the height and position of the glass behind it.
function numberTwo(g, p, kit) {
  const { put, rug, bench, shade, pot } = kit;
  bed(g, p, 2.571, 11.882, 0, p.rose, kit);
  const a = drawer(g, p, 1.276, 11.305, 0.62, 0.538, 0.602, 0, p.sky, 2);
  pile(a, p, -0.012, 0, 0.031, 3, 0.04);
  drawer(g, p, 3.856, 11.305, 0.62, 0.538, 0.602, 0, p.sky, 2);
  lamp(g, p, 3.853, 0.538, 11.271);
  coast(g, p, 2.578, 10.58, 1.733, 0, 1.301, 0);
  put(g, 'guitar', 4.421, 10.935, 0.993, 0, 0, { yaw: 0.452 });
  rug(g, p, 3.833, 14.018, 4.283, 1.946, -0.039, p.rose);
  const a1 = bench(g, p, 3.176, 15.117, PI, 2.228, 0.699, 0.756);
  put(g, 'dining', 3.526, 14.254, 0.912, 0, 0, { yaw: -0.224 });
  put(g, 'fan', 2.343, 15.113, 0.412, 2, 0.757);
  pile(a1, p, -0.792, 0.002, 0.058, 2);
  put(g, 'mug', 2.916, 15.051, 0.107, 2, 0.757);
  coast(g, p, 3.172, 15.71, 1.693, PI, 1.761, 4);
  put(g, 'armchair', 1.101, 14.811, 0.883, 1, 0, { yaw: 0.879 });
  pot(g, p, 0.841, 13.341, 0.79);
  const colour = mat('sail', 0x924930);
  const l = drawer(g, p, 7.536, 11.342, 1.091, 1.291, 0.577, -half, p.red, 4);
  put(g, 'clock', 7.568, 11.355, 0.32, 3, 1.291);
  suitcase(g, p, 6.837, 11.031, -0.328, 0.899, 0, colour);
  suitcase(g, p, 6.781, 11.034, -0.119, 0.654, 0.294, p.honey);
  drawer(g, p, 5.149, 15.232, 1.46, 0.469, 0.804, PI, p.sky, 2);
  put(g, 'bookcase', 6.436, 15.264, 1.846, 2);
  put(g, 'bookcase', 7.517, 15.264, 1.846, 2);
  pot(g, p, 7.329, 14.403, 1.224, 'caladium');
}
function numberFour(g, p, kit) {
  const { put, bench, rug, pot } = kit;
  bed(g, p, 18.126, 8.227, -1, p.blue, kit, 0.949);
  coast(g, p, 19.377, 8.227, 1.627, -half, 1.141, 3);
  const side = drawer(g, p, 18.684, 9.517, 0.637, 0.553, 0.618, -half, p.tide, 2);
  lamp(g, p, 18.676, 0.553, 9.509);
  rug(g, p, 15.793, 8.406, 2.112, 3.031, 0, p.emerald);
  const a = bench(g, p, 12.109, 8.567, half, 2.684, 0.776, 0.791);
  put(g, 'swivel', 12.921, 8.626, 1.142, 3, 0, { yaw: 0.331 });
  put(g, 'laptop', 12.174, 8.543, 0.45, 1, 0.793, { fit: 'w', yaw: 0.087 });
  pile(a, p, -0.849, 0.001, 0.081, 4);
  put(g, 'mug', 12.261, 7.858, 0.111, 2, 0.793);
  coast(g, p, 11.611, 8.859, 1.756, half, 1.193, 5);
  put(g, 'vase', 12.028, 7.433, 0.284, 0, 0.793);
  put(g, 'settee', 14.742, 9.966, 0.905, 2);
  coast(g, p, 14.512, 10.434, 1.665, PI, 1.358, 2);
  pot(g, p, 13.324, 9.886, 0.687);
  // Canvas specimen bags the surveyor has put down, in ticket order.
  const bol = bench(g, p, 16.173, 6.891, 0, 1.81, 0.578, 0.337);
  suitcase(g, p, 15.689, 6.915, 0.042, 0.739, 0.337, p.sky);
  suitcase(g, p, 16.519, 6.888, -0.025, 0.739, 0.337, p.wicker);
  for (const x of [15.718, 16.574]) {
    const e = at(x, floor + 0.458, 7.158, 0.074, g);
    box(e, 0.117, 0.086, 0.01, p.bed, 0, 0, 0).rotation.z = 0.142;
    box(e, 0.065, 0.031, 0.012, x < 16 ? p.rose : p.blue, 0.008, 0.014, 0.008);
    arc(
      e,
      [
        [-0.01, 0.077, 0],
        [0.024, 0.143, 0.042],
        [0.113, 0.049, 0.084],
      ],
      0.006,
      p.walnut,
    );
  }
}
function numberZero(g, p, kit) {
  const { put, shade, rug, bench, pot } = kit;
  const a = bed(g, p, 18.147, 13.563, -1, p.emerald, kit);
  coast(g, p, 19.381, 13.63, 1.684, -half, 1.473, 1);
  const d = drawer(g, p, 18.777, 12.173, 0.701, 0.551, 0.739, -half, p.red, 2);
  lamp(g, p, 18.884, 0.551, 12.202);
  put(g, 'clock', 18.79, 14.821, 0.222, 3, 0.551);
  drawer(g, p, 18.777, 14.816, 0.628, 0.551, 0.699, -half, p.red, 2);
  put(g, 'vase', 18.91, 11.038, 0.627, 1);
  // An extra little bed in the shadow of the big one.
  const cot = loc(g, 16.849, 11.992, -0.18);
  cushion(cot, 0, 0.053, 0, 0.546, 0.094, 0.384, p.tide, 0.035);
  for (const s of [-1, 1]) {
    cushion(cot, 0.255 * s, 0.109, 0, 0.055, 0.162, 0.387, p.bed, 0.027);
    cushion(cot, 0, 0.094, 0.172 * s, 0.499, 0.148, 0.061, p.bed, 0.026);
  }
  const pillow = cushion(cot, 0.113, 0.128, -0.047, 0.162, 0.087, 0.186, p.honey, 0.036);
  pillow.rotation.y = 0.506;
  localBoxes(16.849, floor, 11.992, -0.18)(0, 0, 0.565, 0.406, 0.169);
  rug(g, p, 14.668, 13.049, 3.179, 3.126, 0.048, p.blue);
  const desk = bench(g, p, 14.37, 11.182, 0, 3.254, 0.858, 0.751);
  for (let i = 0; i < 3; i++) {
    const x = i - 1;
    box(desk, 0.187, 0.014, 0.31, p.bed, x, 0.001, -0.069, 0.03).rotation.y = 0.1 * sin(i * 21);
    rod(desk, [x + 0.131, 0.022, -0.147], [x + 0.164, 0.022, 0.044], 0.009, p.braid);
  }
  lamp(g, p, 12.974, 0.752, 11.152);
  pile(desk, p, 1.349, 0.002, 0.1, 2);
  put(g, 'dining', 15.331, 11.917, 0.884, 2, 0, { yaw: -0.254 });
  put(g, 'dining', 13.185, 11.887, 0.887, 2, 0, { yaw: 0.233 });
  coast(g, p, 14.32, 10.652, 1.697, 0, 1.618, 0);
  put(g, 'sofa3', 12.106, 14.456, 0.889, 1);
  put(g, 'reading', 12.875, 15.404, 1.393, 0, 0, { pad: -0.115, yaw: 0.571 });
  coast(g, p, 11.597, 14.45, 1.646, half, 1.044, 2);
  const tea = bench(g, p, 13.726, 14.387, half, 1.559, 0.717, 0.388);
  put(g, 'tea', 13.713, 14.667, 0.116, 1, 0.388);
  put(g, 'mug', 13.735, 13.865, 0.119, 2, 0.39);
  pot(g, p, 15.413, 15.06, 1.187, 'caladium');
  suitcase(g, p, 16.46, 14.822, -2.823, 0.933, 0, p.rose);
}
