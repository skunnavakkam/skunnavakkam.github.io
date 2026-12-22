import {
  T,
  at,
  flat,
  box,
  mat,
  cyl,
  rod,
  arc,
  egg,
  brass,
  iron,
  timber,
  line,
  ring,
  white,
  blue,
  red,
  boards,
  cedar,
  paint,
  face,
  mesh,
  preserver,
  coil,
  bollard,
  plaque,
  beam,
  slack,
  join,
} from './shore-art.js';
import { roof, beamwork, bulbs, pennants, post, flag, bench, barrel, crate, lamps, pot } from './shore-joinery.js';
import { moor, skiff } from './shore-sail.js';
import { EAST, DECK } from './shore-coast.js';
import { coverWithMesh } from './shapes.js';
const { PI, hypot, atan2 } = Math;
const H = DECK;
export function pile(a, x, z, y = H, h = 0.82, w = 0.155) {
  const p = a.fixed;
  cyl(p, w, w * 1.03, y + h + 0.21, timber(), x, -0.21, z, 12);
  cyl(p, w * 1.03, w * 1.049, 0.594, mat('bark', 0x394642), x, 0.122, z, 12);
  cyl(p, w * 1.038, w * 1.071, 0.069, iron(), x, y + 0.012, z, 12);
  cyl(p, w * 1.04, w * 1.041, 0.043, brass(), x, y + h - 0.088, z, 12);
  cyl(p, w * 0.92, w * 1.062, 0.047, mat('stucco', 0xe5d7af), x, y + h, z, 12);
  a.pillar(x, z, w, y + h + 0.049);
}
function cordrail(a, corners, along = true, r = 0.131) {
  const g = a.fixed;
  let prev;
  for (const [x, z] of corners) {
    pile(a, x, z, H, 0.856, r);
    for (let j = 0; j < 2; j++) ring(g, x, H + 0.631 + j * 0.039, z, r * 1.116, 0.018, line(), true);
    if (prev) {
      const d = hypot(x - prev[0], z - prev[1]);
      slack(g, [prev[0], H + 0.691, prev[1]], [x, H + 0.691, z], 0.121 + d * 0.017, 0.022, line());
      if (along) box(g, 0.101, 0.115, d, cedar(0xa28866), x, H, (z + prev[1]) / 2);
      else box(g, d, 0.115, 0.101, cedar(0xa28866), (x + prev[0]) / 2, H, z);
    }
    prev = [x, z];
  }
}
function planks(a, x0, z0, x1, z1) {
  const g = a.fixed,
    w = x1 - x0,
    d = z1 - z0,
    x = 0.5 * (x1 + x0),
    z = 0.5 * (z1 + z0);
  const m = boards();
  box(g, w, 0.182, d, m, x, H - 0.182, z, 2.51);
  box(g, w - 0.077, 0.173, d - 0.041, mat('deck', 0x856149), x, H - 0.352, z);
  a.block(x, z, w + 0.008, d + 0.008, H, z0 > 24 ? 0 : H - 0.351, 'deck');
  for (const u of [x0 + 0.126, x1 - 0.126]) box(g, 0.278, 0.274, d - 0.024, cedar(0x895839), u, H - 0.514, z);
  for (let v = z0 + 1.1; v < z1 - 0.4; v += 2.693) {
    const wood = mat('oak', 0xa38869);
    if (z0 === 1) {
      box(g, 7.609, 0.171, 0.16, wood, 72.717, H - 0.491, v);
      box(g, 1.051, 0.171, 0.16, wood, 86.55, H - 0.491, v);
    } else box(g, w + 0.184, 0.171, 0.16, wood, x, H - 0.491, v);
  }
  for (const u of [x0 + 0.092, x1 - 0.092]) box(g, 0.124, 0.019, d - 0.024, cedar(0xb1906c), u, H, z);
}
// The boards face both ways. From the end of the pier the westward
// arrows point to the player's right. Approaching the sea they point left.
function finger(g, u, v, y, sign, text, ground, w = 1.722) {
  const m = paint(
    'pier-guide/' + text,
    688,
    126,
    (c, width, h) => {
      c.fillStyle = ground;
      c.fillRect(0, 0, width, h);
      c.strokeStyle = '#f3d899';
      c.lineWidth = 4;
      c.strokeRect(6, 6, width - 12, h - 12);
      c.fillStyle = '#ffefbf';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 84px Alegreya, Georgia, serif';
      c.fillText(text, width * 0.5, h * 0.512, width - 54);
    },
    0.412,
  );
  const wood = flat(0xc49655),
    edge = flat(0xf2d697);
  const arrow = at(u + sign * (w * 0.5 - 0.33), y, v, 0, g);
  const b = w * 0.5,
    h = 0.189;
  const profile = new T.Shape();
  profile.moveTo(-b * sign, -h);
  profile.lineTo(b * sign, -h);
  profile.lineTo((b + 0.293) * sign, 0);
  profile.lineTo(b * sign, h);
  profile.lineTo(-b * sign, h);
  profile.closePath();
  mesh(arrow, new T.ExtrudeGeometry(profile, { depth: 0.05, bevelEnabled: false }), wood, 0, 0, -0.025);
  for (const d of [-1, 1]) {
    face(arrow, 0, 0, d * 0.027, w - 0.024, h * 2 - 0.027, m, d === 1 ? 0 : PI);
    for (const i of [-1, 1]) {
      rod(arrow, [sign * (b + 0.022), 0.118 * i, d * 0.027], [sign * (b + 0.193), 0, d * 0.027], 0.021, edge);
      egg(arrow, sign * (-b + 0.063), i * 0.103, d * 0.029, 0.023, 0.023, 0.016, brass(), 6);
    }
  }
}
function gate(a, x, z) {
  const g = a.fixed;
  const m = blue();
  for (const s of [-1, 1]) {
    const u = x + s * 2.34;
    const c = post(g, u, H, z, 3.193, m, 0.141);
    cyl(c, 0.198, 0.243, 0.283, white(), 0, 0.026, 0, 12);
    cyl(c, 0.19, 0.19, 0.132, white(), 0, 2.922, 0, 12);
    cyl(c, 0.21, 0.21, 0.046, brass(), 0, 2.866, 0);
    rod(c, [0, 3.17, 0], [0, 4.53, 0], 0.023, brass());
    egg(c, 0, 4.54, 0, 0.057, 0.079, 0.057, brass());
    flag(a, u, H + 4.493, z, 0.781, s > 0 ? '#d44b30' : '#2b6871');
    a.pillar(u, z, 0.182, H + 3.22, H);
    for (const v of [1.842, 2.277])
      beam(g, [u, H + v, z - 0.068], [u + s * 0.289, H + v, z - 0.068], 0.041, 0.041, brass());
    finger(g, u + s * 0.588, z - 0.068, H + 1.842, s, s > 0 ? 'Tea Garden' : 'Rock Pools', '#1b534f');
    finger(g, u + s * 0.588, z - 0.068, H + 2.277, s, s > 0 ? 'Sun Rooms' : 'Whale Point', '#7d371e');
    for (const o of [-1, 1]) {
      beam(g, [u, H + 1.88, z + o * 0.048], [u - s * 0.996, H + 2.874, z + o * 0.048], 0.064, 0.076, m);
    }
  }
  arc(
    g,
    [
      [x - 2.536, H + 3.082, z],
      [x - 1.49, H + 3.438, z],
      [x, H + 3.567, z],
      [x + 1.49, H + 3.438, z],
      [x + 2.536, H + 3.082, z],
    ],
    0.061,
    m,
    32,
  );
  box(g, 4.779, 0.143, 0.224, m, x, H + 2.81, z);
  box(g, 3.22, 0.566, 0.248, red(), x, H + 2.72, z);
  for (const side of [-1, 1])
    plaque(g, x, H + 3.003, z + side * 0.127, 3.148, 0.514, 'APRICOT PIER', side === 1 ? 0 : PI, '#aa432c');
  egg(g, x, H + 3.431, z, 0.18, 0.187, 0.164, brass());
  for (const s of [-1, 1]) {
    const q = at(x + 0.111 * s, H + 3.571, z, 0, g);
    egg(q, 0, 0, 0, 0.116, 0.054, 0.061, blue()).rotation.z = s * 0.54;
  }
  preserver(g, x - 2.34, H + 1.19, z + 0.228, 0.368);
}
function pavilion(a, x, z, left) {
  const g = a.fixed;
  const postMat = white();
  beamwork(g, x, H, z, 3.19, 7.51, 2.71, postMat, 0.114);
  for (const u of [-1, 1]) for (const v of [-1, 1]) a.pillar(x + u * 1.595, z + v * 3.755, 0.133, H + 2.81, H);
  roof(g, x, H + 2.71, z, 4.016, 8.221, 0.871, left ? 0xa94f32 : 0x417576, 0xf3daa9, true);
  box(g, 3.314, 0.141, 7.61, mat('siding', 0xe6d6b6), x, H + 2.512, z);
  a.block(x, z, 3.667, 7.917, H + 2.793, H + 2.51);
  for (const s of [-1, 1]) {
    post(g, x + 1.596 * s, H, z, 2.6, postMat, 0.101);
    a.pillar(x + 1.596 * s, z, 0.114, H + 2.72, H);
  }
  const outside = left ? -1 : 1,
    u = x + outside * 1.595;
  for (const s of [-1, 1]) {
    const v = z + s * 1.878;
    box(g, 0.135, 0.125, 3.74, blue(), u, H + 0.832, v);
    a.block(u, v, 0.137, 3.85, H + 0.956, H + 0.785);
    for (let i = 0; i < 9; i++) box(g, 0.062, 0.86, 0.052, postMat, u, H + 0.012, v + 0.36 * (i - 4));
    a.block(u, v, 0.051, 3.751, H + 0.84, H);
  }
  if (left) {
    bench(a, x - 0.647, H, z + 1.938, PI * 0.5);
    pot(g, x - 0.88, H, z - 2.893, 0.917, 'aloe');
  } else {
    bench(a, x + 0.64, H, z - 1.94, -PI * 0.5);
    pot(g, x + 0.791, H, z + 2.959, 1.17, 'marigold');
  }
  const c = at(x, H + 2.5, z, 0, g);
  cyl(c, 0.019, 0.019, 0.33, iron(), 0, -0.327, 0);
  cyl(c, 0.065, 0.248, 0.126, blue(), 0, -0.432, 0);
  egg(c, 0, -0.447, 0, 0.116, 0.108, 0.116, flat(0xffedc8));
}
function pontoon(a) {
  const wet = at(0, 0, 0, 0, a.live);
  const u = 62.1,
    v = 13.983,
    w = 3.8,
    d = 11.631;
  const platform = a.block(u, v, w, d, 0.64, 0.302, 'berth');
  platform.envelope = { bot: 0.335, top: 1.904 };
  const barriers = [];
  box(wet, w, 0.136, d, boards(), u, -0.136, v, 2.092);
  box(wet, w - 0.114, 0.268, d - 0.13, mat('rubber', 0x414e53), u, -0.39, v);
  for (const z of [8.4, 10.7, 16.1, 19.6])
    for (const x of [60.37, 63.781]) {
      if (x > 63 && z > 19) continue;
      bollard(wet, x, 0, z, 0.246);
      barriers.push(a.pillar(x, z, 0.084, 0.921, 0.572));
    }
  for (const x of [60.045, 64.133])
    for (const z of [8.76, 14.876]) {
      pile(a, x, z, 1.871, 0.435, 0.106);
      ring(wet, x, 0.036, z, 0.177, 0.023, brass(), true);
    }
  preserver(wet, 60.068, -0.036, 13.416, 0.222, -PI * 0.5);
  coil(wet, 60.833, 0, 15.337);

  const boat = skiff(a.live, 64.757, 1, 12.146, PI - 0.142, 0xc35436);
  moor(a, boat, 0.635, 0.028);
  for (const [x, z] of [[64.771, 12.137]]) {
    const b = a.block(x, z, 0.907, 2.13, 2, 0);
    barriers.push(b);
    b.boat = true;
  }
  const bridge = at(64, 1, 18.5, 0, a.live);
  const span = 6.33;
  box(bridge, span, 0.116, 1.669, cedar(0xd9b47e), span / 2, -0.119, 0, 1.23);
  for (const s of [-1, 1]) {
    box(bridge, span, 0.116, 0.116, blue(), span / 2, -0.026, s * 0.779);
    for (let i = 0; i < 4; i++)
      rod(bridge, [0.092 + 2 * i, 0, 0.778 * s], [0.092 + 2 * i, 0.784, 0.778 * s], 0.019, iron());
    rod(bridge, [0.092, 0.753, s * 0.778], [6.112, 0.753, s * 0.778], 0.024, iron());
  }
  for (let i = 0; i < 19; i++) box(bridge, 0.071, 0.023, 1.471, cedar(0x9e754e), 0.23 + i * 0.323, 0, 0);
  const path = a.block(67.135, 18.5, 6.309, 1.656, H, 0.373, 'walk');
  path.underside = 0.127;
  join(wet);
  join(bridge);
  let last;
  a.on((dt, t, reset) => {
    const h = a.level.value + 0.224;
    if (!reset && last === h) return;
    last = h;
    wet.position.y = h;
    platform.top = h;
    platform.bot = h - 0.385;
    for (const c of barriers) {
      c.top = h + (c.boat ? 0.105 : 0.229);
      c.bot = c.boat ? 0 : h;
    }
    bridge.position.y = h;
    bridge.rotation.z = atan2(H - h, span);
    bridge.scale.x = hypot(span, H - h) / span;
    const x = 64 + EAST;
    coverWithMesh(
      path,
      [x - 0.02, h, 17.67, x + span, H, 17.67, x - 0.02, h, 19.33, x + span, H, 19.33],
      [0, 1, 2, 1, 2, 3],
    );
  });
}
function under(a) {
  const g = a.fixed;
  // The old gangway survives on the underside of the pier. At low water
  // the tide steps lead up to a crawlspace between the cross members.
  for (const [x, z, w, d, y] of [
    [72.2, 21.82, 2.128, 1.11, 0.949],
    [74.282, 20.97, 2.03, 1.71, 1.158],
    [76.2, 20.47, 1.85, 0.951, 1.355],
    [77.976, 19.41, 1.851, 3.22, 1.549],
    [77.974, 15.48, 1.738, 4.676, 1.67],
    [78, 11.14, 1.775, 4.15, 1.718],
    [80.439, 9.546, 3.294, 1.1, 1.816],
    [83.367, 9.543, 2.633, 1.115, 1.93],
  ]) {
    box(g, w, 0.111, d, mat('deck', 0xbb9779), x, y - 0.111, z, 1.3);
    a.block(x, z, w + 0.03, d + 0.03, y, y - 0.123, 'walk');
    for (const u of [-1, 1]) cyl(g, 0.069, 0.079, y - 0.096, timber(), x + u * (w * 0.5 - 0.142), 0.002, z);
    if (y > 1.55) {
      const n = a.lamp(x, y + 0.196, z, 0xffdc90, 0.297, 1.69);
      n.intensity = 0.476;
      const u = w > d ? x : x + 0.627,
        v = w > d ? z + 0.473 : z,
        b = H - 0.411;
      cyl(g, 0.058, 0.063, 0.067, iron(), u, b, v);
      egg(g, u, b - 0.027, v, 0.05, 0.043, 0.05, flat(0xffe1a6, { emissive: 0xff9e35 }));
      cyl(g, 0.026, 0.045, 0.021, brass(), u, b - 0.082, v);
    }
  }
  for (const z of [10.336, 12.217]) {
    box(g, 3.64, 0.261, 0.149, cedar(0x865131), 78, 1.914, z);
    a.block(78, z, 3.64, 0.149, 2.183, 1.914);
    for (const side of [-1, 1]) box(g, 0.168, 1.916, 0.156, iron(), 78 + side * 1.33, 0, z);
  }
  const south = at(71.784, 1.268, 21.571, 0, g);
  for (const k of [-1, 1]) box(south, 0.043, 0.576, 0.041, cedar(), k * 0.392, -0.318, 0);
  box(south, 1.029, 0.221, 0.054, blue(), 0, 0, 0);
  plaque(south, 0, 0.114, 0.031, 1.024, 0.197, 'PLATE ROOM   ›', 0, '#365863');
  const panel = at(78, 2.107, 12.313, 0, g);
  plaque(panel, 0, -0.061, 0, 0.741, 0.143, 'PLATE ROOM', 0, '#584338');
  for (const x of [75.757, 80.243]) {
    for (let j = 13; j <= 23; j += 3) {
      const y = j < 21 ? 0.379 : 1.203;
      cyl(g, 0.093, 0.107, H - 0.38, timber(), x, 0, j);
      a.pillar(x, j, 0.104, H - 0.38);
      beam(g, [x, y, j], [x, H - 0.373, j + 2.92], 0.09, 0.108, cedar(0x73533a));
    }
  }
}
export function pier(a) {
  const g = a.fixed;
  // Continuous floor patches meet at their true seams. Narrow overlaps for
  // collision only keep a light paw from stepping through a zero-width join.
  planks(a, 69, 1, 87, 10.8);
  planks(a, 75.6, 10.8, 80.4, 16.4);
  planks(a, 70.243, 16.4, 80.4, 21.422);
  planks(a, 75.6, 21.422, 80.4, 25.7);
  planks(a, 75.6, 25.7, 80.4, 33.96);
  planks(a, 73.5, 33.96, 82.5, 37.994);
  box(g, 4.724, 2.398, 7.492, mat('stone', 0xa69585), 78, 0, 29.874, 1.776);
  for (const x of [75.855, 80.145]) {
    const left = x < 78;
    cordrail(
      a,
      [11.072, 13.77, 16.204].map((z) => [x, z]),
    );
    if (!left)
      cordrail(
        a,
        [16.62, 19.13, 21.161, 23.76, 26.322].map((z) => [x, z]),
      );
    else
      cordrail(
        a,
        [21.682, 24.083, 26.523, 28.998].map((z) => [x, z]),
      );
    if (left)
      cordrail(
        a,
        [31.012, 33.62].map((z) => [x, z]),
      );
    else
      cordrail(
        a,
        [29.104, 31.44, 33.62].map((z) => [x, z]),
      );
  }
  for (const z of [16.618, 21.211])
    cordrail(
      a,
      [
        [70.529, z],
        [72.985, z],
        [75.329, z],
      ],
      false,
    );
  for (const x of [69.218, 86.782]) for (const z of [1.274, 5.92, 10.557]) pile(a, x, z, H, 0.144);
  for (const x of [69.581, 73.06, 82.941, 86.449])
    for (const z of [2.144, 9.515]) {
      if (x !== 82.941 || z !== 9.515) cyl(g, 0.186, 0.221, H - 0.16, timber(), x, 0, z);
    }
  for (const x of [70.42, 73.32, 76.36, 79.648, 82.31, 85.71]) {
    pile(a, x, 1.254, H, 0.144);
    bollard(g, x, H + 0.202, 1.254, 0.174);
  }
  // Slatted stairs to the beach. The lowest treads sink into the strand.
  for (const [side, z] of [
    [1, 27.741],
    [-1, 29.914],
  ]) {
    for (let i = 0; i < 10; i++) {
      const y = H - 0.102 * (i + 1);
      const x = 78 + side * (2.497 + i * 0.214);
      box(g, 0.216, 0.145, 1.466, cedar(0xc3a374), x, y - 0.145, z);
      a.block(x, z, 0.217, 1.468, y, 0, 'stair');
    }
    for (const s of [-1, 1])
      beam(
        g,
        [78 + side * 2.368, H - 0.051, z + s * 0.73],
        [78 + side * 4.643, H - 1.124, z + s * 0.73],
        0.071,
        0.085,
        mat('oak', 0x915a37),
      );
  }
  const r = mat('oak', 0xc28753);
  for (const x of [75.863, 80.135]) {
    for (const z of [11.196, 25.021]) lamps(a, x, H, z, 2.01);
  }
  for (const s of [-1, 1]) {
    const x = 78 + 2.546 * s;
    for (const z of [13.28, 23.43, 32.04]) {
      const u = x + s * 0.06;
      post(g, u, H - 0.47, z, 3.597, r, 0.074);
      a.pillar(u, z, 0.081, H + 3.11, H - 0.48);
      flag(a, u, H + 3.081, z, 0.693, s === 1 ? '#c64e29' : '#46777a');
    }
    for (const [z, z2] of [
      [13.28, 23.43],
      [23.43, 32],
      [32, 35.5],
    ])
      bulbs(g, [x, H + 2.497, z], [x, H + 2.697, z2], 0.452, 11);
  }
  pennants(g, [75.399, H + 2.46, 32], [80.602, H + 2.47, 32], 0.455, 12, 0.286);
  pennants(g, [75.399, H + 2.46, 13.28], [80.602, H + 2.47, 13.28], 0.336, 12, 0.315);
  gate(a, 78, 35.5);
  const way = post(g, 75.722, H, 21.207, 1.68, blue(), 0.081);
  egg(way, 0, 1.714, 0, 0.097, 0.096, 0.097, brass());
  a.pillar(75.722, 21.207, 0.1, H + 1.73, H);
  finger(g, 75.722, 21.079, H + 1.375, -1, 'The Float', '#235668', 1.347);
  pavilion(a, 71.41, 5.926, true);
  pavilion(a, 84.592, 5.926, false);
  pontoon(a);
  under(a);
  preserver(g, 75.995, H + 0.627, 28.981, 0.283, PI * 0.5);
  preserver(g, 79.972, H + 0.649, 16.278, 0.293, -PI * 0.5);
  coil(g, 74.262, H, 2.26);
  barrel(g, 72.219, H, 17.168, 0.878);
  a.pillar(72.219, 17.168, 0.277, H + 0.878, H);
  crate(g, 73.028, H, 17.272, 0.854, 0.472, 0.631, 0.11, true);
  a.block(73.028, 17.272, 0.794, 0.573, H + 0.471, H);
  coil(g, 72.472, H, 20.336, 0.247);
  bench(a, 74.399, H, 20.66, PI);
  crate(g, 86.012, H, 8.207, 0.684, 0.481, 0.436, -0.16);
  a.block(86.012, 8.207, 0.627, 0.418, H + 0.481, H);
}
