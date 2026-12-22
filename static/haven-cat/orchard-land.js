// All positions on the hill are local to a walkable patch of ground.
// The map, planting, water, collision surface and scenery share this survey.
const { floor, hypot, cos, sin, abs, exp, max, min, PI } = Math;
export const WIDTH = 56,
  DEPTH = 48,
  STEP = 0.5;
export const LOW = -3,
  left = (id) => 1502 + id * 62;
export const HOME = [-3.5, 43.4];
export const districts = ['Windfall', 'Millrace', 'Lark Bank', 'The Saddle'];
export const gates = [
  [null, [53, 26, PI / 2], [3, 20, -PI / 2], [28, 3, PI]],
  [[3, 26, -PI / 2], null, [38, 45, 0], [16, 3, PI]],
  [[53, 21, PI / 2], [32, 45, 0], null, [28, 3, PI]],
  [[28, 45, 0], [53, 32, PI / 2], [3, 32, -PI / 2], null],
];
export const landmarks = [
  [
    ['Upper lift', 12, 39],
    ['Cider house', 16, 14],
    ['Red row', 37, 12],
    ['Hob’s porch', 32, 35],
    ['Old lime', 8, 10],
    ['Wagon shed', 45, 37],
  ],
  [
    ['Mill pond', 28, 28],
    ['The spill', 30, 7],
    ['Wheel house', 42, 14],
    ['Reed bed', 12, 14],
    ['Washing green', 14, 37],
    ['Dry terrace', 46, 34],
  ],
  [
    ['Winter garden', 13, 34],
    ['Bee hollow', 39, 18],
    ['Sand cliffs', 11, 11],
    ['Snag', 21, 21],
    ['Little wood', 40, 35],
    ['Blue row', 29, 12],
  ],
  [
    ['Turntable', 28, 36],
    ['High orchard', 28, 12],
    ['Bay walk', 11, 22],
    ['The gap', 28, 24],
    ['Dogleg', 45, 21],
    ['Sea seat', 43, 8],
  ],
];
export const roads = [
  [
    [1.26, [12, 48], [12, 31], [14, 27], [23, 24], [34, 23], [47, 26], [56, 26]],
    [1, [0, 20], [8, 20], [15, 23], [22, 24], [26, 21], [28, 14], [28, 0]],
    [
      0.79,
      [8, 20],
      [9, 12],
      [16, 8],
      [24, 9],
      [28, 12],
      [38, 11],
      [45, 14],
      [47, 26],
      [44, 35],
      [39, 39],
      [33, 38],
      [27, 32],
      [23, 24],
    ],
    [0.82, [15, 23], [16, 16]],
    [0.64, [28, 18], [39, 18], [43, 21], [44, 23]],
    [0.69, [12, 29], [20, 31], [27, 32], [33, 32], [39, 29], [45, 26]],
  ],
  [
    [1.3, [0, 26], [10, 26], [17, 26], [37, 26], [41, 26], [46, 22], [46, 16], [39, 11], [31, 10]],
    [1, [8, 26], [12, 20], [15, 13], [16, 3], [16, 0]],
    [1.12, [13, 26], [16, 33], [23, 39], [32, 41], [36, 40], [38, 45], [38, 48]],
    [0.88, [36, 40], [39, 35], [42, 27]],
    [0.69, [14, 14], [19, 10], [26, 10], [32, 10]],
    [0.72, [11, 27], [10, 34], [14, 38], [23, 39]],
    [0.68, [40, 33], [46, 34], [49, 31], [49, 24], [46, 22]],
  ],
  [
    [1.02, [56, 21], [49, 21], [39, 24], [31, 24], [26, 23], [25, 15], [28, 9], [28, 0]],
    [
      0.88,
      [26, 23],
      [22, 25],
      [14, 26],
      [9, 21],
      [10, 13],
      [14, 10],
      [20, 9],
      [28, 9],
      [35, 10],
      [42, 13],
      [46, 18],
      [48, 22],
    ],
    [1.03, [32, 48], [32, 42], [29, 37], [29, 31], [31, 24]],
    [0.78, [29, 37], [23, 34], [15, 34], [12, 32], [13, 26]],
    [0.69, [29, 31], [37, 29], [43, 32], [47, 36], [41, 40], [32, 42]],
    [0.64, [20, 9], [18, 14], [19, 21], [22, 25]],
  ],
  [
    [1.23, [0, 32], [8, 32], [17, 34], [28, 36], [39, 34], [49, 32], [56, 32]],
    [1.15, [28, 48], [28, 36], [28, 26], [28, 18], [28, 9], [33, 5], [40, 6], [43, 8]],
    [
      0.95,
      [17, 34],
      [12, 29],
      [11, 23],
      [10, 17],
      [14, 12],
      [21, 10],
      [28, 9],
      [39, 12],
      [44, 16],
      [46, 23],
      [43, 29],
      [39, 34],
    ],
    [0.66, [11, 23], [17, 20], [23, 19], [28, 18], [38, 21], [45, 22]],
    [0.67, [43, 8], [44, 16]],
    [0.63, [7, 32], [6, 40], [12, 42], [23, 41], [28, 38], [33, 41], [42, 40], [49, 32]],
  ],
];

