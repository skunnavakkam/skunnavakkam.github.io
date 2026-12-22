import { T, flat, mat, mesh, at, box, cyl, panel, rod, arc, turned, canvasTex, tau } from './steps-kit.js';
const { PI, sin, cos } = Math;
function timetable(b) {
  const x = -11.537,
    y = 0.24,
    z = 46.967;
  const g = at(x, y + 0.751, z, PI, b.g);
  const frame = mat('cedar', 0xb6955e);
  box(g, 0.914, 1.126, 0.06, frame, 0, 0, 0);
  const texture = canvasTex(352, 446, (c) => {
    c.fillStyle = '#dbc595';
    c.fillRect(0, 0, 352, 446);
    c.fillStyle = '#203739';
    c.fillRect(0, 0, 352, 59);
    c.font = 'bold 31px Georgia';
    c.textAlign = 'center';
    c.fillStyle = '#fff3d2';
    c.fillText('Hillside Paths', 176, 39);
    c.strokeStyle = '#8d472f';
    c.lineWidth = 8;
    c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = 88 + 27 * sin(0.4 + i * 1.87),
        y = 369 - i * 65;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x - 23, y - 54, x + 41, y - 11, 88 + 27 * sin(0.4 + (i + 1) * 1.87), y - 65);
      c.stroke();
      c.beginPath();
      c.arc(x, y, 11, 0, tau);
      c.fill();
      c.stroke();
      c.fillStyle = '#254650';
      c.font = 'bold 18px Georgia';
      c.textAlign = 'left';
      c.fillText(['The Last Stop', 'Rose Arch', 'Plum Court', 'Sky Hall', 'The Outcrop'][i], 158, y + 6);
    }
    c.fillStyle = '#9f3923';
    c.fillRect(0, 397, 352, 49);
    c.fillStyle = 'white';
    c.font = 'bold 15px Verdana';
    c.textAlign = 'center';
    c.fillText('WINTER  •  NO THROUGH CARS', 176, 429);
  });
  mesh(g, new T.PlaneGeometry(0.841, 1.059), new T.MeshStandardMaterial({ map: texture }), 0, 0.563, 0.036);
}
function shelter(b) {
  const { g, wall, brass, tiles, dark, glow, spot } = b;
  const x = -12.129,
    y = 0.24,
    z = 46.532;
  const green = mat('cedar', 0x284d47),
    hat = flat(0xd9a03d, { roughness: 0.47 });
  wall(x, y, z + 0.611, 5.135, 2.379, 0.117, green);
  box(g, 4.941, 1.116, 0.074, mat('deck', 0xbe7841, { rot: true }), x, y + 0.081, z + 0.538);
  for (let i = -6; i <= 6; i++) box(g, 0.015, 1.152, 0.085, dark, x + i * 0.36, y + 0.083, z + 0.532);
  for (const d of [-1, 1]) {
    const xx = x + d * 2.529;
    wall(xx, y, z, 0.127, 0.994, 1.219, green);
    wall(
      xx,
      y + 0.997,
      z,
      0.064,
      1.341,
      1.219,
      flat(0xa6c7bd, { transparent: true, opacity: 0.27, depthWrite: false }),
    );
    for (let n = -1; n <= 1; n++) {
      box(g, 0.084, 1.454, 0.054, green, xx, y + 0.923, z + 0.37 * n);
    }
    for (const h of [0.949, 1.973]) box(g, 0.163, 0.055, 1.255, hat, xx, y + h, z);
    for (const s of [-1, 1]) {
      wall(xx, y, z + s * 0.61, 0.157, 2.424, 0.147, green);
      box(g, 0.219, 0.408, 0.219, tiles, xx, y, z + s * 0.61);
      box(g, 0.237, 0.048, 0.23, hat, xx, y + 0.405, z + s * 0.61);
      rod(g, [xx, y + 1.898, z + s * 0.61], [xx - d * 0.466, y + 2.341, z + s * 0.61], 0.054, green, true);
    }
  }
  b.hit(x, z, 5.493, 1.862, y + 2.368, y + 2.857);
  b.cover(x - 2.771, z - 0.958, x + 2.771, z + 0.946, y + 2.794);
  for (const d of [-1, 1]) {
    const q = z + d * 0.439;
    box(g, 5.633, 0.151, 1.026, green, x, y + 2.474, q).rotation.x = d * 0.314;
    box(g, 5.728, 0.103, 0.069, hat, x, y + 2.358, q + d * 0.461);
    for (let n = -6; n <= 6; n++)
      box(g, 0.038, 0.042, 1.061, brass, x + n * 0.437, y + 2.613, q).rotation.x = d * 0.314;
  }
  box(g, 5.75, 0.082, 0.171, hat, x, y + 2.724, z);
  box(g, 5.263, 0.171, 0.147, green, x, y + 2.232, z - 0.685);
  const label = at(x, y + 2.124, z - 0.975, PI, g);
  box(label, 3.549, 0.467, 0.087, green, 0, -0.232, 0);
  panel(label, 0, 0, 0.051, 3.513, 0.451, 'THE  LAST  STOP', '', '#fff1c3', '#21504b');
  for (const d of [-1, 1]) {
    box(g, 0.502, 0.102, 0.159, b.light, x + d * 1.831, y + 2.204, z);
    glow(x + d * 1.728, y + 1.948, z - 0.316, 4.796, 5.117, 0xffc473);
  }
  // The old bench itself forms a dry ledge for the smallest residents.
  for (const xx of [-14.191, -13.43, -12.313]) {
    for (const q of [46.434, 46.839]) {
      wall(xx, y, q, 0.102, 0.409, 0.111, dark);
      spot(xx, y, q, 0.382, 0.265);
    }
  }
  for (let n = 0; n < 4; n++)
    box(g, 2.064, 0.05, 0.114, mat('cedar', 0xc08850), -13.277, y + 0.407, 46.454 + n * 0.126);
  b.hit(-13.277, 46.641, 2.065, 0.503, y + 0.401, y + 0.46);
  for (let n = 0; n < 3; n++)
    box(g, 2.067, 0.116, 0.055, mat('cedar', 0xba8553), -13.277, y + 0.636 + n * 0.146, 46.919);
  spot(-13.26, y, 46.619, 2.91, 1.17);
  timetable(b);
  const u = -10.37;
  b.wall(u, y, 46.832, 0.771, 0.393, 0.337, mat('cedar', 0xa16938));
  box(g, 0.832, 0.061, 0.417, dark, u, y + 0.377, 46.832);
  const tally = at(u, y + 0.191, 46.647, PI, g);
  panel(tally, 0, 0, 0.007, 0.618, 0.181, 'PATH CREW');
  for (let i = 0; i < 9; i++) {
    const xx = u - 0.296 + i * 0.073;
    cyl(g, 0.019, 0.016, 0.092, brass, xx, y + 0.435, 46.721, 7);
    for (let j = 0; j < 3; j++)
      cyl(g, 0.024, 0.024, 0.013, j === 0 ? green : hat, xx, y + 0.436 + 0.014 * j, 46.721, 9);
  }
}
function garage(b) {
  const { g, hit, wall, dark, tiles, iron, brass, spot, glow } = b;
  const x = 10.836,
    y = 0.24,
    z = 38.241;
  const pine = mat('siding', 0x466665),
    old = mat('brick', 0xc38b6e);
  const enamel = flat(0x437378, { roughness: 0.389 });
  const cream = flat(0xf9d79a);

  const pane = flat(0xf3b762, { emissive: 0xdf9137, emissiveIntensity: 0.884 });
  wall(x, y, z - 0.086, 8.031, 2.995, 0.36, old);
  box(g, 8.193, 0.209, 0.696, tiles, x, y + 2.81, z + 0.059);
  for (const d of [-1, 1]) {
    const xx = x + d * 2.41;
    box(g, 0.205, 2.765, 0.155, enamel, xx, y, z + 0.123);
    box(g, 0.316, 0.318, 0.268, tiles, xx, y, z + 0.125);
    const col = x + d * 3.121;
    box(g, 1.134, 2.321, 0.187, pine, col, y, z + 0.091);
    box(g, 0.796, 0.981, 0.052, pane, col, y + 0.915, z + 0.191);
    for (let n = 0; n < 3; n++) box(g, 0.047, 0.994, 0.046, iron, col + 0.211 * (n - 1), y + 0.913, z + 0.225);
    for (const h of [0.903, 1.214, 1.548, 1.883]) box(g, 0.819, 0.041, 0.04, iron, col, y + h, z + 0.225);
    box(g, 0.871, 0.461, 0.062, enamel, col, y + 0.178, z + 0.189);
    wall(col, y + 0.834, z + 0.303, 1.081, 0.082, 0.287, tiles);
    panel(g, col, y + 2.122, z + 0.189, 0.911, 0.217, d < 0 ? 'SERVICE' : 'REPAIRS');
    glow(col, y + 1.416, z + 0.407, 2.764, 4.145);
  }
  for (let n = 0; n < 13; n++) {
    const h = 0.017 + n * 0.159;
    box(g, 4.615, 0.166, 0.132, mat('siding', 0xbd9c74, { rot: true }), x, y + h, z + 0.096);
    box(g, 4.604, 0.019, 0.024, flat(0x594130), x, y + h, z + 0.165);
  }
  for (let i = -2; i <= 2; i++) {
    const xx = x + i * 0.802;
    box(g, 0.719, 0.301, 0.026, iron, xx, y + 1.225, z + 0.167);
    box(g, 0.665, 0.245, 0.027, pane, xx, y + 1.253, z + 0.181);
    for (let j = -1; j <= 1; j++) box(g, 0.023, 0.274, 0.019, iron, xx + j * 0.176, y + 1.247, z + 0.201);
  }
  box(g, 4.706, 0.091, 0.126, iron, x, y + 0.005, z + 0.107);
  box(g, 0.389, 0.159, 0.021, iron, x, y + 0.211, z + 0.183);
  arc(
    g,
    [
      [x - 0.131, y + 0.34, z + 0.191],
      [x - 0.106, y + 0.254, z + 0.323],
      [x + 0.106, y + 0.254, z + 0.323],
      [x + 0.131, y + 0.34, z + 0.191],
    ],
    0.019,
    brass,
  );
  box(g, 4.82, 0.419, 0.125, dark, x, y + 2.396, z + 0.127);
  panel(g, x, y + 2.611, z + 0.196, 4.759, 0.423, 'HILLSIDE   GARAGE', '', '#ffdf9a', '#294f50');
  // The awning is deliberately reachable from either end of the hill.
  const width = 5.225;
  for (let i = 0; i < 17; i++) {
    const xx = x - width * 0.5 + ((i + 0.5) * width) / 17;
    const stripe = mat('sail', i % 2 ? 0x466e8d : 0x3b597b, { rough: 0.471 });
    box(g, width / 17 + 0.003, 0.078, 1.859, stripe, xx, y + 2.106, z + 1.094);
    box(g, width / 17 + 0.003, 0.149, 0.033, stripe, xx, y + 1.959, z + 2.004);
    box(g, width / 17 + 0.003, 0.042, 0.041, cream, xx, y + 1.968, z + 2.011);
  }
  for (const d of [-1, 1]) {
    const u = x + d * 2.504;
    rod(g, [u, y + 0.73, z + 0.214], [u, y + 2.091, z + 1.957], 0.028, iron);
    rod(g, [u, y + 2.039, z + 0.201], [u, y + 2.031, z + 1.982], 0.03, iron);
  }
  hit(x, z + 1.096, width, 1.873, y + 2.063, y + 2.185);
  hit(x, z + 0.073, 5.138, 0.274, y + 0.017, y + 2.372);
  b.cover(x - width * 0.5, z + 0.173, x + width * 0.5, z + 2.019, y + 2.196);
  box(g, 4.232, 0.042, 0.058, pane, x, y + 2.025, z + 1.621);
  glow(x, y + 1.78, z + 1.271, 5.266, 4.951);
  glow(x - 0.914, y + 2.707, z + 1, 1.828, 3.712);
  // A mail bin, crate and the steel tyre rack give three pitches to the lip.
  for (const [xx, zz, h] of [
    [6.023, 39.5, 0.586],
    [7.006, 39.568, 1.118],
    [7.821, 39.346, 1.708],
  ]) {
    spot(xx, y, zz, 1.461, 1.184);
    const last = h > 1.2;
    if (!last) {
      wall(xx, y, zz, 0.781, h, 0.711, h > 0.7 ? enamel : mat('deck', 0xa3784e));
      box(g, 0.862, 0.09, 0.768, dark, xx, y + h - 0.092, zz);
      box(g, 0.831, 0.076, 0.736, iron, xx, y + 0.059, zz);
      if (h > 0.7) {
        panel(g, xx, y + 0.46, zz + 0.357, 0.586, 0.211, 'LETTERS', '', '#efd3a0', '#1f494a');
        box(g, 0.498, 0.078, 0.037, iron, xx, y + 0.836, zz + 0.382);
        box(g, 0.529, 0.042, 0.113, brass, xx, y + 0.92, zz + 0.381);
      } else {
        for (const d of [-1, 1]) {
          box(g, 0.074, h, 0.766, dark, xx + d * 0.321, y, zz);
          rod(g, [xx - 0.287, y + 0.101, zz + 0.363], [xx + 0.295, y + h - 0.107, zz + 0.363], 0.041, dark, true);
        }
      }
    } else {
      for (const d of [-1, 1])
        for (const k of [-1, 1]) wall(xx + d * 0.32, y, zz + k * 0.323, 0.04, h, 0.039, iron);
      for (let n = 0; n < 4; n++) {
        const yy = y + h - n * 0.462;
        wall(xx, yy - 0.052, zz, 0.735, 0.052, 0.717, iron);
        if (n)
          for (let j = 0; j < 2; j++) {
            const tire = new T.TorusGeometry(0.232, 0.091, 7, 18);
            mesh(g, tire, mat('rubber', 0x403938), xx, yy + 0.103 + j * 0.184, zz).rotation.x = PI / 2;
            hit(xx, zz, 0.577, 0.581, yy + 0.009, yy + 0.361);
          }
      }
    }
  }
}
function post(b, x, z, y, corner = 0) {
  const { g, brass, iron, glow, light } = b;
  const pole = at(x, y, z, corner, g);
  const hip = mat('cedar', 0x354f46);
  turned(
    pole,
    0,
    0,
    0,
    [
      [0, 0],
      [0.165, 0],
      [0.184, 0.06],
      [0.136, 0.104],
      [0.116, 0.417],
      [0.139, 0.437],
      [0.098, 0.511],
      [0.059, 0.572],
      [0.057, 2.837],
      [0.083, 2.88],
      [0.071, 2.936],
      [0.113, 2.97],
      [0.112, 3.02],
      [0, 3.061],
    ],
    hip,
    10,
  );
  for (const q of [0.113, 0.452, 2.924]) cyl(pole, 0.12, 0.118, 0.04, brass, 0, q, 0, 10);
  for (let k = 0; k < 6; k++) {
    const a = (tau * k) / 6;
    rod(pole, [0.113 * sin(a), 3.136, 0.113 * cos(a)], [0.186 * sin(a), 3.491, 0.186 * cos(a)], 0.013, iron);
  }
  cyl(pole, 0.122, 0.077, 0.096, brass, 0, 3.033, 0, 6);
  cyl(pole, 0.181, 0.109, 0.365, light, 0, 3.119, 0, 6);
  cyl(pole, 0.251, 0.239, 0.042, iron, 0, 3.48, 0, 6);
  cyl(pole, 0.057, 0.25, 0.166, hip, 0, 3.522, 0, 6);
  turned(
    pole,
    0,
    3.683,
    0,
    [
      [0, 0],
      [0.055, 0],
      [0.041, 0.051],
      [0.062, 0.093],
      [0.013, 0.175],
      [0, 0.209],
    ],
    brass,
    7,
  );
  b.round(x, z, 0.131, y, y + 3.681);
  b.spot(x, y, z, 0.941);
  glow(x, 3.258 + y, z, 10.8, 6.657, 0xffc788);
}
export function terminus(b) {
  shelter(b);
  garage(b);
  for (const p of [
    [-17.616, 42.061, 0.24],
    [-5.817, 41.918, 0.24],
    [4.944, 41.89, 0.24],
    [16.112, 42.015, 0.24],
    [23.835, 45.861, 0.24],
    [-16.982, 29.321, 3.24],
    [4.847, 30.624, 3.24],
    [17.063, 30.033, 3.24],
    [-4.978, 25.727, 6.24],
    [16.442, 27.476, 6.24],
    [-11.48, 19.301, 6.24],
    [-4.225, 9.843, 9.24],
    [5.394, 16.53, 9.24],
    [-8.946, 1.164, 12.24],
    [5.698, 1.016, 12.24],
  ])
    post(b, ...p);
}
