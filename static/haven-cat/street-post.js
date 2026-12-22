// The neighbourhood post and reading room. The green service door is
// open on the east. The public hall and the back room connect inside.
import {
  T,
  at,
  flat,
  mat,
  box,
  cyl,
  badge,
  rod,
  mesh,
  placard,
  serif,
  sans,
  seed,
  turned,
} from './street-craft.js';
import { lettering } from './street-glass.js';
import { hip, rainpipe, bracketLamp } from './street-roofs.js';
const { PI } = Math;
const W = -25.365,
  E = -13.354,
  N = 33.822,
  S = 46.301,
  Y = 0.081;
const marble = () => mat('concrete', 0xf3ddaf);
const green = () => flat(0x35665d, { metalness: 0.29, roughness: 0.46 });
const bronze = () => flat(0x8d6941, { metalness: 0.49, roughness: 0.42 });
export function sortingOffice(b) {
  const { fixed: g, wall, hit, panes, iron } = b;
  const stone = marble(),
    copper = green(),
    dull = mat('sandstone', 0xddb581),
    timber = mat('cedar', 0x885338);
  const sage = mat('stucco', 0x36705c);
  const roof = mat('shingle', 0x517568);
  const plaster = mat('stucco', 0xfbe6bc);
  const d = (N + S) / 2,
    x = (W + E) / 2;
  wall(W, N, E, S, 0.043, 0.038, mat('stone', 0xd1b59a), 1.242);
  wall(W, N, W + 0.282, S, Y, 4.617, plaster);
  wall(W, S - 0.241, E, S, Y, 4.591, plaster);
  wall(W, 37.98, -21.186, 38.196, Y, 4.62, sage);
  wall(-18.543, 37.98, E, 38.196, Y, 4.62, sage);
  wall(W, 37.98, E, 38.183, 2.569, 2.046, sage);
  wall(W, N, E, S, 4.622, 0.334, plaster);
  wall(E - 0.242, 39.656, E, 41.899, 2.974, 1.652, copper);
  wall(E - 0.242, 41.899, E, S, Y, 4.61, dull);
  wall(E - 0.242, N, E, 39.656, Y, 4.61, dull);
  const delivery = at(E, 0, 40.778, PI / 2, g);
  for (const s of [-1, 1]) box(delivery, 0.152, 2.986, 0.14, copper, s * 1.19, 0.066, 0.031);
  for (let j = 0; j < 4; j++) box(delivery, 2.46, 0.125, 0.139, copper, 0, 3.001 + j * 0.138, 0);
  const west = at(E, 0.081, 36.79, PI / 2, g);
  for (const k of [-1, 1]) panes.casement(west, 1.263 * k, 1.073, 1.396, 2.488, 3 + k, copper, 'tall');
  panes.casement(delivery, -3.213, 1.131, 1.893, 2.521, 4, copper, 'triple');
  badge(delivery, 0, 3.956, 0.036, 2.653, 0.669, lettering('COLLECTIONS', '#3d6e61', '#ffd69b'));
  // Street elevation. Aedicules, brass grilles and a fascia of glazed tile.
  const front = at(x, 0, N, PI, g);
  const wide = E - W;
  for (const s of [-1, 1]) {
    const a = s < 0 ? W : x + 1.17;
    const u = s < 0 ? x - 1.17 : E;
    wall(a, N, u, N + 0.25, Y, 0.797, dull);
    wall(a, N, u, N + 0.25, 3.571, 1.064, dull);
    for (const pos of [1.371, 3.505, 5.757]) {
      const xx = x + pos * s;
      wall(xx - 0.227, N - 0.045, xx + 0.227, N + 0.302, Y, 4.55, stone);
      box(g, 0.505, 0.676, 0.459, dull, xx, Y, N + 0.134);
      box(g, 0.568, 0.129, 0.494, stone, xx, 0.706, N + 0.118);
      box(g, 0.593, 0.162, 0.581, stone, xx, 3.47, N + 0.141);
      box(g, 0.627, 0.068, 0.623, copper, xx, 3.598, N + 0.127);
      for (const a of [-1, 0, 1]) box(g, 0.05, 2.347, 0.047, dull, xx + 0.099 * a, 0.991, N - 0.058);
    }
    for (const dx of [2.427, 4.596]) {
      const xx = x + dx * s;
      const f = at(xx, 0.891, N, PI, g);
      box(f, 1.895, 0.096, 0.318, stone, 0, -0.071, -0.096);
      const pane = box(
        f,
        1.71,
        2.686,
        0.016,
        flat(0xb4c7c7, { roughness: 0.29, transparent: true, opacity: 0.17, depthWrite: false }),
        0,
        0,
        -0.065,
      );
      pane.castShadow = false;
      for (const sign of [-1, 1]) box(f, 0.119, 2.607, 0.179, copper, sign * 0.816, 0, -0.069);
      for (let k = -2; k <= 2; k++) {
        box(f, 0.038, 2.651, 0.067, copper, k * 0.269, 0, -0.017);
        box(f, 0.035, 0.843, 0.042, bronze(), k * 0.269, 0.032, 0.018);
      }
      for (const y of [0.056, 0.885, 1.773, 1.862, 2.239, 2.597]) box(f, 1.697, 0.061, 0.091, copper, 0, y, 0);
      hit(xx - 0.859, N - 0.017, xx + 0.859, N + 0.117, 3.507, 0.843);
    }
  }
  wall(x - 1.183, N, x + 1.183, N + 0.25, 2.993, 1.661, stone);
  box(front, 2.628, 0.093, 0.29, copper, 0, 2.911, 0.014);
  for (let j = -4; j <= 4; j++) box(front, 0.046, 0.753, 0.14, copper, j * 0.26, 2.971, 0.125);
  box(front, wide + 0.239, 0.127, 0.39, stone, 0, 3.603, 0.027);
  box(front, wide + 0.05, 0.813, 0.194, sage, 0, 3.713, 0.016);
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const u = s * (3.638 + j * 0.819);
      box(front, 0.544, 0.544, 0.087, copper, u, 3.847, 0.091).rotation.z = PI * 0.25;
      box(front, 0.223, 0.223, 0.093, b.gold, u, 3.986, 0.107).rotation.z = PI * 0.25;
    }
  const sign = placard(1254, 164, (g, w, h) => {
    g.fillStyle = '#31574d';
    g.fillRect(0, 0, w, h);
    serif(g, 'L I N D E N     P O S T', w * 0.5, h * 0.489, 119, w - 49, '#ffdc91');
    g.strokeStyle = '#dfb470';
    g.lineWidth = 6;
    g.strokeRect(6, 6, w - 12, h - 12);
  });
  badge(front, 0, 4.109, 0.123, 6.239, 0.79, sign);
  // The flagpole entry shelters the return bag on the pavement.
  for (const [y, t, p, color] of [
    [4.493, 0.117, 0.118, copper],
    [4.561, 0.231, 0.188, stone],
    [4.764, 0.107, 0.263, copper],
    [4.86, 0.167, 0.449, stone],
    [4.979, 0.13, 0.479, copper],
  ])
    box(g, wide + p * 2, t, S - N + p * 2, color, x, y, d);
  hip(b, W - 0.599, N - 0.596, E + 0.594, S + 0.599, 5.106, 1.625, 4.358, roof, 1.382);
  rainpipe(b, E + 0.102, 45.837, 4.621);
  rainpipe(b, W + 0.289, N - 0.152, 4.636);
  for (const k of [-1, 1]) {
    const u = k * 1.616;
    const lantern = at(u, 2.531, 0, 0, front);
    box(lantern, 0.071, 0.42, 0.151, copper, 0, -0.172, 0.123);
    rod(lantern, [0, 0.247, 0.047], [0, 0.247, 0.523], 0.038, copper);
    cyl(lantern, 0.026, 0.026, 0.219, bronze(), 0, 0.044, 0.513);
    cyl(lantern, 0.051, 0.199, 0.13, copper, 0, 0, 0.513, 8);
    cyl(
      lantern,
      0.14,
      0.118,
      0.298,
      flat(0xffdda1, { emissive: 0xffca72, emissiveIntensity: 1.23 }),
      0,
      -0.299,
      0.513,
      8,
    );
    cyl(lantern, 0.134, 0.074, 0.077, bronze(), 0, -0.358, 0.513, 8);
    b.light(x - u, 2.292, N - 0.653, 0xffcc7d, 2.894, 5.72);
  }
  // Free-standing address boxes on the public side.
  sortingWall(b);
  workRoom(b);
  for (const [i, [x, z]] of [
    [-21.95, 35.804],
    [-16.313, 36.28],
    [-21.82, 41.003],
    [-16.114, 42.065],
    [-20.227, 44.515],
  ].entries()) {
    b.put('pendant', x, 3.133, z, 1.484);
    b.light(x, 2.935, z, i % 2 ? 0xffdfab : 0xffdfb4, 7.271, 7.391, 'post');
  }
  b.pot(-24.29, 0.081, 34.955, 0.862, 'houseplant');
  b.pot(-14.1, 0.081, 37.211, 0.641, 'fern');
  b.parcel(-14.127, 0.081, 45.573, 0.737, 0.452, 0.684, 1);
  b.parcel(-14.127, 0.533, 45.573, 0.792, 0.266, 0.677, 4);
  b.daily(-14.127, 0.799, 45.573, 6);
  b.pot(-13.995, 0.081, 32.848, 0.579, 'aloe');
  b.pot(-22.662, 0.081, 33.119, 0.733, 'roses');
}
function sortingWall(b) {
  const { fixed: g, gold, iron } = b;
  const paint = green(),
    wood = mat('cedar', 0x846245),
    paper = flat(0xffebb7),
    brass = bronze();
  const boxes = placard(1024, 408, (g, w, h) => {
    g.fillStyle = '#543923';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) {
        const x = (i * w) / 10,
          y = (j * h) / 4;
        g.fillStyle = ['#377065', '#32675f', '#336760', '#417266'][(i * j + i + j) % 4];
        g.fillRect(x + 2, y + 2, 97, 97);
        const hue = j === 2 && i === 7 ? '#e2a452' : '#dabd8c';
        g.strokeStyle = hue;
        g.lineWidth = 1.62;
        g.strokeRect(x + 9, y + 9, 83, 83);
        g.fillStyle = '#272b2c';
        g.fillRect(x + 16, y + 12, 69, 11);
        serif(g, '' + (440 - 10 * j + i), x + 51, y + 47, 29, 69, hue);
        g.beginPath();
        g.arc(x + 50, y + 76, 9, 0, 2 * PI);
        g.fillStyle = hue;
        g.fill();
        g.fillStyle = '#241f1a';
        g.fillRect(x + 49, y + 71, 3, 11);
      }
  });
  for (const x of [-23.112, -15.978]) {
    b.wall(x - 1.696, 37.54, x + 1.696, 37.978, Y, 2.182, wood);
    box(g, 3.517, 0.104, 0.593, paint, x, 2.176, 37.734);
    box(g, 3.517, 0.094, 0.536, brass, x, 0.164, 37.743);
    for (const sign of [-1, 1]) {
      box(g, 0.099, 2.075, 0.103, brass, x + 1.648 * sign, 0.164, 37.526);
      box(g, 0.059, 2.064, 0.125, gold, x + 1.644 * sign, 0.178, 37.522);
    }
    badge(g, x, 1.415, 37.535, 3.179, 1.278, boxes, PI);
    for (let i = 0; i < 10; i++) {
      const u = x + 1.431 - i * 0.318;
      for (let j = 0; j < 4; j++) {
        const y = 0.851 + j * 0.32;
        rod(g, [u, y, 37.478], [u, y, 37.544], 0.026, brass);
        if ((i * 4 + j + (x > -20 ? 11 : 5)) % 7 === 1) {
          box(g, 0.172, 0.008, 0.113, paper, u, y - 0.14, 37.495).rotation.x = 0.13;
          box(g, 0.023, 0.008, 0.052, paint, u + 0.054, y - 0.127, 37.468);
        }
      }
    }
    for (let j = 0; j < 4; j++) {
      const u = x + (j - 1.5) * 0.783;
      box(g, 0.736, 0.412, 0.026, paint, u, 0.292, 37.53);
      rod(g, [u - 0.132, 0.546, 37.475], [u + 0.134, 0.546, 37.475], 0.018, gold);
    }
  }
  const desk = -23.113;
  b.wall(desk - 0.695, 34.706, desk + 0.718, 35.33, Y, 0.857, wood);
  b.wall(desk - 0.759, 34.647, desk + 0.758, 35.373, 0.938, 0.067, marble());
  b.daily(desk - 0.283, 1.005, 35.106, 2, 0.739, 2);
  b.parcel(desk + 0.398, 1.005, 34.954, 0.462, 0.215, 0.381, 3);
  // A little bell guards the return address.
  turned(
    g,
    -16.233,
    1.055,
    34.762,
    [
      [0, 0],
      [0.103, 0],
      [0.104, 0.033],
      [0.048, 0.052],
      [0.084, 0.053],
      [0.076, 0.08],
      [0.033, 0.111],
      [0, 0.117],
    ],
    brass,
  );
  cyl(g, 0.022, 0.016, 0.041, gold, -16.233, 1.168, 34.762);
  b.wall(-17.473, 34.435, -14.636, 35.031, 0.961, 0.098, wood);
  for (const x of [-17.381, -14.739]) {
    b.wall(x - 0.07, 34.469, x + 0.07, 34.999, Y, 0.89, paint);
  }
  b.daily(-15.397, 1.059, 34.792, 1, -0.133, 0);
  for (const x of [-15.011, -17.003]) b.daily(x, 0.083, 34.692, 7, x * 0.776, 2);
  const label = lettering('GENERAL DELIVERY', '#eadab5', '#315443');
  const name = at(-19.872, 0, 37.951, PI, g);
  box(name, 2.371, 0.64, 0.066, wood, 0, 2.854, 0);
  badge(name, 0, 3.179, 0.052, 2.324, 0.581, label);
}
function workRoom(b) {
  const { fixed: g } = b,
    brass = bronze(),
    metal = green(),
    w = mat('oak', 0xe1a66e);
  const rng = seed(693);
  // Sorting frame. Open stalls, not solid blocks.
  for (let s = 0; s < 2; s++) {
    const bx = -24.413 + s * 5.682;
    const bz = 45.583;
    b.wall(bx, 45.974, bx + 5.341, 46.034, Y, 2.736, mat('cedar', 0x977860));
    for (let i = 0; i < 6; i++) {
      const x = bx + i * 1.04;
      b.wall(x - 0.049, bz - 0.374, x + 0.048, bz + 0.429, Y, 2.725, metal);
    }
    for (let j = 0; j < 5; j++) {
      const y = 0.113 + 0.619 * j;
      b.wall(bx, bz - 0.349, bx + 5.27, bz + 0.39, y, 0.053, w, 1.41);
      if (j === 4) continue;
      for (let i = 0; i < 5; i++) {
        const px = bx + (i + 0.5) * 1.04;
        if (rng() < 0.165) continue;
        if (rng() < 0.22) {
          for (const n of [-1, 1])
            b.daily(
              px + 0.185 * n,
              y + 0.053,
              bz,
              5 + Math.floor(13 * rng()),
              rng() * 0.19,
              Math.floor(rng() * 3),
            );
        } else {
          b.parcel(
            px,
            y + 0.053,
            bz,
            0.503 + rng() * 0.36,
            0.237 + rng() * 0.281,
            0.466 + rng() * 0.217,
            Math.floor(rng() * 53),
          );
        }
        box(g, 0.167, 0.044, 0.008, brass, px, y + 0.001, bz - 0.355);
      }
    }
  }
  for (const [x, z] of [
    [-22.576, 42.85],
    [-16.875, 43.39],
  ]) {
    for (const sign of [-1, 1])
      for (const k of [-1, 1]) {
        const u = x + 1.234 * sign,
          v = z + 0.439 * k;
        b.wall(u - 0.068, v - 0.065, u + 0.068, v + 0.065, Y, 0.815, metal);
      }
    b.wall(x - 1.441, z - 0.547, x + 1.441, z + 0.567, 0.894, 0.119, w);
    b.daily(x + 1.018, 1.013, z + 0.091, 6, 0.132, 2);
    b.daily(x + 1.018, 1.013, z - 0.324, 4, -0.044, 1);
    b.parcel(x - 0.915, 1.013, z - 0.114, 0.689, 0.457, 0.592, 11);
    b.parcel(x - 0.356, 1.013, z + 0.081, 0.379, 0.234, 0.377, 5);
    b.daily(x + 0.323, 1.013, z, 1, 0.515, 1);
  }
  // Canvas bag trolleys on brass swivel wheels.
  for (const [x, z] of [
    [-24.203, 39.845],
    [-17.148, 38.931],
  ]) {
    const p = at(x, Y, z, 0, g);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const u = i * 0.561,
          v = j * 0.372;
        rod(p, [u, 0.149, v], [u, 0.859, v], 0.024, b.iron);
        rod(p, [u, 0.851, v], [-u, 0.851, v], 0.024, brass);
        rod(p, [u, 0.103, v - 0.036], [u, 0.103, v + 0.036], 0.093, flat(0x1b2124));
      }
    box(p, 1.137, 0.606, 0.738, mat('linen', 0xd6ac7f), 0, 0.227, 0);
    for (let j = 0; j < 3; j++) b.daily((j - 1) * 0.343, 0.814, 0, 5, 0.137 * j, j, p);
    b.hit(x - 0.558, z - 0.364, x + 0.558, z + 0.371, 1.003, 0.197);
  }
  b.daily(-18.791, Y, 39.592, 2, 0.21, 2);
  box(g, 0.979, 0.075, 0.558, w, -19.526, 3.002, 45.774);
  b.put('clock', -19.526, 3.077, 45.801, 0.637);
  for (const s of [-1, 1]) {
    box(g, 0.052, 0.218, 0.053, metal, -19.526 + s * 0.382, 2.793, 45.966);
    rod(g, [-19.526 + s * 0.382, 2.796, 45.966], [-19.526 + s * 0.382, 3.008, 45.577], 0.025, brass);
  }
}