// Sources of broad hills and flatter places where the old buildings stand.
// Heights stay well above the campus so paws can follow the slope.
const pads = [
  [
    [16, 14, 5.2, 4.1, 7.06],
    [32, 35, 5, 3.6, 5.16],
    [45, 37, 3.8, 3.65, 5.3],
    [37, 12, 6.8, 5, 7.68],
    [8, 10, 1.8, 1.8, 7.51],
  ],
  [
    [42, 14, 4.2, 3.8, 7.35],
    [30, 7, 3.8, 3.45, 7.91],
    [12, 14, 3.8, 3, 6.88],
    [46, 34, 4.5, 4.3, 6.62],
    [14, 37, 4, 3.5, 5.41],
  ],
  [
    [13, 34, 5.1, 4.12, 6.19],
    [39, 18, 4, 3.1, 5.66],
    [21, 21, 2.2, 2.2, 7],
    [11, 11, 3.8, 3.8, 9.04],
    [29, 12, 4.2, 2.75, 7.84],
    [40, 35, 3.5, 3.5, 6.8],
  ],
  [
    [28, 36, 6.2, 3.4, 6.13],
    [28, 12, 6.7, 4.5, 8.25],
    [28, 24, 2.85, 3.4, 7.15],
    [11, 22, 3.1, 2.8, 6.77],
    [45, 21, 2.7, 3.1, 7.38],
    [43, 8, 3, 2.2, 8.53],
  ],
];
export const clamp = (k, lo = 0, hi = 1) => min(hi, max(k, lo));
export function roll(seed = 334) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function ease(a, b, k) {
  const w = clamp((k - a) / (b - a));
  return w * w * (3 - 2 * w);
}
export function meadow(x, z) {
  return (
    0.5 +
    sin(x * 0.351 + sin(z * 0.473)) * 0.205 +
    cos(0.521 * z - 0.141 * x) * 0.173 +
    cos(1.14 * x - 0.793 * z) * 0.096 +
    cos(1.743 * x + 2.591 * z) * 0.075
  );
}
export const pond = (x, z) =>
  hypot((x - 28) * 0.879, z - 26) + 0.43 * sin(0.51 * x + 0.31 * z) + 0.23 * cos(z - 0.54 * x);
export const WATER = 5.48;
export const liftY = (z) => 4.39 + clamp((43 - z) / 13) * 1.37;
const mix = (a, b, k) => a + (b - a) * k;
function hill(id, x, z) {
  const spot = (u, v, d) => exp(-((x - u) ** 2 + (z - v) ** 2) / (2 * d * d));
  let y =
    7.742 -
    0.0635 * z +
    0.36 * sin(0.16 * x + 0.071 * z) +
    0.248 * cos(0.248 * z - 0.123 * x) +
    0.19 * meadow(x, z);
  if (id === 0) y += 0.67 * spot(37, 10, 8) - 0.41 * spot(25, 35, 7);
  if (id === 1) y += 0.81 * spot(47, 32, 8) - 0.81 * spot(27, 23, 14);
  if (id === 2)
    y += 1.94 * spot(11, 12, 10) + 1.79 * spot(39, 35, 6) - 1.64 * spot(39, 18, 8) + 0.89 * spot(14, 33, 8);
  if (id === 3) y += 1.37 * spot(32, 12, 14) + 0.66 * spot(28, 36, 13) - 0.46 * spot(12, 21, 12);
  for (const [u, v, w, d, h] of pads[id]) {
    const l = hypot(max(0, abs(u - x) - w), max(0, abs(v - z) - d));
    if (l < 4) y = mix(h, y, ease(0.05, 4, l));
  }
  if (id === 0) y = mix(liftY(z), y, ease(1.65, 5, hypot(x - 12, max(0, 30 - z))));
  if (id === 1) {
    const d = pond(x, z);
    y = mix(4.63 + ease(4.32, 7.91, d) * 1.361, y, ease(8.32, 12.16, d));
    y = mix(5.992, y, ease(0.81, 2.93, hypot(max(0, 17 - x, x - 39), z - 26)));
    if (x > 19 && x < 37) y = mix(4.63 + ease(4.32, 7.91, d) * 1.361, y, ease(6.86, 8.31, d));
  }
  return y;
}
export function footpath(id, x, z) {
  let d = 1e4;
  for (const road of roads[id]) {
    for (let k = 2; k < road.length; k++) {
      const [x1, z1] = road[k - 1],
        [x2, z2] = road[k],
        dx = x2 - x1,
        dz = z2 - z1;
      const s = clamp(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz));
      const r = ((x - x1 - s * dx) ** 2 + (z - z1 - s * dz) ** 2) / (road[0] * road[0]);
      if (r < d) d = r;
    }
  }
  return Math.sqrt(d);
}
export function survey(id) {
  const w = WIDTH / STEP + 1,
    h = DEPTH / STEP + 1,
    n = w * h;
  const heights = new Float64Array(n),
    paths = new Float32Array(n);
  for (let v = 0; v < h; v++)
    for (let u = 0; u < w; u++) {
      const x = u * STEP,
        z = v * STEP;
      heights[u + w * v] = hill(id, x, z);
      paths[u + w * v] = footpath(id, x, z);
    }
  function sample(field, x, z) {
    const a = clamp(x / STEP, 0, w - 1),
      b = clamp(z / STEP, 0, h - 1);
    const u = min(w - 2, floor(a)),
      v = min(h - 2, floor(b)),
      i = u + w * v;
    const p = a - u,
      q = b - v;
    if (p + q <= 1) return (1 - p - q) * field[i] + p * field[i + 1] + q * field[i + w];
    return (p + q - 1) * field[i + w + 1] + (1 - q) * field[i + 1] + (1 - p) * field[i + w];
  }
  return {
    id,
    w,
    h,
    heights,
    paths,
    ground: (x, z) => sample(heights, x, z),
    path: (x, z) => sample(paths, x, z),
  };
}
