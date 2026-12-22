// Five residents with different centres of gravity. Build each once,
// including a separate head, eyes, ears, tail and (where useful) wings.
import {
  T,
  V,
  flat,
  group,
  mesh,
  own,
  canvasTex,
  oval,
  pot,
  bend,
  link,
  arc,
  bronze,
  join,
  live,
  shade,
} from './orchard-craft.js';
import { clamp, roll } from './orchard-land.js';
const { PI, cos, sin, abs, atan2, hypot, max } = Math;
const tau = 2 * PI;
const { damp } = T.MathUtils;
const gloss = () => flat(0x100e12, { roughness: 0.133, metalness: 0.18 });
const glint = () => flat(0xfff5df, { roughness: 0.17, emissive: 0x98897e, emissiveIntensity: 0.8 });
const bone = () => flat(0xf2dfb9);
const ash = () => flat(0x423932);
const black = () => flat(0x1b2023);
const beige = () => flat(0xe6d1a9);
const copper = () => flat(0xc17646);
export const sizes = { Anise: 0.268, Hob: 0.617, Mica: 0.229, Plover: 0.439, Velvet: 0.096 };
function flock(seed) {
  const map = canvasTex(256, 256, (p) => {
    const next = roll(seed);
    p.fillStyle = '#ede9e5';
    p.fillRect(0, 0, 256, 256);
    p.lineWidth = 0.91;
    for (let i = 0; i < 9371; i++) {
      const x = next() * 256,
        y = next() * 256;
      p.beginPath();
      p.moveTo(x, y);
      p.lineTo(x + 0.91 + 2.91 * next(), y + 3.27 + next() * 11.74);
      p.strokeStyle = next() > 0.24 ? '#fff9f674' : '#77685a57';
      p.stroke();
    }
  });
  return own(new T.MeshStandardMaterial({ map, roughness: 0.834, vertexColors: true, side: T.DoubleSide }));
}
// Rings along the spine in metres. Each section has a top-coat colour, a
// separate throat colour and an optional lateral offset. Separate pieces
// join with the coat in front, keeping seams out of profile.
function coat(parent, m, rows, top, underside, steps = 14) {
  const uv = [],
    xyz = [],
    idx = [],
    rgb = [],
    base = new T.Color(),
    edge = new T.Color(),
    t = new T.Color();
  for (let j = 0; j < rows.length; j++) {
    const [z, y, u, r, x = 0, tint = top, chest = underside] = rows[j];
    base.set(tint);
    edge.set(chest ?? tint);
    for (let k = 0; k <= steps; k++) {
      const a = (tau * k) / steps,
        f = sin(a),
        n = j * (steps + 1) + k;
      xyz.push(x + u * cos(a), y + f * r, z);
      uv.push((1.7 * k) / steps, (j / (rows.length - 1)) * 1.4);
      const mix = clamp(0.071 - f * 1.93);
      t.copy(base).lerp(edge, mix);
      t.multiplyScalar(1.064 - 0.084 * cos(a * 4));
      rgb.push(t.r, t.g, t.b);
      if (j && k) idx.push(n - steps - 2, n - steps - 1, n, n - steps - 2, n, n - 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(parent, geo, m);
}
function pupils(r, head, s, x, y, z, size, iris = 0x82481e, tilt = 0.653, liner = 0x231917) {
  const h = live(group(head, s * x, y, z, s * tilt));
  const m = flat(liner);
  oval(h, 0, 0, 0, size * 1.264, size * 1.16, size * 0.376, m, 13);
  oval(h, 0, 0, size * 0.219, size, size * 0.971, size * 0.55, flat(iris, { roughness: 0.242 }), 14);
  oval(h, -s * size * 0.087, 0, size * 0.48, size * 0.693, size * 0.838, size * 0.445, gloss(), 13);
  oval(h, -0.331 * size, size * 0.352, size * 0.92, 0.223 * size, 0.194 * size, 0.092 * size, glint(), 8);
  oval(h, 0.263 * size, -0.224 * size, 0.924 * size, 0.083 * size, 0.081 * size, 0.065 * size, glint(), 6);
  join(h);
  r.eyes.push(h);
  return h;
}
function pinna(root, s, base, tip, ear) {
  const [x, y, z] = base;
  const h = live(group(root, x * s, y, z));
  const [dx, dy, dz] = tip;
  const s1 = ear;
  // Offset inner plane gives the ear a rim in profile.
  const faces = [
    [-s1 / 2, 0, 0],
    [s1 / 2, 0, 0],
    [dx * s, dy, dz],
    [0, dy * 0.074, -s1 * 0.44],
  ];
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(faces.flat(), 3));
  geo.setIndex([0, 1, 2, 2, 1, 3, 0, 2, 3, 3, 1, 0]);
  geo.computeVertexNormals();
  mesh(h, geo, flat(0x423938, { side: T.DoubleSide }));
  const inner = new T.BufferGeometry();
  inner.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.326 * s1, 0.04 * dy, 0.003, 0.326 * s1, 0.04 * dy, 0.003, dx * 0.848 * s, 0.835 * dy, dz * 0.84 + 0.003],
      3,
    ),
  );
  inner.computeVertexNormals();
  mesh(h, inner, flat(0xab7561, { side: T.DoubleSide }));
  join(h);
  return h;
}
function whispers(h, s, x, y, z, size, m) {
  for (let k = 0; k < 4; k++) {
    const u = (k - 1.5) / 3;
    bend(
      h,
      [
        [s * x, y + 0.17 * size * u, z],
        [s * (x + size * 0.43), y + 0.34 * size * u, z + size * 0.032],
        [s * (x + size), y + size * 0.68 * u - 0.012, z - size * (0.136 + u * 0.27)],
      ],
      size * 0.0061,
      m,
      6,
      4,
    );
  }
}
function hob(r) {
  const { g, fur } = r;
  const grey = 0x7f766e,
    wheat = 0xd38a52,
    ivory = 0xf5e4c8,
    smoke = 0x403e3c;
  coat(
    g,
    fur,
    [
      [-0.264, 0.117, 0.01, 0.01],
      [-0.224, 0.133, 0.101, 0.097],
      [-0.147, 0.172, 0.128, 0.157],
      [-0.045, 0.211, 0.126, 0.162],
      [0.032, 0.233, 0.115, 0.154],
      [0.097, 0.278, 0.103, 0.137, 0, grey, ivory],
      [0.151, 0.332, 0.095, 0.101, 0, wheat, ivory],
      [0.179, 0.382, 0.061, 0.067, 0, wheat, ivory],
      [0.201, 0.379, 0.006, 0.012],
    ],
    grey,
    wheat,
    18,
  );
  const neck = group(g, 0, 0.374, 0.126);
  oval(neck, 0, -0.045, 0.042, 0.091, 0.112, 0.077, beige(), 15).rotation.x = -0.29;
  const head = live(group(g, 0, 0.443, 0.166));
  r.head = head;
  r.aim = [0, 0.442, 0.208];
  coat(
    head,
    fur,
    [
      [-0.103, -0.038, 0.013, 0.014],
      [-0.071, -0.016, 0.082, 0.074],
      [-0.023, 0.002, 0.111, 0.093, 0, grey, ivory],
      [0.028, 0.007, 0.102, 0.084, 0, wheat, ivory],
      [0.067, -0.004, 0.074, 0.061, 0, wheat, ivory],
      [0.098, -0.019, 0.05, 0.042, 0, wheat, ivory],
      [0.149, -0.023, 0.032, 0.026, 0, smoke, ivory],
      [0.177, -0.022, 0.015, 0.014, 0, smoke, ivory],
    ],
    grey,
    ivory,
    18,
  );
  const tail = live(group(g, 0, 0.114, -0.207, 1.77));
  coat(
    tail,
    fur,
    [
      [-0.032, 0.017, 0.013, 0.01],
      [0.039, 0.02, 0.061, 0.067],
      [0.108, -0.003, 0.077, 0.089, 0.019],
      [0.179, -0.024, 0.075, 0.091, 0.041],
      [0.284, -0.037, 0.078, 0.072, 0.02],
      [0.347, -0.041, 0.073, 0.071, -0.041],
      [0.393, -0.057, 0.064, 0.069, -0.11, smoke],
      [0.459, -0.063, 0.047, 0.054, -0.188, smoke],
      [0.492, -0.051, 0.017, 0.019, -0.243, smoke],
      [0.496, -0.047, 0.003, 0.007, -0.259, smoke],
    ],
    grey,
    wheat,
    16,
  );
  for (const s of [-1, 1]) {
    const leg = group(g, s * 0.068, 0, 0.12);
    // The wrap stays above the right toes and below the hock.
    const shoulder = group(leg, 0, 0.068, 0.053);
    shoulder.rotation.x = -1.831;
    coat(
      shoulder,
      fur,
      [
        [0, 0, 0.022, 0.021],
        [0.077, 0, 0.029, 0.029],
        [0.134, -0.012, 0.03, 0.047],
        [0.204, -0.005, 0.046, 0.067],
        [0.241, 0, 0.027, 0.06],
        [0.27, 0.006, 0.022, 0.027],
      ],
      wheat,
      wheat,
      12,
    );
    oval(leg, 0, 0.067, 0.049, 0.028, 0.078, 0.032, ash(), 12).rotation.x = -0.264;
    oval(leg, 0, 0.023, 0.084, 0.034, 0.023, 0.062, ash(), 13);
    for (let k = -1; k <= 1; k++) oval(leg, k * 0.019, 0.018, 0.126, 0.014, 0.017, 0.022, ash(), 8);
    oval(g, s * 0.094, 0.121, -0.102, 0.067, 0.129, 0.127, copper(), 14).rotation.x = -0.31;
    oval(g, s * 0.107, 0.038, -0.001, 0.044, 0.031, 0.093, black(), 12);
    const cheek = oval(head, s * 0.069, -0.027, 0.024, 0.052, 0.042, 0.057, beige(), 13);
    cheek.rotation.z = -s * 0.45;
    pupils(r, head, s, 0.057, 0.019, 0.073, 0.0146, 0xd79743, 0.69, 0x2b2624);
    bend(
      head,
      [
        [s * 0.029, 0.043, 0.073],
        [s * 0.06, 0.047, 0.064],
        [s * 0.082, 0.037, 0.041],
      ],
      0.0042,
      beige(),
    );
    bend(
      head,
      [
        [s * 0.043, -0.002, 0.114],
        [s * 0.054, 0.005, 0.093],
        [s * 0.056, 0.011, 0.079],
      ],
      0.0031,
      ash(),
    );
    const ear = pinna(head, s, [0.078, 0.053, -0.026], [0.019, 0.123, -0.024], 0.091);
    r.ears.push(ear);
    whispers(head, s, 0.043, -0.022, 0.105, 0.098, beige());
  }
  oval(head, 0, -0.011, 0.164, 0.027, 0.02, 0.019, gloss(), 14);
  link(head, [0, -0.025, 0.168], [0, -0.037, 0.16], 0.002, black());
  for (const s of [-1, 1])
    bend(
      head,
      [
        [0, -0.037, 0.164],
        [s * 0.023, -0.042, 0.148],
        [s * 0.049, -0.037, 0.106],
      ],
      0.0017,
      black(),
      9,
    );
  for (let j = 0; j < 4; j++) {
    const wrap = pot(
      g,
      0.068,
      0.059 + j * 0.013,
      0.18 - j * 0.003,
      0.033,
      0.017,
      flat(j === 1 ? 0x487b7a : 0xe4be86),
      0.034,
      14,
    );
    wrap.rotation.x = -0.24;
  }
  r.motion = (t) => {
    tail.rotation.y = 1.77 + 0.089 * sin(0.761 * t) + 0.029 * sin(t * 1.31);
  };
}
function anise(r) {
  const { g, fur } = r;
  const blue = 0x306fa5,
    fog = 0xf5ecd9,
    navy = 0x1c375e;
  coat(
    g,
    fur,
    [
      [-0.121, 0.119, 0.009, 0.013],
      [-0.085, 0.118, 0.03, 0.036],
      [-0.038, 0.116, 0.049, 0.053],
      [0.011, 0.121, 0.058, 0.064],
      [0.048, 0.135, 0.051, 0.063],
      [0.075, 0.16, 0.041, 0.058],
      [0.081, 0.176, 0.024, 0.039],
      [0.092, 0.17, 0.007, 0.002],
    ],
    0x6b7b8a,
    fog,
  );
  const head = live(group(g, 0, 0.199, 0.063));
  r.head = head;
  r.aim = [0, 0.177, 0.049];
  coat(
    head,
    fur,
    [
      [-0.066, -0.006, 0.006, 0.004],
      [-0.038, 0.003, 0.042, 0.045],
      [-0.009, 0.007, 0.051, 0.048],
      [0.024, 0.004, 0.045, 0.038],
      [0.044, -0.001, 0.033, 0.027],
      [0.052, -0.006, 0.012, 0.013],
    ],
    blue,
    fog,
    16,
  );
  const tail = live(group(g, 0, 0.121, -0.075));
  for (let j = -2; j <= 2; j++) {
    const q = group(tail, 0.009 * j, 0, 0, j * 0.047);
    oval(q, 0, 0, -0.077, 0.012, 0.007, 0.107 - 0.007 * abs(j), flat(j % 2 ? navy : blue), 13).rotation.x = 0.116;
    oval(q, 0, 0.009, -0.142, 0.011, 0.003, 0.012, flat(0x7ca8be), 8);
  }
  const wings = [];
  for (const s of [-1, 1]) {
    const wing = live(group(g, 0.042 * s, 0.145, 0.01));
    wings.push(wing);
    const gloss = flat(0x184c82);
    oval(wing, 0.006 * s, -0.008, -0.037, 0.018, 0.038, 0.079, gloss, 14).rotation.x = 0.21;
    for (let j = 0; j < 6; j++) {
      const f = oval(
        wing,
        0.017 * s,
        0.002 - j * 0.004,
        -0.049 - j * 0.005,
        0.009,
        0.009,
        0.061,
        flat([0x316da1, 0x588bb3, 0x306b96, 0x1f507c, 0x17375f, 0x203253][j]),
        12,
      );
      f.rotation.x = 0.267 - j * 0.091;
    }
    bend(
      wing,
      [
        [s * 0.021, 0.007, -0.021],
        [s * 0.023, -0.006, -0.034],
        [s * 0.022, -0.017, -0.043],
      ],
      0.0033,
      bone(),
    );
    oval(head, s * 0.039, 0.003, 0.021, 0.011, 0.014, 0.023, flat(0x27384b), 11).rotation.y = s * 0.31;
    pupils(r, head, s, 0.049, 0.007, 0.028, 0.0091, 0x846b42, 1.003);
    bend(
      head,
      [
        [s * 0.041, 0.012, -0.025],
        [s * 0.049, 0.018, 0.016],
        [s * 0.021, 0.021, 0.045],
      ],
      0.0023,
      beige(),
      9,
    );
    link(g, [s * 0.017, 0.014, 0.013], [s * 0.02, 0.076, -0.005], 0.0042, ash(), 0.007, 6);
    for (let j = -1; j <= 1; j++)
      link(
        g,
        [s * 0.017, 0.011, 0.004],
        [s * 0.017 + j * 0.012, 0.006, 0.041 - abs(j) * 0.006],
        0.0033,
        ash(),
        0.0015,
        6,
      );
    link(g, [s * 0.017, 0.011, 0.004], [s * 0.019, 0.005, -0.023], 0.0036, ash(), 0.0013);
    join(wing);
  }
  for (let i = -1; i <= 1; i++)
    oval(head, i * 0.012, 0.042, -0.022, 0.014, 0.014, 0.042, flat(blue), 10).rotation.x = 0.38;
  link(head, [0, 0.004, 0.043], [0, -0.006, 0.118], 0.015, black(), 0.001, 9);
  const jaw = live(group(head, 0, -0.011, 0.041));
  link(jaw, [0, 0.001, -0.001], [0, 0.005, 0.067], 0.009, ash(), 0.001, 9);
  const ring = arc(g, -0.017, 0.027, 0.009, 0.006, 0.0021, bronze(), true, 10);
  ring.rotation.z = -0.147;
  r.motion = (t, talking) => {
    tail.rotation.x = -0.178 + 0.131 * sin(t * 1.71);
    jaw.rotation.x = talking ? 0.117 + 0.085 * sin(t * 21) : 0.03;
    const fluff = Math.pow(max(0, sin(t * 1.23)), 19);
    for (const [i, w] of wings.entries()) w.rotation.z = (i ? 1 : -1) * (0.03 + fluff * 0.267);
  };
}

