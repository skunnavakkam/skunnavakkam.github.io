// Offcuts, paper strips and one box of wooden toothpicks. Most of the
// silhouettes in the fair are rectangular, so these use pleats and fans.
// The long pergola is solid above and open at paw height.
import { tau } from './paper-plan.js';
import { noise, cream, milk, straw, gold, ochre, orange, wine, rose, pine, ink, moss } from './paper-cut.js';
import { garland } from './paper-sky.js';
const { PI, sin, cos } = Math;
const teak = 0x984933,
  stem = 0x387150,
  shrub = 0x759c52,
  sap = 0xabbf5e;
const red = 0xce2844,
  pink = 0xff928a,
  blush = 0xffc1ab;
function leaf(g, x, y, z, w, h, light, dark) {
  const base = [x, y, z],
    tip = [x, y + h, z + 0.015],
    fold = [x, y + h * 0.413, z + 0.043];
  for (const side of [-1, 1]) {
    const edge = [x + side * w, y + h * 0.653, z - 0.013];
    const c = side === 1 ? light : dark;
    g.face([base, edge, fold], c);
    g.face([tip, fold, edge], c);
  }
}
// A spiral of individually folded petals round a tight paper bud.
function rosebud(g, c1, c2) {
  for (let i = 0; i < 9; i++) {
    const u = g.turn(0, 0, 0, 0, 0, -i * 2.3999);
    const t = (i + 3) / 11;
    const v = 0.055 * (1 - t),
      q = 0.086 * t;
    const p = [-0.829 * q, 0.331 * q, v],
      r = [0.837 * q, 0.519 * q, v];
    const edge = [-0.164 * q, 1.224 * q, v + 0.018];
    u.face([[0, 0, -0.035], p, edge, [0.121 * q, 0.643 * q, v + 0.041]], c1);
    u.face([[0, 0, -0.036], [0.121 * q, 0.643 * q, v + 0.041], edge, r], c2);
    u.face([p, edge, [-0.633 * q, 1.143 * q, v + 0.027]], c2);
  }
  g.disc(0, 0, 0.071, 0.014, ochre, 6);
}
function briar(g, seed, height, density) {
  const rand = noise(seed);
  let point = [0, 0, 0.045];
  for (let k = 0; k < density; k++) {
    const y = ((k + 1) * height) / density;
    const end = [rand() * 0.147 - 0.07, y, 0.064 + rand() * 0.052];
    g.strut(point, end, 0.019, stem, 4);
    point = end;
    const side = k % 2 ? -1 : 1;
    const u = g.turn(...point, side * 0.666, -0.041, -side * 1.15);
    leaf(u, 0, 0, 0, 0.086, 0.236, shrub, sap);
    leaf(u.turn(0, 0, 0, 0, 0, 1.491), 0, 0, 0.007, 0.09, 0.219, stem, shrub);
    if (k % 2 || rand() > 0.511) {
      const q = g.turn(
        point[0] + 0.071 * side,
        y,
        point[2] + 0.063,
        0.539 * side,
        -0.226,
        k * 1.211,
        0.77 + rand() * 0.567,
      );
      if (seed % 3 === 1) rosebud(q, pink, blush);
      else if (seed % 3 === 0) rosebud(q, rose, red);
      else rosebud(q, cream, 0xffb45b);
    }
  }
}
function roses(a) {
  const x = 25.164,
    z = 12.137,
    y = 2.286;
  const b = a.plate,
    g = b.turn(x, 0, z, -PI / 2);
  const spacing = 1.793;
  for (const side of [-1, 1]) {
    const v = side * 0.497;
    g.block(0, y - 0.141, v, 7.957, 0.143, 0.135, teak);
    g.block(0, y - 0.052, v, 8.071, 0.044, 0.158, straw);
    a.block(x - v, z, 0.132, 8.031, y, y - 0.131);
    for (let i = -2; i <= 2; i++) {
      const u = i * spacing;
      const post = g.turn(u, 0, v);
      post.shadow(0, 0.012, 0, 1.54, 1.145);
      post.card(0, 0, 0, 0.386, 0.303, 0.376, 0xc77551);
      post.block(0, 0.259, 0, 0.412, 0.062, 0.41, 0xa25b4a);
      post.block(0, 0.271, 0, 0.137, y - 0.398, 0.126, teak);
      post.block(0, 1.883, 0, 0.237, 0.279, 0.164, teak);
      for (const j of [-1, 1]) {
        post.strut([0, 1.716, 0], [0.446 * j, 2.187, 0], [0.069, 0.085], straw);
      }
      a.block(x - v, z + u, 0.401, 0.4, 0.316);
      a.block(x - v, z + u, 0.181, 0.177, y, 0.294);
      briar(post.turn(0, 0.284, 0.022), 43 + 3 * i + side, 1.823, 9);
      if (side < 0) briar(post.turn(0, 0.303, -0.079, PI), i + 32, 1.532, 8);
    }
  }
  for (let k = -8; k <= 8; k++) {
    const u = k * spacing * 0.25;
    g.block(u, y - 0.002, 0, 0.071, 0.076, 1.792, straw);
    if (k % 2 === 0) {
      const vine = g.turn(u, y + 0.071, 0.627, 0, 0, -PI * 0.5);
      briar(vine, 17 + k, 0.865, 5);
    }
    if (k % 4 === 2 || k % 4 === -2) {
      const tube = g.turn(u, 0, 0);
      tube.strut([0, 1.985, 0], [0, y, 0], 0.014, ink, 4);
      tube.ball(0, 1.922, 0, 0.099, cream, 7, 'lit', 0.153);
      tube.tube(0, 2.039, 0, 0.08, 0.036, 0.054, teak, 7);
      tube.tube(0, 1.747, 0, 0.057, 0.068, 0.051, teak, 7);
      tube.light(0, 0.013, 0, 1.59, 1.924, orange);
    }
  }
  // The slats support an animal across the length of the top.
  a.block(x, z, 1.753, 7.249, y + 0.073, y);
  for (const side of [-1, 1]) {
    const q = g.turn(side * 3.983, 0, 0, (side * PI) / 2);
    for (let i = 0; i < 3; i++) {
      const deep = 0.847 - i * 0.228,
        level = 0.842 + i * 0.623;
      q.card(0, 0, deep, 0.679, level, 0.341, 0xdfae70);
      q.block(0, level - 0.13, deep, 0.706, 0.035, 0.361, wine);
      q.top(0, level + 0.003, deep, 0.579, 0.243, pine);
      a.block(x, z + side * (3.983 + deep), 0.691, 0.334, level);
    }
  }
  for (const i of [-1, 1]) g.block(0.649 * i, 2.082, 0.745, 0.052, 0.281, 0.202, teak);
  g.label(0, 2.081, 0.872, 1.561, 0.248, 'R O S E   W A L K', milk, wine, 'bold serif');
  g.block(0, 1.943, 0.826, 1.619, 0.28, 0.073, straw);
  a.lamp(x, 1.828, z + 0.918, 1.395, 3.527, 0xffce91);
  a.lamp(x, 1.828, z - 0.918, 1.395, 3.527, 0xffce91);
}

