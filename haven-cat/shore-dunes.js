import {
  T,
  at,
  flat,
  box,
  mat,
  cyl,
  mesh,
  rod,
  egg,
  disc,
  brass,
  iron,
  line,
  white,
  blue,
  cedar,
  boards,
  object,
  plaque,
  join,
  dice,
  ring,
  preserver,
  coil,
} from './shore-art.js';
import { flag, bench, roof, beamwork, lamps, barrel, crate, pot } from './shore-joinery.js';
import { skiff } from './shore-sail.js';
import { cypress, rushes } from './shore-hills.js';
import { sand } from './shore-coast.js';

const { PI, sin, cos } = Math;
export const stage = 3.623,
  stall = 2.727;
function deck(a) {
  const g = a.fixed;
  // Whale Point. The hut is open on the seaward side. The old upper
  // landing looks down on what is left of the ferry company's pier.
  const h = stage;
  box(g, 8.71, 0.292, 4.853, boards(), 44, h - 0.292, 35.173);
  a.block(44, 35.173, 8.714, 4.854, h, h - 0.291, 'landing');
  for (const u of [39.981, 44, 48.052]) {
    for (const v of [32.975, 37.451]) {
      box(g, 0.225, h, 0.252, mat('bark', 0xa88764), u, 0, v);
      a.block(u, v, 0.232, 0.254, h, 0);
    }
  }
  for (let i = 0; i < 9; i++) {
    const y = h - (i + 1) * 0.106;
    const z = 37.705 + 0.21 * i;
    box(g, 2.776, 0.149, 0.215, cedar(), 44, y - 0.149, z);
    a.block(44, z, 2.784, 0.223, y, 0, 'stair');
  }
  for (const s of [-1, 1]) {
    const u = 44 + s * 1.473;
    const x = 44 + s * 4.135;
    for (const [z, y] of [
      [37.487, h],
      [39.45, h - 0.942],
    ]) {
      box(g, 0.101, 0.812, 0.107, blue(), u, y, z);
      a.block(u, z, 0.118, 0.112, y + 0.814, y);
    }
    rod(g, [u, h + 0.79, 37.492], [u, h - 0.148, 39.454], 0.044, blue());
    for (const z of [33.004, 35.18, 37.413]) {
      cyl(g, 0.063, 0.094, 0.792, blue(), x, h, z);
      a.pillar(x, z, 0.083, h + 0.793, h);
    }
    rod(g, [x, h + 0.744, 33.014], [x, h + 0.744, 37.449], 0.046, blue());
    rod(g, [x, h + 0.744, 37.45], [u, h + 0.744, 37.45], 0.046, blue());
    a.block(x, 35.202, 0.092, 4.416, h + 0.778, h + 0.691);
    a.block((u + x) / 2, 37.45, 2.612, 0.092, h + 0.778, h + 0.691);
  }
  for (const u of [41.232, 46.831]) bench(a, u, h, 36.593, PI);
  // A salvaged telescope. Its sight is deliberately off to one side.
  const x = 40.812,
    z = 33.518;
  const eye = at(x, h, z, 0.314, g);
  cyl(eye, 0.147, 0.304, 0.106, iron(), 0, 0, 0);
  cyl(eye, 0.074, 0.115, 0.944, blue(), 0, 0.106, 0);
  egg(eye, 0, 0.96, 0, 0.118, 0.128, 0.143, brass());
  const tube = at(0, 1.064, 0, 0, eye);
  tube.rotation.x = -0.116;
  rod(tube, [0, 0, -0.462], [0, 0, 0.332], 0.106, brass());
  rod(tube, [0, 0, 0.322], [0, 0, 0.431], 0.062, iron());
  ring(tube, 0, 0, -0.439, 0.113, 0.019, iron());
  a.pillar(x, z, 0.179, h + 1.212, h);
  plaque(g, 44, h - 0.108, 37.601, 1.74, 0.259, 'WHALE POINT', 0, '#295767');
  for (const s of [-1, 1]) flag(a, 44 + s * 4.135, h + 2.161, 33.016, 0.742, '#1f6571');
  for (const u of [39.865, 48.135]) cyl(g, 0.036, 0.044, 1.462, brass(), u, h + 0.762, 33.019, 7);
}
function fishing(a) {
  const g = a.fixed;
  // The two white signs on the ruined ferry landing are set at different
  // distances. Leave a gap in the roofline where the two paintings meet.
  for (const [x, z, h, w] of [
    [42.026, 20.822, 1.801, 4.383],
    [43.82, 11.114, 1.843, 5.994],
  ]) {
    box(g, w, 0.18, 2.886, mat('deck', 0x9f886c), x, h - 0.181, z);
    // At high water a whisker of clearance used to catch a swimmer
    // underneath the lip. Timber stringers give her a purchase all round.
    for (const d of [-1, 1]) {
      box(g, w, 0.259, 0.167, mat('bark', 0x705441), x, h - 0.434, z + d * 1.335);
      box(g, 0.167, 0.259, 2.548, mat('bark', 0x705441), x + d * (w * 0.5 - 0.109), h - 0.434, z);
    }
    a.block(x, z, w, 2.893, h, h - 0.434, 'walk');
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const u = x + s * (w * 0.5 - 0.266),
          v = z + 1.242 * k;
        const r = maxHeight(h + 1.263, 0.573 + 1.427 * sin(k * x + v));
        cyl(g, 0.11, 0.158, r, mat('bark', 0x88654a), u, 0, v);
        cyl(g, 0.125, 0.13, 0.077, iron(), u, r - 0.135, v);
        a.pillar(u, v, 0.145, r);
      }
    for (let i = 0; i < 4; i++) {
      const u = x - 0.953 + 0.9 * i;
      cyl(g, 0.143, 0.174, h * 0.721, mat('bark', 0x795d43), u, 0, z + 3.41);
      a.pillar(u, z + 3.41, 0.159, h * 0.721);
    }
  }
  function maxHeight(h, d) {
    return h - 0.683 + 0.366 * d;
  }
  const wreck = at(39.034, 0.388, 15.863, -0.48, g);
  const p = skiff(wreck, 0, 0, 0, 0.291, 0xad5640);
  p.scale.setScalar(1.793);
  p.rotation.z = -0.411;
  a.block(39.023, 15.89, 1.863, 3.717, 0.845, 0, 'walk');
  for (const [u, v, y] of [
    [40.532, 20.904, 1.8],
    [45.006, 10.483, 1.842],
  ]) {
    barrel(g, u, y, v, 0.614);
    a.pillar(u, v, 0.18, y + 0.61, y);
  }
  preserver(g, 43.983, 2.036, 22.248, 0.27);
  // A beachside red-and-white punt. Its long oars lean against the hull.
  const boat = skiff(g, 51.224, sand(51.224, 30.74) + 0.127, 30.74, 0.954, 0xb23a2b);
  boat.rotation.z = 0.232;
  boat.rotation.x = -0.161;
  a.block(51.221, 30.722, 1.886, 1.367, 2.797, 2.19);
  coil(g, 52.317, sand(52.317, 31.375) + 0.036, 31.375);
}
function kiosk(a) {
  const g = a.fixed,
    y = stall;
  box(g, 6.201, 0.387, 5.651, mat('stone', 0xb4a582), 18.873, y - 0.435, 31.716);
  box(g, 6.207, 0.081, 5.651, boards(), 18.873, y - 0.08, 31.716);
  a.block(18.873, 31.716, 6.207, 5.651, y, 0, 'landing');
  for (let i = 0; i < 3; i++) {
    const u = 15.656 - 0.237 * i;
    const h = y - 0.1 * (i + 1);
    box(g, 0.251, 0.213, 2.244, cedar(), u, h - 0.216, 31.726);
    a.block(u, 31.726, 0.242, 2.249, h, 0, 'stair');
  }
  // The rat-sized ticket window runs along the front of the tea counter.
  const cx = 19.116,
    cz = 30.169;
  box(g, 3.717, 0.136, 1.312, cedar(0xab6d42), cx, y + 0.172, cz);
  a.block(cx, cz, 3.722, 1.319, y + 0.311, y + 0.172);
  box(g, 0.091, 0.754, 1.328, blue(), cx - 1.789, y, cz);
  box(g, 0.091, 0.754, 1.328, blue(), cx + 1.789, y, cz);
  for (const u of [cx - 1.789, cx + 1.789]) a.block(u, cz, 0.099, 1.34, y + 0.769, y);
  box(g, 3.697, 0.444, 1.273, mat('siding', 0xe9c690), cx, y + 0.309, cz);
  box(g, 3.901, 0.054, 1.396, white(), cx, y + 0.75, cz);
  a.block(cx, cz, 3.743, 1.34, y + 0.801, y + 0.301);
  plaque(g, cx, y + 0.517, cz + 0.642, 1.76, 0.288, 'TERMINUS TEA', 0, '#344d58');
  object(g, 'kettle', 18.27, y + 0.814, 30.14, 0.347, 1.603);
  for (const u of [19.801, 20.116]) object(g, 'mug', u, y + 0.812, 30.518, 0.173, u);
  beamwork(g, 18.908, y, 31.811, 5.762, 5.155, 2.828, white());
  roof(g, 18.908, y + 2.809, 31.811, 6.439, 5.87, 1.083, 0x965335);
  a.block(18.908, 31.811, 6.264, 5.581, y + 3.785, y + 2.842);
  for (const s of [-1, 1]) for (const v of [29.235, 34.384]) a.pillar(18.908 + s * 2.881, v, 0.095, y + 2.861, y);
  bench(a, 21.191, y, 32.73, -PI * 0.5);
  pot(g, 16.428, y, 33.641, 1.05, 'marigold');
  crate(g, 17.343, y, 33.873, 0.431, 0.36, 0.491, 0.25);
  a.block(17.343, 33.873, 0.432, 0.49, y + 0.361, y);
}
function huts(a) {
  const g = a.fixed;
  for (let i = 0; i < 4; i++) {
    const x = 53.495 + 3.262 * i,
      z = 34.004 + 0.262 * cos(2.312 * i);
    const tint = [0xad543c, 0x4c8582, 0xcd964a, 0x667692][i];
    const p = at(x, 2.724, z, 0, g);
    box(p, 2.671, 0.427, 2.887, mat('stone', 0xb7a184), 0, -0.427, 0);
    box(p, 2.631, 2.3, 2.753, mat('siding', tint), 0, 0, 0);
    roof(p, 0, 2.256, 0, 2.98, 3.117, 0.891, 0x874535, 0xf0d8bc, true);
    for (let j = 0; j < 10; j++)
      box(p, 2.59 - 0.25 * j, 0.084, 0.126, mat('siding', tint), 0, 2.248 + 0.082 * j, 1.304);
    for (const s of [-1, 1]) {
      box(p, 0.099, 2.27, 0.117, white(), 1.266 * s, 0, 1.362);
      box(p, 0.111, 1.98, 0.073, white(), 0.566 * s, 0, 1.394);
    }
    box(p, 1.061, 1.917, 0.083, white(), 0, 0, 1.41);
    disc(p, 0, 1.45, 1.457, 0.267, 0.038, blue(), 24);
    ring(p, 0, 1.45, 1.49, 0.248, 0.026, brass());
    egg(p, 0.386, 0.838, 1.471, 0.054, 0.054, 0.054, brass());
    plaque(p, 0, 0.862, 1.458, 0.362, 0.231, '0' + (i + 1), 0, '#1d5866');
    for (let j = 0; j < 3; j++) {
      const y = 0.118 - 0.086 * j;
      box(p, 1.43, 0.108, 0.242, cedar(), 0, y - 0.117, 1.565 + 0.229 * j);
      a.block(x, z + 1.565 + 0.229 * j, 1.431, 0.247, 2.724 + y - 0.009, 2.355, 'stair');
    }
    a.block(x, z, 2.681, 2.809, 5.996, 2.12, 'wall');
    if (i % 2 === 0) preserver(p, 1.041, 1.41, 1.449, 0.292);
    else pot(p, -1.017, -0.095, 1.734, 0.689, 'marigold');
  }
}
function kites(a) {
  const g = a.fixed;
  for (const [i, [x, z, k, dir]] of [
    [30.021, 31.671, 1.3, 0.83],
    [31.17, 33.592, 1, 0.991],
    [34.475, 32.347, 0.91, 1.13],
  ].entries()) {
    const h = sand(x, z) + 0.009;
    const stake = at(x, h, z, 0.238, g);
    cyl(stake, 0.066, 0.092, 0.447, cedar(), 0, 0, 0, 9);
    for (let j = 0; j < 5; j++) ring(stake, 0, 0.213 + j * 0.022, 0, 0.09, 0.019, line(), true);
    a.pillar(x, z, 0.087, h + 0.443, h);
    const pivot = at(x, h + 0.316, z, 0, a.live);
    pivot.rotation.order = 'YXZ';
    const length = 10.76 + 3.413 * i;
    const body = at(0, length, 0, 0, pivot);
    body.rotation.x = 0.614;
    body.scale.setScalar(k);
    rod(pivot, [0, 0, 0], [0, length, 0], 0.005, flat(0xeedcb5));
    const colors = [0xb63d29, 0xd89b31, 0x1d7c7f];
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute([0, 0.912, 0, -0.706, 0, 0, 0, 0, 0.24, 0.706, 0, 0, 0, -1.167, 0], 3),
    );
    geometry.setIndex([0, 1, 2, 1, 2, 4, 2, 3, 4, 2, 3, 0]);
    geometry.computeVertexNormals();
    mesh(body, geometry, flat(colors[i], { side: T.DoubleSide }));
    for (const s of [-1, 1]) {
      rod(body, [0, 0.897, 0.019], [0.711 * s, 0, 0.029], 0.017, white());
      rod(body, [0.711 * s, 0, 0.019], [0, -1.157, 0.027], 0.013, white());
      rod(body, [0.711 * s, 0, 0], [0, 0, 0.267], 0.013, white());
    }
    for (let i = 0; i < 8; i++) {
      const b = at(0.217 * sin(i * 0.828), -1.15 - i * 0.251, 0, 0, body);
      rod(b, [0, 0, 0], [0.217 * (sin((i + 1) * 0.828) - sin(i * 0.828)), -0.251, 0], 0.008, white());
      if (i % 2 === 1)
        box(b, 0.192, 0.071, 0.016, flat([0xd3b377, 0xe4e2c6, 0xb3462c][i % 3]), 0, 0, 0).rotation.z =
          0.291 * cos(i);
    }
    join(pivot);
    a.on((dt, t) => {
      pivot.rotation.y = -dir - 0.218 * cos(t * 0.354 + i * 1.676);
      pivot.rotation.x = -0.767 - 0.116 * sin(t * 0.564 + i * 2.341);
      pivot.rotation.z = 0.082 * sin(t * 0.817 + i);
    });
  }
}
export function dunes(a) {
  const r = dice(987);
  for (const [x, z, h] of [
    [6, 31, 5.142],
    [13.61, 37.813, 5.797],
    [25.93, 34.931, 5.92],
    [27.03, 37.001, 4.13],
    [38.87, 38.904, 4.55],
    [47.42, 43.87, 7.715],
  ])
    cypress(a, x, z, h);
  for (let i = 0; i < 130; i++) {
    const x = 3 + r() * 65,
      z = 32.516 + 6.06 * r();
    if ((x > 14 && x < 22) || (x > 39 && x < 49) || (x > 51 && x < 65 && z > 32.4 && z < 36.4)) continue;
    const h = sand(x, z);
    rushes(a, x, z, 0.223 + 0.243 * r(), 5 + Math.round(5 * r()), h, r() > 0.43);
    if (i % 3 === 0) object(a.fixed, 'leaves', x, h - 0.107, z, 0.306 + r() * 0.427, r() * 6);
    if (i % 13 === 1) object(a.fixed, 'marigold', x, h - 0.057, z, 0.344 + r() * 0.362, r() * 6);
  }
  for (const [x, z] of [
    [5.81, 35.17],
    [11.751, 39.62],
    [26.323, 39.869],
    [36.83, 40.22],
    [48.128, 37.536],
  ])
    lamps(a, x, sand(x, z), z, 2.328);
  for (const [x, z] of [
    [16.343, 39.437],
    [23.977, 39.378],
    [33.264, 40.619],
  ])
    bench(a, x, sand(x, z), z, PI);
  deck(a);
  fishing(a);
  kiosk(a);
  huts(a);
  kites(a);
}