function plover(r) {
  const { g, fur } = r;
  const pale = 0xfff5de,
    dark = 0x33353a;
  coat(
    g,
    fur,
    [
      [-0.179, 0.111, 0.003, 0.006],
      [-0.141, 0.119, 0.087, 0.092],
      [-0.078, 0.123, 0.098, 0.118],
      [0.013, 0.127, 0.091, 0.106, 0, dark],
      [0.061, 0.139, 0.082, 0.097, 0, pale],
      [0.111, 0.186, 0.056, 0.059, 0, pale],
      [0.136, 0.194, 0.008, 0.012, 0, pale],
    ],
    dark,
    pale,
  );
  oval(g, 0, 0.131, -0.179, 0.041, 0.044, 0.043, bone(), 14);
  const head = live(group(g, 0, 0.237, 0.107));
  r.head = head;
  r.aim = [0, 0.244, 0.118];
  coat(
    head,
    fur,
    [
      [-0.084, -0.022, 0.016, 0.008],
      [-0.05, 0.004, 0.061, 0.062],
      [-0.016, 0.003, 0.079, 0.073],
      [0.026, -0.003, 0.077, 0.067],
      [0.069, -0.021, 0.049, 0.049],
      [0.091, -0.028, 0.014, 0.011],
    ],
    pale,
    pale,
    18,
  );
  for (const side of [-1, 1]) {
    oval(g, 0.067 * side, 0.089, -0.071, 0.054, 0.083, 0.087, black(), 14);
    oval(g, 0.066 * side, 0.021, 0.003, 0.039, 0.024, 0.066, bone(), 11);
    oval(g, 0.048 * side, 0.072, 0.079, 0.026, 0.073, 0.037, beige(), 11).rotation.x = -0.197;
    oval(g, 0.048 * side, 0.019, 0.113, 0.025, 0.019, 0.047, bone(), 11);
    const ear = live(group(head, 0.034 * side, 0.042, -0.022));
    r.ears.push(ear);
    const m = side === -1 ? black() : beige();
    oval(ear, 0, 0.088, 0, 0.033, 0.117, 0.021, m, 15);
    oval(ear, 0, 0.093, 0.011, 0.023, 0.091, 0.014, flat(side === -1 ? 0x9f6e60 : 0xd5a392), 13);
    ear.rotation.x = side === -1 ? -0.348 : -0.071;
    ear.userData.roll = side === -1 ? 0.273 : -0.181;
    join(ear);
    const eyeMark = side === 1 ? black() : beige();
    const p = oval(head, 0.057 * side, 0.005, 0.034, 0.021, 0.042, 0.044, eyeMark, 14);
    p.rotation.y = side * 0.423;
    pupils(r, head, side, 0.074, 0.012, 0.059, 0.0136, 0xa96e45, 0.982, 0x47332a);
    oval(head, 0.022 * side, -0.032, 0.074, 0.026, 0.026, 0.025, beige(), 13);
    whispers(head, side, 0.032, -0.019, 0.077, 0.078, bone());
    bend(
      head,
      [
        [0, -0.036, 0.094],
        [side * 0.008, -0.041, 0.096],
        [side * 0.019, -0.043, 0.094],
      ],
      0.00114,
      ash(),
      7,
    );
    const stripe = flat(0x99422e);
    bend(
      g,
      [
        [side * 0.095, 0.166, -0.022],
        [side * 0.089, 0.134, 0.056],
        [side * 0.072, 0.135, 0.104],
        [side * 0.051, 0.145, 0.141],
        [0, 0.153, 0.163],
      ],
      0.008,
      stripe,
      13,
    );
    bend(
      g,
      [
        [side * 0.091, 0.163, -0.036],
        [side * 0.062, 0.221, -0.043],
        [0, 0.232, -0.044],
      ],
      0.0086,
      stripe,
    );
    arc(g, side * 0.094, 0.154, -0.012, 0.014, 0.0027, bronze(), false, 13).rotation.y = PI / 2;
  }
  oval(head, 0, -0.024, 0.094, 0.012, 0.009, 0.007, flat(0xb27f74), 11);
}
function mica(r) {
  const { g, fur } = r,
    dark = 0x8a5938,
    buff = 0xe2b981;
  coat(
    g,
    fur,
    [
      [-0.156, 0.066, 0.014, 0.012],
      [-0.111, 0.084, 0.068, 0.074],
      [-0.042, 0.088, 0.081, 0.083],
      [0.021, 0.093, 0.069, 0.08],
      [0.058, 0.119, 0.054, 0.064],
      [0.08, 0.138, 0.03, 0.042],
      [0.103, 0.127, 0.004, 0.006],
    ],
    dark,
    buff,
  );
  const h = live(group(g, 0, 0.146, 0.063));
  r.head = h;
  r.aim = [0, 0.137, 0.065];
  coat(
    h,
    fur,
    [
      [-0.063, -0.012, 0.019, 0.024],
      [-0.033, 0.002, 0.057, 0.063],
      [0.008, 0.003, 0.063, 0.061],
      [0.044, -0.006, 0.057, 0.051],
      [0.075, -0.008, 0.032, 0.03],
      [0.087, -0.005, 0.011, 0.006],
    ],
    0xb17a4b,
    buff,
  );
  for (const s of [-1, 1]) {
    oval(g, s * 0.044, 0.022, -0.064, 0.025, 0.021, 0.042, copper(), 11);
    oval(g, s * 0.065, 0.077, 0.014, 0.024, 0.024, 0.057, copper(), 11).rotation.x = 0.26;
    oval(g, s * 0.07, 0.052, 0.063, 0.022, 0.017, 0.021, flat(0xaf8562), 10);
    for (let j = -1; j <= 1; j++)
      bend(
        g,
        [
          [s * 0.07 + j * 0.012, 0.055, 0.077],
          [s * 0.071 + j * 0.011, 0.048, 0.091],
          [s * 0.071 + j * 0.011, 0.035, 0.099],
        ],
        0.0039,
        bone(),
        6,
        5,
      );
    const ear = live(group(h, s * 0.047, 0.026, -0.023));
    r.ears.push(ear);
    oval(ear, 0, 0, 0, 0.018, 0.022, 0.011, flat(0x6e492e), 11);
    oval(ear, 0, 0.002, 0.006, 0.013, 0.015, 0.007, flat(0xb67b5d), 11);
    join(ear);
    oval(h, s * 0.044, -0.016, 0.021, 0.028, 0.034, 0.041, flat(0xbe885a), 13);
    pupils(r, h, s, 0.047, 0.021, 0.049, 0.0093, 0x755334, 0.743);
    for (let j = -1; j <= 1; j++)
      link(h, [s * 0.031, -0.014 + j * 0.003, 0.054], [s * 0.083, j * 0.014, 0.081], 0.00059, ash(), 0.0002, 4);
    oval(h, s * 0.007, -0.028, 0.069, 0.007, 0.013, 0.005, bone(), 9);
    bend(
      h,
      [
        [s * 0.042, 0.032, 0.034],
        [s * 0.033, 0.032, 0.051],
        [s * 0.019, 0.027, 0.064],
      ],
      0.0018,
      bone(),
      9,
    );
  }
  oval(h, 0, -0.006, 0.082, 0.014, 0.009, 0.009, flat(0x724938), 13);
  const tail = live(group(g, 0, 0.066, -0.111));
  bend(
    tail,
    [
      [0, 0, 0],
      [0.02, -0.038, -0.068],
      [0.068, -0.054, -0.102],
      [0.099, -0.056, -0.091],
    ],
    0.0071,
    flat(0x8e583d),
    12,
  );
  r.motion = (t) => {
    tail.rotation.y = 0.12 * sin(t * 1.75);
  };
}
function velvet(r) {
  const { g, fur } = r;
  const shine = flat(0x15232a, { roughness: 0.244, metalness: 0.474 });
  coat(
    g,
    fur,
    [
      [-0.043, 0.008, 0.001, 0.002],
      [-0.032, 0.006, 0.012, 0.012],
      [-0.02, 0.005, 0.014, 0.014],
      [-0.012, 0.003, 0.011, 0.012],
      [-0.009, 0.003, 0.008, 0.007],
      [0.001, 0.004, 0.016, 0.016, 0, 0xac7429],
      [0.012, 0.006, 0.018, 0.017, 0, 0xf0ba43],
      [0.018, 0.006, 0.01, 0.012],
    ],
    0x172227,
    0x231e1e,
  );
  const h = live(group(g, 0, 0.006, 0.019));
  r.head = h;
  r.aim = [0, 0.006, 0.017];
  oval(h, 0, 0, 0, 0.013, 0.014, 0.012, shine, 13);
  const material = flat(0xc4c4f3, {
    opacity: 0.493,
    transparent: true,
    roughness: 0.183,
    metalness: 0.173,
    depthWrite: false,
  });
  const wings = [];
  for (const s of [-1, 1]) {
    const w = live(group(g, 0.006 * s, 0.016, 0.006));
    wings.push(w);
    oval(w, s * 0.019, 0, -0.008, 0.024, 0.0011, 0.009, material, 10).rotation.y = s * 0.234;
    oval(w, s * 0.016, 0, -0.017, 0.021, 0.0009, 0.006, material, 9).rotation.y = s * 0.517;
    link(w, [0, 0, 0], [s * 0.038, 0, -0.006], 0.00068, shine, 0.0002, 5);
    link(w, [0, 0, 0], [s * 0.035, 0, -0.016], 0.00057, shine, 0.00025, 5);
    join(w);
    pupils(r, h, s, 0.009, 0.002, 0.006, 0.0048, 0x384355, 1.072);
    bend(
      h,
      [
        [s * 0.003, 0.008, 0.009],
        [s * 0.009, 0.016, 0.012],
        [s * 0.013, 0.018, 0.018],
      ],
      0.00086,
      shine,
      9,
      4,
    );
    oval(h, s * 0.013, 0.018, 0.018, 0.0014, 0.0015, 0.0017, black(), 7);
    for (let j = 0; j < 3; j++) {
      bend(
        g,
        [
          [s * 0.009, -0.005, 0.012 - 0.012 * j],
          [s * 0.017, -0.009, 0.011 - 0.013 * j],
          [s * 0.014, -0.018, 0.011 - 0.017 * j],
        ],
        0.00137,
        black(),
        6,
        4,
      );
      if (j === 2) oval(g, s * 0.015, -0.014, -0.017, 0.0039, 0.0049, 0.0048, flat(0xe2a235), 9);
    }
  }
  r.motion = (t) => {
    for (const [i, w] of wings.entries()) w.rotation.z = (i ? 1 : -1) * (0.22 + 0.44 * sin(t * 27.08));
    g.position.y = 0.022 * sin(3.74 * t) + 0.006 * cos(t * 7.441);
    g.position.x = 0.027 * sin(t * 1.739);
    g.rotation.x = 0.131 * sin(t * 1.961);
  };
}
const sculpt = { Hob: hob, Mica: mica, Anise: anise, Plover: plover, Velvet: velvet };
export function neighbour(parent, name) {
  const home = group(parent);
  const g = group(home);
  const ears = [],
    eyes = [];
  const k = Object.keys(sculpt).indexOf(name);
  const fur = flock(746 + k);
  const r = { home, g, fur, eyes, ears, name };
  sculpt[name](r);
  // Use the same brushed nap on the rounded cheek, shoulder and ear pieces.
  fur.map.userData.skin = true;
  const skins = new Map();
  g.traverse((o) => {
    const m = o.material;
    if (!m || m.map || m.roughness < 0.78 || m.transparent || m.side === T.DoubleSide || m.isMeshBasicMaterial)
      return;
    if (Math.max(m.color.r, m.color.b) < 0.041) return;
    if (!skins.has(m)) {
      const textured = own(m.clone());
      textured.map = fur.map;
      textured.color.multiplyScalar(1.067);
      skins.set(m, textured);
    }
    o.material = skins.get(m);
  });
  join(g);
  join(r.head);
  const hover = name === 'Velvet';
  const size = sizes[name];
  if (!hover) shade(home, 0, 0.011, 0, size * 0.461, size * 0.557, 0.523);
  const initial = 0.121 * k;
  const focus = V(...r.aim);
  const base = name === 'Hob' ? -0.114 : name === 'Plover' ? 0.054 : 0;
  let look = 0;
  return {
    home,
    name,
    size,
    face() {
      return g.localToWorld(focus.clone());
    },
    animate(dt, t, dx, dz, talking) {
      const distance = hypot(dx, dz);
      let target = 0;
      if (distance < 3.96) {
        const delta = atan2(dx, dz) - home.rotation.y;
        target = atan2(sin(delta), cos(delta));
      }
      look = damp(look, target, 4.89, dt);
      const u = t + initial;
      if (!hover) {
        g.position.y = size * 0.0063 * sin(3.187 * u);
        g.rotation.y = clamp(look, -1.6, 1.6) * 0.509;
      }
      r.head.rotation.y = clamp(look - g.rotation.y, -0.864, 0.864) + 0.063 * sin(1.31 * u);
      r.head.rotation.x =
        base + 0.041 * sin(u * 2.61) + 0.014 * cos(u * 4.75) + (talking ? 0.062 * sin(u * 9.84) : 0);
      r.head.rotation.z = 0.058 * sin(u * 1.272) + (name === 'Anise' ? 0.25 * max(0, sin(t * 1.057)) ** 9 : 0);
      const blink = 1 - 0.91 * max(0, cos(u * 1.345)) ** 319;
      for (const e of eyes) e.scale.y = blink;
      for (const [i, ear] of ears.entries()) {
        ear.rotation.z =
          (ear.userData.roll ?? 0) +
          (i ? 1 : -1) * (0.048 * sin(2.41 * u) + 0.18 * max(0, sin(3.641 * u + i)) ** 21);
      }
      r.motion?.(u, talking);
    },
  };
}
