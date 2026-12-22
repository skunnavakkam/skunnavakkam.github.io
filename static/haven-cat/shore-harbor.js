import {
  T,
  at,
  box,
  cyl,
  mat,
  flat,
  line,
  egg,
  rod,
  ring,
  disc,
  beam,
  cedar,
  brass,
  blue,
  white,
  iron,
  paint,
  face,
  plaque,
  preserver,
  bollard,
  coil,
  boards as planks,
  slack,
  object,
  haze,
  clamp,
} from './shore-art.js';
import { pot, roof, crate, barrel, post, pennants, lamps, bench } from './shore-joinery.js';
import { tug, skiff, yacht, moor } from './shore-sail.js';
import { pile } from './shore-dock.js';
import { rail, awning } from './shore-terrace.js';
import { boards } from './shore-aperture.js';
import { DECK as H } from './shore-coast.js';
const { sin, cos, PI } = Math;
const trim = () => mat('stucco', 0xdec698),
  gray = () => mat('stone', 0xa5907d),
  charcoal = () => mat('stucco', 0x294448);
export function emblem(c, i, x, y, w, outline = false) {
  const image = [
    'M -49 9 L -33 2 Q -18 -14 -11 -11 L 10 -36 Q 12 -24 7 -13 L -1 -5 L 8 -8 L 18 -19 Q 27 -19 30 -9 L 45 -6 L 30 -1 Q 28 22 -16 12 L -34 22 L -27 9 Z',
    'M 10 -46 Q -32 -9 -36 19 L 7 16 Z M 15 -35 L 15 15 L 40 10 Z M -48 24 H 46 L 28 39 H -25 Z',
    'M -33 -45 H -24 V -38 L 42 -24 L -24 0 V 43 H -33 Z',
  ];
  c.save();
  c.translate(x, y);
  c.scale(w / 100, w / 100);
  c.fillStyle = boards[i].color;
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = 3.16;
  c.strokeStyle = outline ? '#6d5744' : '#fff9d6';
  const p = new Path2D(image[i]);
  c.stroke(p);
  if (!outline) c.fill(p);
  if (i === 0 && !outline) {
    c.fillStyle = '#fff9d6';
    c.beginPath();
    c.arc(24, -11, 2.26, 0, 6.283);
    c.fill();
  }
  c.restore();
}
function marker(a, i) {
  const { x, y, z, w } = boards[i];
  const g = a.fixed;
  const base = i === 0 ? 0.912 : H;
  if (i === 0) {
    for (const k of [-1, 1]) for (const s of [-1, 1]) pile(a, x + k * 0.411, z + s * 0.363, 2.245, 0.094, 0.093);
    box(g, 1.142, 0.291, 1.036, cedar(), x, 1.747, z);
    a.block(x, z, 1.143, 1.034, 2.038, 0, 'berth');
  }
  const low = i === 0 ? 2.012 : base;
  cyl(g, 0.074, 0.155, y - low, blue(), x, low, z - 0.14);
  for (let j = 0; j < 3; j++)
    cyl(g, 0.143 - 0.011 * j, 0.153 - 0.011 * j, 0.063, white(), x, low + 0.241 + j * 0.207, z - 0.14);
  a.pillar(x, z - 0.14, 0.119, y, low);
  const m = paint('regatta' + i, 384, 384, (c, w, h) => emblem(c, i, w * 0.5, h * 0.5, w), 0.376, {
    alphaTest: 0.422,
    side: T.DoubleSide,
  });
  face(g, x, y, z, w, w, m);
  const point = at(x, y - 0.421 * w, z + 0.16, 0, g);
  plaque(point, 0, 0, 0, 0.664, 0.167, ['W • 1', 'N • 2', 'E • 3'][i]);
}
function wall(a, x0, x1, z0, z1) {
  const g = a.fixed;
  const x = (x0 + x1) * 0.5,
    z = (z0 + z1) * 0.5,
    w = x1 - x0,
    d = z1 - z0;
  box(g, w, H - 0.27, d, mat('stone', 0xa59883), x, 0, z, 2.713);
  box(g, w + 0.123, 0.211, d + 0.08, gray(), x, H - 0.317, z, 1.491);
  box(g, w + 0.046, 0.115, d + 0.04, mat('sandstone', 0xc0aa86), x, H - 0.115, z, 1.871);
  a.block(x, z, w + 0.026, d + 0.017, H, 0, 'quay');
}
function launch(a) {
  const g = a.fixed;
  // Independent stone flights give swimmers a way out at every tide.
  for (const [x, z, dx, dz] of [
    [117.081, 27.91, 0, -1],
    [136.673, 8.846, 0, 1],
    [145.433, 21.174, -1, 0],
    [104.801, 27.902, 0, -1],
  ]) {
    for (let i = 0; i < 13; i++) {
      const h = H - 0.178 * (i + 1),
        u = x + dx * 0.357 * i,
        v = z + dz * 0.357 * i;
      const w = dx ? 0.379 : 1.624,
        d = dx ? 1.624 : 0.379;
      box(g, w, h, d, mat('stone', 0x9c9485), u, 0, v);
      box(g, w, 0.026, d, mat('stone', 0xd6b785), u, h - 0.026, v);
      a.block(u, v, w, d, h, 0, 'stair');
    }
    for (const s of [-1, 1]) {
      const u = x + 0.791 * dz * s,
        v = z + 0.791 * dx * s;
      const p = [u - 0.35 * dx, H + 0.911, v - 0.35 * dz];
      const q = [u + 4.276 * dx, H - 1.387, v + 4.276 * dz];
      rod(g, p, q, 0.041, blue());
      for (const t of [0, 0.55, 1]) {
        const b = p.map((x, i) => x + (q[i] - x) * t);
        cyl(g, 0.033, 0.046, b[1], blue(), b[0], 0, b[2]);
        a.pillar(b[0], b[2], 0.041, b[1]);
      }
    }
  }
}
function stone(a) {
  const g = a.fixed;
  wall(a, 104.004, 153.516, 28.043, 38.051);
  wall(a, 145.601, 150.242, 8.733, 28.076);
  wall(a, 125.817, 150.242, 4.694, 8.757);
  rail(a, 126.105, 4.894, 150.066, 4.894, H, 2.87);
  rail(a, 150.066, 4.894, 150.066, 27.806, H);
  rail(a, 125.998, 5.034, 125.998, 8.549, H);
  for (const x of [125.973, 129.302, 132.881, 135.359, 138.594, 142.43, 145.141]) {
    bollard(g, x, H, 8.417, 0.316);
    a.pillar(x, 8.417, 0.136, H + 0.302, H);
  }
  for (const z of [9.619, 13.103, 16.286, 18.889, 22.761, 25.963]) {
    bollard(g, 145.876, H, z, 0.301);
    a.pillar(145.876, z, 0.149, H + 0.301, H);
  }
  for (const [x, z] of [
    [126.766, 5.483],
    [143.632, 5.371],
    [149.647, 15.053],
    [149.689, 25.422],
    [104.671, 29.072],
    [117.934, 28.299],
    [144.934, 28.829],
  ])
    lamps(a, x, H, z, 2.579);
  for (const [x, z, d] of [
    [139.092, 5.689, 0],
    [149.449, 9.997, -PI / 2],
    [149.476, 17.363, -PI / 2],
    [149.324, 24.163, -PI / 2],
  ])
    bench(a, x, H, z, d);
  for (const [x, z] of [
    [139.085, 8.037],
    [143.334, 7.963],
    [146.623, 15.133],
    [146.346, 25.928],
  ])
    coil(g, x, H, z, 0.217);
  preserver(g, 149.971, H + 0.643, 14.038, 0.307, -PI / 2);
  preserver(g, 135.114, H + 0.679, 5.032, 0.306);
  for (let i = 0; i < 21; i++) {
    const t = i / 21;
    const x = i < 10 ? 150.883 : 126.866 + (i - 10) * 2.19;
    const z = i < 10 ? 5.681 + 2.193 * i : 3.918;
    cyl(g, 0.191, 0.336, 1.791, mat('stone', 0x716659), x, 0, z, 7);
    const rock = box(
      g,
      1.261,
      0.751,
      1.666,
      mat('stone', i % 2 ? 0x836e57 : 0x726351),
      x,
      0.941 + 0.18 * sin(i),
      z,
    );
    rock.rotation.y = t * 7;
    a.pillar(x, z, 0.724, 1.688 + 0.18 * sin(i));
  }
  launch(a);
  for (const i of [0, 1, 2]) marker(a, i);
}
function tender(a, p, x, z, w, d, y, phase) {
  moor(a, p, phase);
  const body = a.block(x, z, w, d, 2.079, 0.013);
  body.envelope = { top: 2.762, bot: 0 };
  a.on(() => {
    body.top = y + a.level.value;
  });
}
function marina(a) {
  const g = a.fixed;
  for (const [x, z, h, color, yaw] of [
    [109.872, 11.888, 5.571, 0xccac50, 0.066],
    [115.677, 12.253, 5.161, 0xa63829, -0.061],
    [116.664, 18.059, 4.287, 0x3c6a86, 0.104],
  ]) {
    tender(a, yacht(a.live, x, 0, z, yaw, h, color, false), x, z, h * 0.296, h * 0.921, h * 0.089, 0.577 * x);
  }
  tender(a, tug(a.live, 143.452, 0, 15.273, -0.034, 0x276369), 143.452, 15.273, 2.024, 5.994, 0.734, 3.654);
  tender(a, skiff(a.live, 119.176, 0, 23.327, 0.178, 0x507d63), 119.176, 23.327, 1.074, 2.414, 0.211, 1);
  tender(a, skiff(a.live, 128.916, 0, 9.743, 1.412, 0xc68336), 128.916, 9.743, 2.457, 1.096, 0.211, 4.175);
  for (const [x, z, b, d] of [
    [112.562, 18.581, 1.988, 18.996],
    [109.535, 9.616, 4.131, 0.918],
    [115.741, 15.112, 4.641, 1.283],
  ]) {
    box(g, b, 0.184, d, planks(), x, H - 0.187, z);
    box(g, b + 0.04, 0.216, d + 0.01, mat('oak', 0xaa7955), x, H - 0.396, z);
    a.block(x, z, b, d, H, H - 0.447, 'deck');
  }
  for (const z of [9.347, 14.946, 18.448, 22.067, 25.514]) {
    for (const x of [111.796, 113.335]) {
      if (z < 15 && x === (z < 10 ? 111.796 : 113.335)) continue;
      pile(a, x, z, H, 0.423, 0.096);
    }
  }
  for (const [x, z] of [
    [107.793, 9.623],
    [117.546, 15.186],
  ])
    pile(a, x, z, H, 0.312, 0.134);
  const paint = mat('oak', 0xa24028);
  for (const x of [110.839, 114.247]) {
    for (const z of [24.129, 26.424]) {
      post(g, x, 0, z, H + 4.718, paint, 0.146);
      a.pillar(x, z, 0.164, H + 4.721);
    }
    beam(g, [x, H + 1.23, 24.036], [x, H + 3.108, 26.424], 0.129, 0.146, brass());
    beam(g, [x, H + 3.108, 24.036], [x, H + 1.23, 26.424], 0.129, 0.146, brass());
  }
  for (const z of [24.129, 26.424]) {
    box(g, 4.756, 0.299, 0.235, paint, 112.549, H + 4.474, z);
    for (const side of [-1, 1])
      beam(g, [112.549 + side * 1.7, H + 3.132, z], [112.549 + side * 0.517, H + 4.497, z], 0.163, 0.18, paint);
    rod(g, [111.332, H + 4.349, z], [113.76, H + 4.349, z], 0.043, brass());
    for (const u of [111.752, 113.341]) {
      rod(g, [u, H + 4.349, z], [u, H + 3.076, z], 0.027, line());
      ring(g, u, H + 3.011, z, 0.084, 0.022, brass());
    }
  }
  for (const side of [-1, 1]) {
    rod(
      g,
      [112.549 + side * 0.796, H + 2.962, 24.129],
      [112.549 + side * 0.796, H + 2.962, 26.424],
      0.029,
      iron(),
    );
  }
  for (const x of [111.753, 113.341])
    slack(g, [x, H + 3.041, 24.137], [x, H + 3.043, 26.422], 0.193, 0.015, line());
  plaque(g, 112.549, H + 4.615, 26.544, 2.147, 0.256, 'B E R T H   6', 0, '#5f3027');
  pennants(g, [111.45, H + 2.821, 25.865], [113.596, H + 2.822, 25.865], 0.36, 9, 0.293);
}
function light(a) {
  const x = 131.213,
    z = 6.621;
  const g = a.fixed;
  cyl(g, 1.044, 1.428, 0.427, mat('stone', 0xa39785), x, H, z, 22);
  cyl(g, 0.702, 1.054, 3.991, white(), x, H + 0.394, z, 22);
  cyl(g, 0.811, 0.901, 1.136, blue(), x, H + 2.131, z, 22);
  cyl(g, 1.176, 0.747, 0.263, brass(), x, H + 4.328, z, 19);
  cyl(g, 1.216, 1.203, 0.149, charcoal(), x, H + 4.579, z, 20);
  cyl(g, 0.78, 0.86, 0.232, white(), x, H + 4.697, z, 13);
  const glass = flat(0xcfe2cf, { transparent: true, opacity: 0.216, roughness: 0.19 });
  cyl(g, 0.768, 0.769, 0.881, glass, x, H + 4.917, z, 15);
  cyl(g, 0.833, 0.796, 0.164, blue(), x, H + 5.766, z, 15);
  cyl(g, 0.116, 0.983, 0.559, blue(), x, H + 5.924, z, 16);
  cyl(g, 0.023, 0.054, 0.551, brass(), x, H + 6.479, z);
  egg(g, x, H + 7.054, z, 0.096, 0.104, 0.096, brass());
  for (let j = 0; j < 12; j++) {
    const t = (2 * PI * j) / 12;
    rod(
      g,
      [x + 1.093 * sin(t), H + 4.636, z + 1.093 * cos(t)],
      [x + 1.093 * sin(t), H + 5.332, z + 1.093 * cos(t)],
      0.017,
      iron(),
    );
    rod(
      g,
      [x + 0.778 * sin(t), H + 4.891, z + 0.778 * cos(t)],
      [x + 0.778 * sin(t), H + 5.882, z + 0.778 * cos(t)],
      0.021,
      blue(),
    );
  }
  for (const h of [4.996, 5.306]) ring(g, x, H + h, z, 1.086, 0.021, iron(), true, 25);
  const b = flat(0xffe6b7, { emissive: 0xffbc64, emissiveIntensity: 0.33 });
  egg(g, x, H + 5.286, z, 0.291, 0.367, 0.291, b);
  const glow = haze(a.live, x, H + 5.272, z, 2.62, 0xffde95);
  a.on(() => {
    const k = clamp((a.hour - 0.95) / 0.72);
    b.emissiveIntensity = 0.26 + 1.47 * k;
    glow.visible = k > 0.031;
    glow.material.opacity = 0.45 * k;
  });
  a.pillar(x, z, 1.231, H + 5.813, H, 'post');
  const p = at(x, H, z, 1.588, g);
  box(p, 0.824, 1.556, 0.122, blue(), 0, 0.391, 1.038);
  box(p, 0.732, 1.387, 0.054, mat('oak', 0x854832), 0, 0.451, 1.119);
  ring(p, 0, 1.306, 1.171, 0.156, 0.026, brass());
  disc(p, 0, 1.306, 1.172, 0.132, 0.021, flat(0x416467));
}
function shop(a) {
  const x = 108.451,
    z = 33.281;
  const g = a.fixed;
  const teal = mat('siding', 0x28635d),
    tint = mat('siding', 0xcfac6a);
  box(g, 5.51, 2.831, 6.384, tint, x, H, z);
  a.block(x, z, 5.523, 6.391, H + 3.748, H, 'wall');
  roof(g, x, H + 2.829, z, 6.144, 6.961, 1.547, 0x995233);
  for (const s of [-1, 1]) {
    box(g, 5.52, 0.781, 0.091, teal, x, H, z + s * 3.186);
    box(g, 0.093, 0.781, 6.39, teal, x + s * 2.745, H, z);
    for (const k of [-1, 1]) {
      post(g, x + s * 2.724, H, z + k * 3.189, 2.936, white(), 0.082);
      box(g, 1.106, 1.371, 0.114, white(), x + s * 1.562, H + 0.935, z + k * 3.193);
      box(g, 0.982, 1.222, 0.149, charcoal(), x + s * 1.562, H + 1.005, z + k * 3.193);
      box(g, 0.061, 1.244, 0.19, white(), x + s * 1.562, H + 1.005, z + k * 3.193);
      box(g, 0.998, 0.069, 0.186, white(), x + s * 1.562, H + 1.612, z + k * 3.193);
    }
  }
  box(g, 1.207, 2.241, 0.162, teal, x, H, z + 3.198);
  plaque(g, x, H + 2.537, z + 3.237, 2.824, 0.5, 'The Sail Loft', 0, '#254741');
  box(g, 0.478, 0.939, 3.885, trim(), x + 2.877, H, z - 0.187);
  box(g, 0.66, 0.079, 4.077, white(), x + 2.932, H + 0.933, z - 0.187);
  awning(g, x + 3.57, H + 2.247, z - 0.156, 4.446, 1.794, PI / 2, 0x357967);
  for (let j = 0; j < 3; j++) object(g, 'mug', x + 2.989, H + 1.018, z - 0.563 + j * 0.382, 0.161, j * 0.32);
  box(g, 0.064, 1.328, 3.576, charcoal(), x + 2.78, H + 0.857, z - 0.157);
  a.block(x + 2.912, z - 0.161, 0.618, 4.024, H + 0.999, H);
  pot(g, x - 1.855, H, z + 3.647, 0.628, 'marigold');
  pot(g, x + 1.983, H, z + 3.617, 0.701, 'aloe');
  for (const [x, z, r] of [
    [114.371, 29.387, 0.516],
    [116.619, 36.019, 0.21],
    [115.926, 35.907, 0.073],
  ]) {
    crate(g, x, H, z, 0.717, 0.596, 0.673, r);
    a.block(x, z, 0.721, 0.607, H + 0.609, H);
  }
  for (const [x, z] of [
    [114.976, 29.507],
    [114.682, 28.778],
    [116.412, 35.323],
  ]) {
    barrel(g, x, H, z);
    a.pillar(x, z, 0.255, H + 0.767, H);
  }
}
export function harbor(a) {
  stone(a);
  marina(a);
  shop(a);
  light(a);
}