function redwood(a, x, z, h, tint) {
  const root = a.plate.turn(x, 0, z);
  const radius = 0.121 * h;
  root.shadow(0, 0.016, 0, 2.913 * radius, 3.441 * radius);
  root.tube(0, 0, 0, 0.069 * h, 0.013 * h, h * 0.701, teak, 6);
  a.round(x, z, 0.044 * h, h * 0.359);
  a.round(x, z, 0.113 * h, h * 0.888, h * 0.311);
  for (let i = 0; i < 3; i++) {
    const q = root.turn(0, (0.31 + i * 0.194) * h, 0, i * 0.414);
    const r = radius * (1 - 0.17 * i),
      rise = (0.352 - i * 0.0264) * h;
    const at = (j) => [
      r * (j % 2 ? 0.59 : 1) * sin((j * tau) / 14),
      j % 2 ? 0.186 * r : 0,
      r * (j % 2 ? 0.59 : 1) * cos((j * tau) / 14),
    ];
    for (let j = 0; j < 14; j++) {
      const colour = j % 2 ? [stem, pine, 0x286459][tint] : [shrub, 0x35735d, stem][tint];
      q.face([at(j), at(j + 1), [0, rise, 0]], colour);
      q.face([at(j + 1), at(j), [0, rise * 0.113, 0]], pine);
    }
  }
}
function palm(a, x, z, h) {
  const b = a.plate,
    g = b.turn(x, 0, z, 0, 0, 0, h);
  g.shadow(0, 0.008, 0, 0.781, 0.846);
  g.tube(0, 0.037, 0, 0.047, 0.023, 0.836, straw, 6);
  for (let j = 0; j < 9; j++)
    g.tube(0, 0.075 + j * 0.083, 0, 0.043 - j * 0.002, 0.049 - j * 0.002, 0.038, teak, 7, 'paper', false);
  g.tube(0, 0, 0, 0.107, 0.096, 0.074, teak, 8);
  g.tube(0, 0.057, 0, 0.108, 0.101, 0.024, ochre, 8);
  for (let j = 0; j < 12; j++) {
    const c = j % 3 === 0;
    const sprout = g.turn(0, 0.853, 0, j * 2.3999, 0, 0, j % 3 === 2 ? 0.932 : 0.862);
    const point = (t) => [0, (c ? 0.735 : 0.414) * t - 1.416 * t * t, t];
    for (let i = 0; i < 7; i++) {
      const u = i * 0.053,
        m = (i + 1) * 0.053;
      const p = point(u),
        q = point(m),
        w = 0.008 + 0.067 * sin(((i + 0.7) / 7) * PI);
      const k = w * 0.49;
      for (const s of [-1, 1]) {
        const edge = [s * w, p[1] - k, p[2] + w * 0.741];
        sprout.face(
          [p, q, [s * w, q[1] - k, q[2] + w * 0.744], edge],
          s === -1 ? (c ? sap : moss) : c ? shrub : stem,
        );
      }
    }
    if (j % 4 === 0) sprout.ball(0, -0.058, 0.033, 0.034, orange, 5);
  }
  a.round(x, z, 0.107 * h, 0.079 * h);
  a.round(x, z, 0.043 * h, 0.776 * h, 0.07 * h);
  a.round(x, z, 0.219 * h, 0.966 * h, 0.779 * h);
}

