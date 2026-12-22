import {
  T,
  dark,
  steel,
  brass,
  old,
  box,
  mat,
  cyl,
  at,
  mesh,
  hoop,
  plate,
  pin,
  plaque,
  egg,
  cool,
  bulb,
  jade,
  signal,
  rod,
  tube,
  halo,
  shade,
  painted,
  wheel,
  arc,
  cushion,
  ink,
  linen,
  cream,
  ruby,
  walnut,
  disc,
  weld,
} from './observatory-art.js';
import { seats, tau } from './observatory-plan.js';
const { sin, cos, PI } = Math;
const midnight = () => mat('carpet', 0x254354);
const red = () => mat('carpet', 0x933138);
const cobalt = () => mat('stucco', 0x15536a);
function span(a, x, z, w, d, h, skin, bottom = 0) {
  box(a.fixed, w, h, d, skin, x, bottom, z);
  return a.block(x, z, w, d, h + bottom, bottom);
}
function boundary(a, x, z, length, height, vertical = false, opening = 0, color = cream()) {
  const f = at(x, 0, z, vertical ? PI / 2 : 0, a.fixed);
  const half = length * 0.5,
    inner = opening * 0.5;
  function slice(u, w, y, h) {
    box(f, w, h, 0.203, color, u, y, 0, 1.71);
    a.block(x + (vertical ? 0 : u), z - (vertical ? u : 0), vertical ? 0.191 : w, vertical ? w : 0.191, y + h, y);
    if (!y) {
      for (const [bottom, rise, material] of [
        [0, 0.104, old()],
        [0.105, 0.522, steel()],
        [0.627, 0.056, brass()],
      ])
        box(f, w, rise, 0.253, material, u, bottom, 0, 0.652);
      for (let i = 0; i < w; i += 1.025) box(f, 0.036, 0.471, 0.264, old(), u - w * 0.5 + i + 0.031, 0.13, 0);
    }
  }
  if (!opening) slice(0, length, 0, height);
  else {
    for (const s of [-1, 1]) {
      slice(s * (half + inner) * 0.5, half - inner, 0, height);
      box(f, 0.129, 2.192, 0.302, dark(), s * inner, 0, 0);
      box(f, 0.051, 2.075, 0.308, brass(), s * (inner - 0.051), 0, 0);
      box(f, 0.192, 0.153, 0.351, brass(), s * inner, 2.003, 0);
    }
    slice(0, opening, 2.16, height - 2.16);
    box(f, opening + 0.226, 0.112, 0.349, dark(), 0, 2.148, 0);
    box(f, opening + 0.263, 0.042, 0.349, brass(), 0, 2.257, 0);
  }
  box(f, length, 0.117, 0.287, steel(), 0, height - 0.141, 0);
  box(f, length, 0.038, 0.299, old(), 0, height - 0.037, 0);
  return f;
}
function wainscot(g, x, z, yaw, width = 1.08) {
  const f = at(x, 0, z, yaw, g);
  box(f, width, 1.24, 0.041, dark(), 0, 0.837, 0);
  box(f, width - 0.082, 1.154, 0.023, ink(), 0, 0.88, 0.026);
  for (const s of [-1, 1]) box(f, 0.034, 1.24, 0.073, brass(), s * (width * 0.5 - 0.023), 0.837, 0.02);
  hoop(f, 0, 1.444, 0.048, 0.333, 0.009, brass());
  hoop(f, 0, 1.444, 0.048, 0.39, 0.012, brass());
  pin(f, 0, 1.444, 0.052, 0.256, brass(), 8);
  for (const z of [-1, 1]) for (const x of [-1, 1]) pin(f, x * 0.325, 1.444 + z * 0.423, 0.051, 0.063, brass());
}
function shades(g, x, z, w, h, yaw = 0) {
  const f = at(x, 0, z, yaw, g);
  const fabric = mat('wool', 0x833345);
  for (let i = 0; i < 7; i++) {
    const fold = cyl(f, w * 0.12, w * 0.132, h, fabric, 0.138 * w * (i - 3), 0.047, 0, 9);
    fold.scale.z = 0.628;
  }
  box(f, w * 1.208, 0.116, 0.198, brass(), 0, h - 0.139, 0);
  box(f, w * 1.132, 0.062, 0.173, old(), 0, 0.574, 0);
}
function roomLamp(a, x, z, y = 2.71, scale = 1) {
  const g = at(x, y, z, 0, a.fixed);
  g.scale.setScalar(scale);
  rod(g, [0, 0.466, 0], [0, 0, 0], 0.012, dark());
  cyl(g, 0.128, 0.201, 0.158, old(), 0, -0.122, 0, 18);
  cyl(g, 0.223, 0.182, 0.208, bulb(), 0, -0.32, 0, 24);
  hoop(g, 0, -0.162, 0, 0.231, 0.019, brass(), true);
  hoop(g, 0, -0.31, 0, 0.181, 0.011, brass(), true);
  egg(g, 0, -0.333, 0, 0.062, 0.063, 0.062, old());
  halo(g, 0, -0.234, 0, 1.328, 0xffb560, 0.293);
  a.lamp(x, y - 0.373, z, 6.4, 6.915, 0xffd497);
}
export function desk(a, x, z, w, h = 0.716, d = 0.854, yaw = 0) {
  const g = at(x, 0, z, yaw, a.fixed);
  box(g, w, h - 0.08, d * 0.884, walnut(), 0, 0, 0, 1.113);
  for (const u of [-1, 1]) {
    box(g, 0.097, h, 0.18, dark(), u * (w * 0.5 - 0.082), 0, d * 0.411);
    box(g, 0.032, h * 0.813, 0.04, brass(), u * (w * 0.5 - 0.086), 0.063, d * 0.516);
  }
  box(g, w + 0.044, 0.042, d, old(), 0, h - 0.082, 0);
  box(g, w + 0.066, 0.053, d + 0.022, mat('woodtable', 0xdf9b64), 0, h - 0.052, 0, 1.37);
  box(g, w + 0.061, 0.016, d + 0.027, brass(), 0, h - 0.051, 0);
  const turned = Math.abs(sin(yaw)) > 0.51;
  a.block(x, z, turned ? d : w, turned ? w : d, h);
  shade(g, 0, 0.009, 0, w * 1.713, d * 2.446);
  return g;
}
function lobby(a) {
  const g = a.fixed;
  box(g, 15.544, 0.093, 6.347, mat('parquet', 0xd2ac8b), 0, -0.09, 10.913, 1.115);
  box(g, 3.913, 0.016, 7.716, red(), 0, -0.007, 11.488, 1.33);
  for (const i of [-1, 1]) box(g, 0.072, 0.01, 7.73, brass(), i * 1.693, 0.001, 11.482);
  boundary(a, 0, 14.112, 15.541, 3.238, false, 3.274);
  for (const i of [-1, 1]) boundary(a, 7.735 * i, 10.934, 6.419, 3.244, true, 2.071);
  span(a, 0, 10.882, 15.741, 6.624, 0.16, walnut(), 3.17);
  for (const z of [8.531, 10.887, 13.219]) box(g, 15.509, 0.202, 0.176, dark(), 0, 3.031, z);
  const ticket = desk(a, -3.382, 10.992, 2.92, 0.683, 0.925);
  for (const x of [-1, 1]) box(ticket, 0.112, 1.647, 0.111, old(), x * 1.354, 0.599, 0.307);
  box(ticket, 2.931, 0.115, 0.193, old(), 0, 2.123, 0.307);
  for (let n = -5; n <= 5; n++)
    if (Math.abs(n) > 1) rod(ticket, [n * 0.219, 0.651, 0.309], [n * 0.219, 2.171, 0.309], 0.009, brass());
  plaque(ticket, 'TICKETS', 0, 1.948, 0.315, 1.623, 0.331);
  plaque(ticket, 'LAST SHOW', 0, 0.319, 0.441, 1.425, 0.269, 0, 'cream');
  for (let j = 0; j < 5; j++)
    box(ticket, 0.156, 0.021, 0.223, j % 2 === 0 ? linen() : ruby(), -0.74, 0.681 + j * 0.021, 0.03);
  for (let k = 0; k < 4; k++) {
    const x = 2.811 + k * 0.71;
    const luggage = at(x, 0.004, 11.842, 0, g);
    box(
      luggage,
      0.638,
      0.394,
      0.501,
      mat('rubber', [0x743c30, 0x23596a, 0xa47649, 0x516759][k]),
      0,
      0.033,
      0,
      0.85,
    );
    for (const i of [-1, 1]) box(luggage, 0.045, 0.407, 0.515, old(), 0.224 * i, 0.027, 0);
    for (const i of [0.113, 0.352]) box(luggage, 0.65, 0.026, 0.524, brass(), 0, i, 0);
    rod(luggage, [-0.066, 0.486, 0], [0.069, 0.486, 0], 0.021, dark());
    for (const x of [-1, 1]) rod(luggage, [x * 0.067, 0.43, 0], [x * 0.067, 0.485, 0], 0.007, brass());
    shade(luggage, 0, 0.007, 0, 1.163, 1.18);
    a.block(x, 11.842, 0.646, 0.513, 0.448);
  }
  plaque(g, 'HILL VAN', 2.835, 0.243, 12.127, 0.45, 0.113, 0, 'cream');
  for (const x of [-5.782, 5.782]) {
    const shelf = desk(a, x, 9.067, 1.477, 0.627, 0.66);
    if (x < 0) plaque(shelf, 'PROGRAMME', 0, 0.374, 0.32, 1.061, 0.217);
    else {
      box(shelf, 1.094, 0.223, 0.037, steel(), 0, 0.25, 0.317);
      for (const row of [-1, 1]) {
        box(shelf, 1.104, 0.013, 0.041, brass(), 0, 0.355 + 0.109 * row, 0.319);
        box(shelf, 0.219, 0.009, 0.013, brass(), row * 0.386, 0.356, 0.341);
      }
      for (const i of [-1, 0, 1]) pin(shelf, i * 0.149, 0.359, 0.349, i ? 0.054 : 0.079, brass(), i ? 5 : 8);
    }
    if (x > 0) continue;
    for (let i = -3; i <= 3; i++) {
      const o = box(shelf, 0.171, 0.027, 0.217, linen(), i * 0.182, 0.628, 0.099);
      o.rotation.y = sin(i * 1.88) * 0.06;
      box(shelf, 0.123, 0.007, 0.047, i % 2 === 0 ? steel() : signal(), i * 0.182, 0.655, 0.136);
    }
    poster(shelf, x < 0 ? 'THE PILOT' : 'SEA GATE', 0, 1.501, -0.268, 0, x > 0);
  }
  for (const x of [-4.141, 4.141]) roomLamp(a, x, 11.629, 2.824);
  plaque(g, 'STAR THEATRE', 0, 2.554, 7.965, 2.116, 0.326);
  for (const s of [-1, 1]) {
    wainscot(g, 2.116 * s, 7.889, 0);
    shades(g, s * 1.42, 7.974, 0.422, 2.294);
  }
}
function poster(g, label, x, y, z, yaw, sunset = false) {
  const m = painted(
    'poster ' + label,
    384,
    512,
    (c, w, h) => {
      c.fillStyle = '#f2d0a0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = sunset ? '#953e29' : '#103348';
      c.fillRect(7, 7, w - 14, h - 14);
      c.fillStyle = sunset ? '#fcd06d' : '#50a3aa';
      c.beginPath();
      c.arc(197, 203, 135, 0, tau);
      c.fill();
      c.fillStyle = sunset ? '#e66838' : '#18314f';
      c.beginPath();
      c.arc(216, 188, 108, 0, tau);
      c.fill();
      for (let i = 0; i < 27; i++) {
        c.fillStyle = '#f9dc96';
        const u = 33 + ((i * 53) % 303),
          v = 37 + ((i * 83) % 186);
        const r = i % 3 ? 1 : 3;
        c.fillRect(u - r, v, r * 2, r * 2);
      }
      c.fillStyle = '#ecc78c';
      c.beginPath();
      c.moveTo(70, 301);
      c.lineTo(327, 301);
      c.lineTo(284, 347);
      c.lineTo(103, 347);
      c.fill();
      c.fillRect(139, 252, 113, 54);
      c.fillRect(161, 231, 26, 29);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = '#232847';
        c.fillRect(150 + 19 * i, 262, 11, 23);
      }
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#f29b68';
        c.fillRect(42 + 16 * j, 357 + j * 10, 307 - j * 39, 5);
      }
      c.fillStyle = '#ffe3a0';
      c.textAlign = 'center';
      c.font = 'bold 53px Georgia';
      c.fillText(label, 192, 459, 334);
    },
    0.476,
  );
  const f = at(x, y, z, yaw, g);
  box(f, 1.057, 1.416, 0.065, old(), 0, -0.708, 0);
  return plate(f, 0, 0, 0.039, 1.021, 1.36, m);
}
function facade(a) {
  const g = at(0, 0, 14.261, 0, a.fixed);
  const title = painted(
    'marquee',
    1024,
    146,
    (c, w, h) => {
      c.fillStyle = '#132836';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ffbc62';
      c.lineWidth = 3;
      c.strokeRect(3, 3, w - 6, h - 6);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffdfa2';
      c.font = 'bold 106px Georgia';
      c.fillText('S E A   G A T E', 512, 74, 915);
    },
    1.516,
  );
  box(g, 6.328, 0.929, 1.225, cobalt(), 0, 2.405, 0.513);
  plate(g, 0, 2.889, 1.132, 5.652, 0.788, title);
  for (const s of [-1, 1]) {
    box(g, 5.825, 0.217, 0.247, steel(), s * 4.723, 3.147, 0.021);
    box(g, 5.987, 0.059, 0.255, brass(), s * 4.695, 3.302, 0.021);
    for (const x of [1.971, 4.667, 7.176]) {
      box(g, 0.464, 3.461, 0.53, cobalt(), x * s, 0, 0.114);
      box(g, 0.293, 3.593, 0.126, brass(), x * s, 0.02, 0.359);
      box(g, 0.206, 3.68, 0.186, steel(), x * s, 0.03, 0.369);
      egg(g, x * s, 3.812, 0.34, 0.135, 0.159, 0.137, bulb());
      a.block(x * s, 14.367, 0.472, 0.569, 3.579);
    }
    poster(g, s > 0 ? 'THE PILOT' : 'SEA GATE', 3.351 * s, 1.466, 0.205, 0, s < 0);
    wainscot(g, s * 5.932, 0.194, 0, 1.497);
    for (let i = -12; i <= 12; i++) {
      const b = egg(g, i * 0.231, 2.407, 0.553 + 0.421 * s, 0.041, 0.061, 0.041, bulb(), 6);
      b.castShadow = false;
    }
    pin(g, s * 2.116, 1.62, 0.446, 0.185, bulb(), 8);
    halo(g, s * 2.116, 1.619, 0.445, 0.915, 0xffbf50, 0.19);
  }
  a.block(0, 14.744, 6.317, 1.271, 3.345, 2.376);
  a.lamp(0.02, 2.177, 14.717, 6.883, 7.719, 0xffda88);
}
function row(a, x, z, yaw) {
  const f = at(x, 0, z, yaw, a.fixed);
  const gold = brass();
  const velvet = ruby();
  for (const i of [-1, 1]) {
    box(f, 0.064, 0.526, 0.251, dark(), 0.361 * i, 0, 0.016);
    box(f, 0.104, 0.052, 0.656, walnut(), 0.364 * i, 0.517, 0.014);
    box(f, 0.113, 0.016, 0.663, gold, 0.364 * i, 0.514, 0.011);
    for (const d of [-1, 1]) box(f, 0.085, 0.069, 0.216, steel(), 0.361 * i, 0, 0.119 * d);
    disc(f, i * 0.356, 0.373, 0.151, 0.044, 0.023, gold, 9);
    a.block(x + 0.357 * i, z, 0.094, 0.575, 0.55);
  }
  box(f, 0.718, 0.052, 0.556, old(), 0, 0.289, -0.015);
  cushion(f, 0, 0.391, 0.026, 0.683, 0.126, 0.661, velvet, 0.041);
  const back = cushion(f, 0, 0.701, -0.347, 0.728, 0.744, 0.178, velvet, 0.053);
  back.rotation.x = -0.121;
  box(f, 0.72, 0.034, 0.144, gold, 0, 0.978, -0.373);
  box(f, 0.597, 0.431, 0.042, walnut(), 0, 0.463, -0.432);
  const mark = z === 4.876 ? 'C' : z === 3.133 ? 'B' : 'A';
  const label = mark === 'C' && Math.abs(x - 2.481) < 0.01 ? 'cream' : 'night';
  plaque(f, mark, 0, 0.712, -0.482, 0.181, 0.173, PI, label);
  plaque(f, mark, 0, 0.847, -0.194, 0.152, 0.129, 0, label);
  shade(f, 0, 0.008, 0, 1.298, 1.278);
  a.block(x, z, 0.689, 0.631, 0.452, 0.284);
  a.block(x, z - cos(yaw) * 0.346, 0.734, 0.176, 1.073, 0.314);
}
function starball(a) {
  const g = a.fixed;
  for (const [top, base, y, h, m] of [
    [1.143, 1.203, 0, 0.081, steel()],
    [1.022, 1.052, 0.081, 0.061, brass()],
    [0.924, 0.963, 0.142, 0.33, dark()],
    [0.961, 0.893, 0.472, 0.084, old()],
    [0.815, 0.887, 0.556, 0.064, brass()],
    [0.529, 0.709, 0.621, 0.214, steel()],
    [0.34, 0.395, 0.835, 0.411, old()],
    [0.38, 0.34, 1.226, 0.051, brass()],
  ])
    cyl(g, top, base, h, m, 0, y, 0, 44);
  for (let j = 0; j < 40; j++) {
    const b = at(0, 0, 0, (PI * j) / 20, g);
    box(b, 0.03, j % 5 === 0 ? 0.169 : 0.081, 0.019, j % 5 ? brass() : cool(), 0, 0.219, 0.937);
  }
  for (const side of [-1, 1]) {
    rod(g, [side * 0.246, 0.826, 0], [side * 0.499, 1.573, 0], 0.062, old());
    rod(g, [side * 0.339, 1.101, 0], [side * 0.569, 1.612, 0], 0.02, brass());
    tube(g, [side * 0.312, 1.584, 0], [side * 0.567, 1.584, 0], 0.101, 0.099, brass());
  }
  hoop(g, 0, 1.578, 0, 0.481, 0.05, old());
  hoop(g, 0, 1.578, 0, 0.529, 0.026, brass());
  wheel(g, 0, 0.541, 1.02, 0.219, 0, jade());
  wheel(g, 1.024, 0.541, 0, 0.211, PI / 2);
  wheel(g, 0, 0.484, -1.019, 0.208, PI, brass());
  a.round(0, 0, 1.087, 1.327);
  a.round(0, 0, 0.53, 2.683, 1.164);
  const machine = at(0, 1.582, 0, 0, a.live);
  const body = at(0, 0, 0, 0, machine);
  tube(body, [0, -0.817, 0], [0, 0.817, 0], 0.183, 0.187, steel(), 24);
  for (let i = -4; i <= 4; i++) hoop(body, 0, i * 0.133, 0, 0.227, 0.02, i % 2 ? old() : brass(), true);
  for (const side of [-1, 1]) {
    const y = 0.792 * side;
    egg(body, 0, y, 0, 0.362, 0.363, 0.362, dark(), 20);
    for (const j of [-1, 1]) hoop(body, 0, y + j * 0.109, 0, 0.351, 0.012, brass(), true);
    for (let i = 0; i < 18; i++) {
      const socket = at(0, y, 0, (i * tau) / 9, body);
      const aim = at(0, 0, 0, 0, socket);
      aim.rotation.x = i % 2 === 0 ? 0.311 : -0.311;
      disc(aim, 0, 0, 0.359, 0.074, 0.083, old(), 12);
      hoop(aim, 0, 0, 0.403, 0.067, 0.009, brass(), false, 10);
      disc(aim, 0, 0, 0.404, 0.048, 0.006, i % 3 === 1 ? bulb() : cool(), 10);
    }
  }
  machine.rotation.x = 0.628;
  a.props.ball = weld(body);
  a.animate((dt, t) => {
    body.rotation.y = t * 0.041;
  });
  a.lamp(0, 1.341, 1.389, 1.28, 3.862, 0xffae5a);
}
function curtainWall(a) {
  const g = a.fixed;
  boundary(a, 0, 7.735, 15.55, 3.923, false, 2.71, ink());
  boundary(a, 0, -7.735, 15.55, 3.923, false, 2.71, ink());
  for (const s of [-1, 1]) boundary(a, s * 7.735, 0, 15.54, 3.923, true, 2.31, ink());
  const inner = at(0, 0, 0, 0, g);
  for (let i = 0; i < 4; i++) {
    const panel = at(0, 0, 0, (i * PI) / 2, inner);
    plaque(panel, ['HALL', 'ORRERY', 'BOOTH', 'SOUND'][i], 0, 2.511, 7.587, 1.527, 0.263, PI);
    for (const s of [-1, 1]) {
      shades(panel, s * 1.683, 7.553, 0.519, 2.56);
      for (const x of [2.31, 4.629, 6.875]) {
        box(panel, 0.211, 3.099, 0.261, old(), x * s, 0, 7.501);
        box(panel, 0.076, 2.913, 0.086, brass(), x * s, 0.126, 7.337);
        egg(panel, x * s, 1.449, 7.293, 0.091, 0.223, 0.091, bulb());
      }
      wainscot(panel, 3.489 * s, 7.548, PI, 1.359);
      for (const z of [5.605, 6.213]) pin(panel, s * z, 1.464, 7.522, 0.149, brass(), 8).rotation.y = PI;
    }
  }
  for (const [x, z] of [
    [-5.11, -5.06],
    [5.125, -5.015],
    [-5.091, 5.043],
    [5.049, 5.08],
  ]) {
    const p = at(x, 0, z, 0, g);
    cyl(p, 0.117, 0.23, 2.823, steel(), 0, 0, 0, 12);
    cyl(p, 0.182, 0.212, 0.255, brass(), 0, 0, 0, 12);
    egg(p, 0, 2.782, 0, 0.189, 0.189, 0.187, bulb());
    halo(p, 0, 2.759, 0, 1.41, 0xfda64b, 0.351);
    a.round(x, z, 0.185, 2.826);
    a.lamp(x, 2.573, z, 5.851, 6.713);
  }
  // Slate cornice supporting a real projection surface.
  const lip = spandrel(7.292);
  const rim = mesh(g, lip, dark(), 0, 3.119, 0);
  rim.rotation.x = PI / 2;
  hoop(g, 0, 3.078, 0, 7.388, 0.116, brass(), true, 80);
  hoop(g, 0, 2.933, 0, 7.387, 0.072, old(), true, 80);
  for (let i = 0; i < 64; i++) {
    const t = (i * tau) / 64;
    egg(g, sin(t) * 7.345, 2.863, cos(t) * 7.345, 0.033, 0.056, 0.033, signal(), 6).castShadow = false;
  }
}
function spandrel(r) {
  const square = new T.Shape();
  square.moveTo(-7.719, -7.719);
  square.lineTo(7.719, -7.719);
  square.lineTo(7.719, 7.719);
  square.lineTo(-7.719, 7.719);
  square.closePath();
  const hole = new T.Path();
  hole.absarc(0, 0, r, 0, tau, true);
  square.holes.push(hole);
  return new T.ShapeGeometry(square, 58);
}
function roof(a) {
  const g = a.fixed;
  const shell = mesh(
    g,
    new T.SphereGeometry(7.712, 64, 29, 0, tau, 0, PI / 2),
    mat('slate', 0x488788),
    0,
    3.101,
    0,
  );
  const uv = shell.geometry.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 20, uv.getY(j) * 6);
  hoop(g, 0, 3.926, 0, 7.723, 0.091, jade(), true, 72);
  for (let i = 0; i < 24; i++) {
    const t = (i * tau) / 24,
      path = [];
    for (let k = 0; k <= 22; k++) {
      const b = 0.127 + (1.417 * k) / 22,
        r = cos(b) * 7.721;
      path.push([r * sin(t), 3.091 + 7.722 * sin(b), r * cos(t)]);
    }
    arc(g, path, i % 4 === 0 ? 0.067 : 0.027, jade(), 22);
  }
  cyl(g, 0.563, 0.711, 0.293, brass(), 0, 10.742, 0, 20);
  egg(g, 0, 11.249, 0, 0.206, 0.261, 0.207, bulb());
  const panel = mesh(g, spandrel(7.632), mat('slate'), 0, 3.919, 0);
  panel.rotation.x = -PI / 2;
}
function house(a) {
  box(a.fixed, 15.602, 0.049, 15.604, midnight(), 0, -0.046, 0, 1.178);
  for (let n = -1; n <= 1; n += 2) {
    for (const axis of [0, 1]) {
      const g = at(0, 0, 0, (axis * PI) / 2, a.fixed);
      box(g, 0.041, 0.012, 15.292, brass(), n * 0.883, 0.002, 0);
    }
  }
  for (const r of [1.772, 1.904, 6.915]) hoop(a.fixed, 0, 0.005, 0, r, 0.011, brass(), true, 88);
  for (const [x, z, yaw] of seats) row(a, x, z, yaw);
  curtainWall(a);
  roof(a);
  starball(a);
  const g = desk(a, -0.621, -6.023, 2.144, 0.443, 0.737);
  wheel(g, 0.02, 0.499, 0.428, 0.211);
  for (const j of [-1, 0, 1]) cyl(g, 0.086, 0.102, 0.056, j === 0 ? cool() : brass(), j * 0.476, 0.443, 0, 18);
}
function wings(a) {
  const g = a.fixed;
  for (const s of [-1, 1]) {
    const x = s * 12.866;
    const tone = s < 0 ? mat('wool', 0x7d4542) : cobalt();
    for (const k of [-1, 1]) boundary(a, x, k * 5.343, 10.247, 3.219, false, 2.041, tone);
    boundary(a, 17.905 * s, 0, 10.773, 3.221, true, 1.948, tone);
    span(a, x, 0, 10.441, 10.934, 0.299, mat('shingle'), 3.117);
    box(g, 10.441, 0.052, 10.934, walnut(), x, 3.084, 0);
    box(g, 10.119, 0.102, 10.693, s < 0 ? red() : mat('parquet', 0xd8b28f), x, -0.098, 0, 1.213);
    for (const z of [-3.529, 0, 3.529]) box(g, 10.257, 0.108, 0.106, brass(), x, 2.978, z);
    for (const z of [-2.381, 2.381]) roomLamp(a, x, z, 2.716);
    for (const k of [-1, 1]) {
      wainscot(g, x + 2.613 * k, -5.199, 0, 1.68);
      wainscot(g, x + 2.613 * k, 5.199, PI, 1.68);
    }
    plaque(g, s < 0 ? 'SOUND ROOM' : 'ORRERY', x, 2.491, 5.488, 2.319, 0.352);
  }
  boundary(a, 0, -12.467, 9.951, 3.113, false, 2.184, ink());
  for (const s of [-1, 1]) boundary(a, s * 4.939, -10.112, 4.793, 3.113, true, 0, ink());
  span(a, 0, -10.163, 10.155, 5.103, 0.116, mat('slate'), 3.037);
  box(g, 9.799, 0.123, 4.766, mat('cedar'), 0, -0.118, -10.114, 1.188);
  for (const x of [-2.615, 2.615]) roomLamp(a, x, -10.319, 2.628);
}
// Wayfinding is part of the building. The geography survives a
// different approach to the gallery doors than the one used at entry.
function exterior(a) {
  const g = a.fixed;
  const pelmet = (x, z, angle, label, width = 2.124) => {
    const p = at(x, 0, z, angle, g);
    plaque(p, label, 0, 2.534, 0.041, width, 0.313);
    for (const s of [-1, 1]) {
      const u = s * (width * 0.5 + 0.158);
      pin(p, u, 2.547, 0.071, 0.087, brass(), 8);
    }
  };
  for (const side of [-1, 1]) {
    const label = side > 0 ? 'ORRERY' : 'SOUND ROOM';
    pelmet(side * 7.881, 10.934, (side * PI) / 2, 'TICKET HALL');
    pelmet(side * 12.866, -5.482, PI, label);
    pelmet(side * 18.044, 0, (side * PI) / 2, label);
    const window = at(side * 7.849, 0, 0, (side * PI) / 2, g);
    for (const k of [-1, 1]) {
      const u = -10.934 * side + 2.107 * k;
      box(window, 1.528, 1.715, 0.053, old(), u, 0.939, 0);
      box(window, 1.422, 1.642, 0.057, dark(), u, 0.974, 0);
      for (let j = 0; j < 4; j++) {
        const v = u + (j - 1.5) * 0.342;
        box(window, 0.311, 1.489, 0.056, ink(), v, 1.021, 0.016);
        rod(window, [v, 1.042, 0.051], [v, 2.521, 0.052], 0.008, brass());
      }
      for (const l of [1.071, 1.337, 2.208, 2.537]) box(window, 1.439, 0.044, 0.046, brass(), u, l, 0.036);
      const sun = at(u, 1.787, 0.068, 0, window);
      disc(sun, 0, 0, 0, 0.313, 0.026, steel(), 24);
      hoop(sun, 0, 0, 0.025, 0.324, 0.014, brass());
      disc(sun, 0, 0, 0.029, 0.176, 0.023, brass(), 24);
      if (side === k) disc(sun, 0.062, 0.044, 0.048, 0.144, 0.014, steel(), 24);
      else pin(sun, 0, 0, 0.057, 0.201, old(), 12);
      box(window, 1.772, 0.137, 0.173, cobalt(), u, 0.882, 0.061);
    }
  }
  pelmet(0, -12.621, PI, 'BOOTH');
}
export function building(a) {
  lobby(a);
  facade(a);
  house(a);
  wings(a);
  exterior(a);
}
