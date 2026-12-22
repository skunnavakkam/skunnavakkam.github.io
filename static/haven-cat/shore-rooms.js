import {
  T,
  at,
  box,
  cyl,
  mat,
  flat,
  egg,
  rod,
  ring,
  disc,
  beam,
  panel,
  cedar,
  brass,
  blue,
  iron,
  laid,
  plaque,
  shade,
  object,
  haze,
  turned,
} from './shore-art.js';
import { flag, pot, roof, post } from './shore-joinery.js';
import { awning } from './shore-terrace.js';
import { firstPrint } from './shore-print.js';
import { DECK as H } from './shore-coast.js';
const { PI, sin, cos } = Math;
const cream = () => mat('stucco', 0xffe5b2),
  redwood = () => mat('siding', 0xc76940),
  indigo = () => mat('siding', 0x355470);
const plum = () => mat('siding', 0x673438),
  shadow = () => mat('siding', 0x353541),
  gold = () => flat(0xd0a15c, { roughness: 0.329, metalness: 0.443 });
const north = 29.72,
  south = 36.96,
  west = 119.206,
  east = 142.417,
  mid = 129.221;
const canopy = H + 3.474;
const appearance = () => mat('stucco', 0xd6844a);
function masonry(a, x, z, w, d, height, base = 0, m = plum(), map = 'wall') {
  const g = a.fixed;
  box(g, w, height, d, m, x, H + base, z, 1.144);
  a.block(x, z, w, d, H + base + height, H + base, map);
}
function door(a, x, z, w, m) {
  const g = a.fixed;
  for (const s of [-1, 1]) {
    box(g, 0.227, 1.886, 0.107, cedar(0x82513e), x, H, z + s * w * 0.5);
    box(g, 0.25, 1.948, 0.036, gold(), x, H, z + s * (w * 0.5 - 0.034));
  }
  box(g, 0.212, 0.114, w + 0.19, cedar(0x895440), x, H + 1.862, z);
  box(g, 0.31, 0.029, w, gold(), x, H, z);
}
function window(g, x, z, w, y, h, tone, clear = false, dir = 0) {
  const panel = at(x, H + y, z, dir, g),
    wood = cream();
  box(panel, w, 0.126, 0.245, wood, 0, -0.038, 0);
  box(panel, w + 0.162, 0.084, 0.344, tone, 0, -0.067, 0);
  box(panel, w, 0.162, 0.148, wood, 0, h - 0.094, 0);
  for (const u of [-1, 0, 1]) {
    box(panel, 0.071, h, 0.134, wood, u * (w * 0.5 - 0.029), 0, 0);
  }
  if (!clear) box(panel, w - 0.07, h - 0.131, 0.036, flat(0x244659, { roughness: 0.37 }), 0, 0.068, 0);
  box(panel, w, 0.059, 0.123, wood, 0, h * 0.695, 0);
  for (const u of [-1, 1]) {
    const wing = at(u * w * 0.5, 0, 0, u * 0.251, panel);
    box(wing, 0.313, h, 0.056, tone, u * 0.168, 0, 0.091);
    for (let j = 0; j < 9; j++)
      box(wing, 0.31, 0.044, 0.034, cedar(0x9a5b40), u * 0.169, h * 0.056 + j * h * 0.109, 0.124);
  }
}
function street(a) {
  const g = a.fixed;
  const navy = mat('siding', 0x214553);
  // Darkroom, lobby with transom, and the black wall of the camera.
  masonry(a, (west + 126.14) / 2, south, 126.14 - west, 0.193, 3.474, 0, plum());
  masonry(a, (132 + east) / 2, south, east - 132, 0.193, 3.474, 0, shadow());
  for (const x of [(126.14 + 128.312) * 0.5, (130.165 + 132) * 0.5]) {
    const w = x < 129 ? 2.186 : 1.875;
    masonry(a, x, south, w, 0.179, 0.539, 0, appearance());
    window(g, x, south, w - 0.098, 0.564, 1.693, redwood(), true);
    a.block(x, south, 0.061, 0.246, H + 2.273, H + 0.54);
    a.block(x, south, w, 0.076, H + 2.277, H + 1.741);
  }
  masonry(a, 129.077, south, 5.946, 0.183, 1.247, 2.227, appearance());
  box(g, 22.984, 0.327, 0.091, navy, 130.734, H + 3.08, south + 0.118);
  box(g, 23.217, 0.042, 0.212, gold(), 130.807, H + 3, south + 0.119);
  for (const [x, w] of [
    [122.692, 6.933],
    [137.232, 10.442],
  ]) {
    box(g, w, 3.101, 0.041, mat('siding', 0xc98351), x, H, south + 0.116);
    box(g, w, 0.622, 0.068, navy, x, H, south + 0.167);
  }
  for (const [i, x] of [120.596, 123.709, 133.617, 136.897, 140.362].entries()) {
    window(g, x, south + 0.188, 1.866, 0.933, 1.46, redwood());
    // Closed lower shutters keep sunlight off the plates.
    for (const s of [-1, 1]) {
      box(g, 0.816, 1.242, 0.126, mat('siding', 0x396363), x + s * 0.438, H + 1.021, south + 0.248);
      for (const y of [1.133, 2.092])
        box(g, 0.819, 0.091, 0.051, cedar(0x436962), x + s * 0.438, H + y, south + 0.316);
      beam(
        g,
        [x + s * 0.803, H + 1.201, south + 0.331],
        [x + s * 0.089, H + 2.066, south + 0.331],
        0.071,
        0.042,
        cedar(0x436962),
      );
    }
    if (i !== 0 && i !== 3) {
      box(g, 1.701, 0.221, 0.358, cedar(0xc08a4e), x, H + 0.691, south + 0.362);
      for (const k of [-1, 0, 1])
        object(g, k === 0 ? 'aloe' : 'marigold', x + k * 0.513, H + 0.892, south + 0.364, 0.463, i + k);
    }
  }
  box(g, 2.187, 0.144, 0.226, navy, mid, H + 2.182, south + 0.06);
  for (const x of [126.124, 128.311, 130.171, 131.996]) {
    post(g, x, H, south + 0.158, 2.736, navy, 0.073);
    a.pillar(x, south + 0.133, 0.076, H + 2.774, H);
  }
  const badge = at(mid, H + 2.974, south + 0.231, 0, g);
  box(badge, 6.402, 0.839, 0.166, navy, 0, -0.419, 0);
  plaque(badge, 0, 0, 0.09, 6.281, 0.732, 'THE SUN ROOMS', 0, '#274957', '#fde8b0');
  for (const x of [-2.863, 2.863]) {
    disc(badge, x, 0, 0.104, 0.149, 0.027, gold(), 20);
    for (let j = 0; j < 12; j++) {
      const angle = (PI * j) / 6;
      rod(
        badge,
        [x + 0.171 * sin(angle), 0.171 * cos(angle), 0.121],
        [x + 0.256 * sin(angle), 0.256 * cos(angle), 0.121],
        0.011,
        gold(),
      );
    }
  }
  awning(g, mid, H + 2.439, south + 0.664, 5.912, 1.021, 0, 0xd86243);
  for (const x of [125.379, 132.717]) {
    pot(g, x, H, 37.582, 0.713, 'roses');
    a.pillar(x, 37.582, 0.123, H + 0.425, H);
  }
  plaque(g, 130.818, H + 1.003, 37.174, 1.097, 0.329, 'OPEN', 0, '#367878');
  const key = at(128.241, H, 37.247, 0.016, g);
  box(key, 0.441, 0.506, 0.337, cedar(0xae5539), 0, 0, 0);
  box(key, 0.48, 0.094, 0.389, blue(), 0, 0.492, 0);
  box(key, 0.392, 0.062, 0.051, iron(), 0, 0.301, 0.151);
  plaque(key, 0, 0.174, 0.175, 0.377, 0.163, 'MAIL', 0, '#863524');
  a.block(128.241, 37.247, 0.443, 0.348, H + 0.592, H);
  for (const [x, z, yaw] of [
    [west - 0.127, 33.28, -PI / 2],
    [east + 0.127, 33.29, PI / 2],
  ]) {
    const p = at(x, H, z, yaw, g);
    box(p, 7.273, 3.568, 0.162, mat('siding', 0xc87f50), 0, 0, 0);
    box(p, 7.286, 0.581, 0.211, navy, 0, 0, 0);
    for (const u of [-2.947, 0, 2.947]) {
      box(p, 0.362, 3.423, 0.192, navy, u, 0, 0);
    }
    for (const u of [-1.49, 1.49]) {
      box(p, 2.016, 1.723, 0.142, cream(), u, 0.929, 0.107);
      box(p, 1.834, 1.548, 0.161, mat('siding', 0xad5535), u, 1.012, 0.132);
      for (const v of [-0.436, 0.436]) box(p, 0.782, 1.479, 0.171, redwood(), u + v, 1.037, 0.134);
      for (const v of [1.193, 2.207]) box(p, 1.776, 0.088, 0.063, cedar(0x804837), u, v, 0.247);
    }
  }
}
function walls(a) {
  const g = a.fixed,
    W = east - west,
    D = south - north;
  box(g, W + 0.18, 0.161, D + 0.148, mat('parquet', 0xc5885a), 130.812, H - 0.131, 33.342);
  a.block(130.812, 33.342, W, D, H + 0.03, H, 'deck');
  for (const x of [west, east]) masonry(a, x, 33.341, 0.194, 7.411, 3.489, 0, x === west ? plum() : shadow());
  masonry(a, 122.749, north, 7.113, 0.179, 3.491, 0, plum());
  masonry(a, 137.153, north, 10.589, 0.179, 3.495, 0, shadow());
  masonry(a, 129.081, north, 5.981, 0.181, 0.645, 0, appearance());
  masonry(a, 129.081, north, 5.981, 0.181, 1.023, 2.452, appearance());
  for (const x of [127.688, 130.52]) {
    window(g, x, north, 2.793, 0.694, 1.724, redwood(), true, PI);
    a.block(x, north, 0.05, 0.25, H + 2.424, H + 0.625);
  }
  box(g, W + 0.044, 0.118, 0.062, cream(), 130.799, H + 3.303, north - 0.114);
  for (const x of [119.286, 126.189, 131.961, 142.353]) post(g, x, H, north - 0.121, 3.526, cream(), 0.071);
  for (const x of [121.476, 124.073]) window(g, x, north - 0.163, 1.819, 1.095, 1.426, indigo(), false, PI);
  for (const [z, d] of [
    [30.933, 2.48],
    [35.542, 2.932],
  ])
    masonry(a, 126.201, z, 0.173, d, 3.462, 0, plum());
  masonry(a, 126.201, 33.114, 0.181, 2.003, 1.53, 1.933, plum());
  door(a, 126.201, 33.121, 1.928, plum());
  for (const [z, d] of [
    [29.956, 0.533],
    [32.771, 3.676],
    [36.645, 0.715],
  ])
    masonry(a, 131.962, z, 0.174, d, 3.496, 0, shadow());
  masonry(a, 131.962, 30.571, 0.176, 0.76, 3.269, 0.214, shadow());
  masonry(a, 131.962, 35.441, 0.176, 1.731, 1.572, 1.923, shadow());
  door(a, 131.962, 35.459, 1.746, shadow());
  // Little dark entrance. Daylight passes over the rat's head.
  box(g, 1.254, 0.081, 0.77, mat('oak', 0xa7754f), 132.209, H + 0.201, 30.579);
  a.block(132.209, 30.579, 1.256, 0.77, H + 0.281, H + 0.201);
  for (const v of [30.214, 30.937]) {
    box(g, 1.253, 0.204, 0.046, blue(), 132.211, H, v);
    a.block(132.211, v, 1.253, 0.046, H + 0.204, H);
  }
  for (const [x, z, w, d, m] of [
    [122.67, 33.289, 6.769, 7, mat('slate', 0x90736b)],
    [137.227, 33.273, 10.279, 6.947, mat('oak', 0xa48576)],
  ]) {
    box(g, w, 0.015, d, m, x, H + 0.021, z);
  }
  for (const x of [125.998]) {
    box(g, 0.044, 0.151, 1.993, redwood(), x, H, 30.9);
    box(g, 0.048, 0.144, 2.614, redwood(), x, H, 35.701);
  }
  box(g, 23.519, 0.121, 7.556, mat('siding', 0xe1b876), 130.816, canopy - 0.126, 33.319);
  a.block(130.816, 33.319, 23.514, 7.521, canopy + 0.052, canopy - 0.126);
  for (let j = 0; j < 8; j++) {
    const x = 119.553 + 3.216 * j;
    box(g, 0.154, 0.234, 7.198, mat('oak', 0x82533b), x, canopy - 0.345, 33.347);
  }
  for (const [x, w, m] of [
    [122.763, 7.771, 0x8f4836],
    [137.285, 10.953, 0x844f3c],
  ])
    roof(g, x, canopy, 33.334, w, 7.854, 1.42, m, 0xe9cd99);
  roof(g, 129.106, canopy + 0.538, 33.33, 6.858, 8.335, 1.979, 0x3e6b71, 0xf6dcab, true);
  const transom = at(129.109, canopy, 37.101, 0, g);
  box(transom, 6.521, 0.643, 7.768, mat('siding', 0xe5c189), 0, 0, -3.778);
  for (const s of [-1, 1]) {
    const side = at(0, 0.526, s === 1 ? 0.15 : -7.694, s === 1 ? 0 : PI, transom);
    panel(
      side,
      flat(0xffe5b2, { side: T.DoubleSide }),
      [-3.307, 0, 0.079],
      [3.308, 0, 0.079],
      [0.004, 1.972, 0.079],
      [-0.004, 1.972, 0.079],
    );
    ring(side, 0, 0.724, 0.128, 0.427, 0.046, gold());
    disc(side, 0, 0.721, 0.099, 0.423, 0.033, blue());
    for (let i = 0; i < 15; i++) {
      const t = (2 * PI * i) / 15;
      rod(
        side,
        [0.461 * sin(t), 0.724 + 0.461 * cos(t), 0.11],
        [0.64 * sin(t), 0.724 + 0.64 * cos(t), 0.11],
        0.021,
        gold(),
      );
    }
    disc(side, 0, 0.724, 0.144, 0.251, 0.051, brass());
  }
  flag(a, 129.189, canopy + 4.15, 33.254, 1.467, '#bf482f');
  cyl(g, 0.033, 0.054, 1.643, brass(), 129.189, canopy + 2.551, 33.254);
}
function ceilingLight(a, x, z, tint, gain, drop = 1.09) {
  const g = a.fixed;
  const h = canopy - drop;
  const bulb = flat(tint, { emissive: tint, emissiveIntensity: 1.153 });
  cyl(g, 0.013, 0.011, drop, iron(), x, h, z, 7);
  turned(
    g,
    x,
    h,
    z,
    [
      [0.361, 0],
      [0.375, 0.066],
      [0.334, 0.084],
      [0.121, 0.229],
      [0.111, 0.284],
      [0.093, 0.339],
      [0.013, 0.347],
    ],
    blue(),
    16,
  );
  cyl(g, 0.357, 0.357, 0.02, brass(), x, h - 0.017, z, 16);
  egg(g, x, h - 0.044, z, 0.164, 0.081, 0.164, bulb, 14);
  haze(a.live, x, h - 0.108, z, 0.911, tint, 0.211);
  a.lamp(x, h - 0.127, z, tint, gain, 5.511);
}
function gallery(a) {
  const g = a.fixed;
  for (const [x, z] of [
    [128.831, 31.621],
    [129.622, 35.074],
  ])
    ceilingLight(a, x, z, 0xffde91, 3.721);
  for (const [x, z] of [
    [121.276, 31.737],
    [124.629, 34.863],
  ])
    ceilingLight(a, x, z, 0xff5444, 4.23, 1.371);
  for (const [x, z] of [
    [134.471, 32.554],
    [140.415, 32.736],
  ])
    ceilingLight(a, x, z, 0xf9bd6a, 5.327, 0.793);
  box(g, 3.404, 0.017, 4.155, mat('plaid', 0xa8492e), 129.011, H + 0.032, 33.011);
  for (const u of [-1, 1]) {
    box(g, 0.066, 0.018, 4.161, cream(), 129.011 + u * 1.58, H + 0.033, 33.011);
    box(g, 3.364, 0.018, 0.043, cream(), 129.011, H + 0.033, 33.011 + u * 1.967);
  }
  const stand = at(129.111, H + 0.051, 32.622, 0, g);
  cyl(stand, 0.465, 0.596, 0.063, iron(), 0, 0, 0, 17);
  cyl(stand, 0.129, 0.217, 0.363, cedar(0x6c4b39), 0, 0.051, 0, 14);
  box(stand, 1.465, 0.062, 0.901, mat('woodtable', 0xd0a877), 0, 0.407, 0);
  a.block(129.111, 32.622, 1.44, 0.9, H + 0.527, H);
  object(stand, 'mug', -0.439, 0.472, -0.148, 0.226, 0.331);
  object(stand, 'book', 0.478, 0.478, 0.107, 0.351, 0.321, 'w');
  const item = at(0.017, 0.478, 0.039, -0.073, stand);
  box(item, 0.489, 0.036, 0.226, cedar(0x693846), 0, 0, 0);
  laid(item, 0, 0.039, 0, 0.467, 0.181, firstPrint());
  shade(g, 129.111, H + 0.052, 32.625, 2.224, 1.781);
  for (const [i, [x, z, w, yaw]] of [
    [126.872, 30.601, 1.161, 0.476],
    [126.795, 35.873, 1.036, 2.126],
  ].entries()) {
    object(g, i ? 'lounge_chair' : 'armchair', x, H + 0.04, z, w, yaw, 'w');
    a.block(x, z, 0.89, 0.813, H + 0.746, H);
    shade(g, x, H + 0.043, z, 1.322, 1.616);
  }
  for (const [i, [x, z, size]] of [
    [127.076, 34.807, 1.243],
    [130.937, 30.112, 0.943],
  ].entries()) {
    pot(g, x, H + 0.039, z, size, i ? 'aloe' : 'marigold');
    a.pillar(x, z, 0.223, H + 0.67, H);
  }
  object(g, 'bookcase', 131.49, H + 0.037, 33.282, 1.642, -PI / 2, 'w');
  a.block(131.472, 33.28, 0.639, 1.547, H + 2.312, H);
  for (const [x, z, yaw, text] of [
    [126.056, 33.124, PI * 0.5, 'THE RED ROOM'],
    [131.811, 35.418, -PI * 0.5, 'THE GREAT CAMERA'],
  ])
    plaque(g, x, H + 2.262, z, 1.794, 0.334, text, yaw, '#4f302d');
  plaque(g, 131.846, H + 0.727, 30.613, 0.885, 0.283, 'DELIVERIES', -PI * 0.5, '#3a5358');
}
function platform(a) {
  const g = a.fixed;
  box(g, 10.141, 0.15, 1.383, mat('oak', 0x964a32), 137.116, H - 0.052, 36.126);
  a.block(137.116, 36.126, 10.141, 1.382, H + 0.098, H, 'landing');
  for (const x of [133.018, 134.498, 136.592, 138.126, 139.776, 141.136]) {
    post(g, x, H, 36.707, 3.411, cedar(0x744733), 0.068);
    a.pillar(x, 36.703, 0.08, H + 3.227, H);
  }
  for (const x of [133.479, 135.716, 138.846, 140.724]) {
    box(g, 0.923, 1.677, 0.086, mat('linen', 0x6c3142), x, H + 1.046, 36.792);
    for (let j = 0; j < 7; j++)
      cyl(g, 0.073, 0.079, 1.6, mat('sail', j % 2 ? 0x6a2738 : 0x6c3142), x + (j - 3) * 0.142, H + 1.11, 36.74);
    rod(g, [x - 0.644, H + 2.812, 36.663], [x + 0.638, H + 2.812, 36.663], 0.023, brass());
  }
  for (const x of [132.439, 141.864])
    for (const z of [30.941, 35.401]) {
      if (x < 135) continue;
      pot(g, x, H + 0.046, z, 0.494, 'aloe');
    }
  a.block(128.339, 35.877, 0.469, 0.147, H + 0.63, H);
  const sign = at(128.339, H + 0.519, 35.877, -0.113, g);
  box(sign, 0.494, 0.276, 0.062, cedar(0xb47547), 0, -0.14, 0);
  plaque(sign, 0, 0, 0.034, 0.473, 0.242, 'IRIS', 0, '#234750');
  for (const s of [-1, 1]) box(sign, 0.035, 0.448, 0.051, blue(), s * 0.202, -0.464, 0);
}
export function sunRooms(a) {
  walls(a);
  street(a);
  gallery(a);
  platform(a);
}