function stringLights(a, start, end, n) {
  const pins = [];
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1),
      x = start[0] + (end[0] - start[0]) * t,
      z = start[1] + (end[1] - start[1]) * t;
    const post = a.plate.turn(x, 0, z);
    post.tube(0, 0, 0, 0.057, 0.028, 2.327, pine, 6);
    post.tube(0, 0, 0, 0.151, 0.092, 0.226, ink, 6);
    post.tube(0, 1.939, 0, 0.051, 0.046, 0.29, gold, 7);
    post.ball(0, 2.316, 0, 0.09, milk, 6, 'lit', 0.133);
    post.light(0, 0.017, 0, 1.473, 1.554);
    a.round(x, z, 0.074, 2.41);
    pins.push([x, 2.249, z]);
    if (j > 0) garland(a.plate, pins[j - 1], pins[j], 0.513, j % 2 === 1);
  }
}
export function garden(a) {
  roses(a);
  const r = noise(762);
  for (const [x, z, h] of [
    [1.581, -23.803, 3.791],
    [2.772, -24.519, 3.105],
    [3.834, -24.795, 2.967],
    [8.481, -24.671, 3.931],
    [9.926, -24.293, 4.685],
    [10.682, -23.234, 3.737],
    [11.452, -24.757, 3.741],
    [8.962, -22.906, 2.555],
    [13.425, -24.518, 2.922],
    [16.836, -23.911, 3.896],
    [17.568, -22.758, 3.22],
    [18.413, -24.173, 4.152],
    [23.258, -23.725, 3.78],
    [24.329, -23.444, 3.331],
    [25.151, -24.276, 2.741],
    [-3.517, -23.819, 4.17],
    [-2.265, -23.622, 3.251],
    [-0.237, -24.423, 3.848],
    [24.863, 21.39, 3.62],
    [25.415, 20.226, 2.871],
    [24.124, 20.495, 2.944],
    [-21.827, -20.851, 3.364],
    [-22.847, -20.736, 2.551],
    [-21.782, -21.907, 3.886],
  ])
    redwood(a, x, z, h, Math.floor(3 * r()));
  for (const args of [
    [25.113, 4.63, 2.916],
    [24.788, 2.175, 2.738],
    [21.784, 1.893, 2.651],
    [16.057, -1.943, 2.382],
    [-13.931, 1.341, 2.691],
    [-17.373, 1.48, 2.531],
    [-5.171, 1.232, 2.897],
    [-20.913, 14.445, 2.892],
    [-22.382, 14.46, 2.643],
    [-13.784, 21.13, 2.739],
    [-11.447, 14.238, 2.269],
    [-1.018, 18.908, 2.378],
    [7.634, 19.827, 2.538],
    [8.763, 14.569, 2.646],
    [11.58, 12.617, 2.494],
    [16.326, 8.311, 2.617],
    [11.771, -12.878, 2.478],
    [11.774, -7.923, 2.976],
    [13.277, 23.641, 2.784],
    [16.065, 23.517, 2.411],
    [18.516, 23.331, 2.837],
  ])
    palm(a, ...args);
  stringLights(a, [-21.823, 10.978], [-12.288, 10.978], 3);
  stringLights(a, [13.339, 24.656], [18.825, 24.656], 2);
  stringLights(a, [1.669, -20.621], [-5.286, -20.621], 3);
  stringLights(a, [9.919, -20.471], [15.552, -20.471], 2);
  stringLights(a, [-12.85, -13.448], [-10.433, -14.984], 2);
}
