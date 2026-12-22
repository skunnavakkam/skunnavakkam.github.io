// A roofless theatre. The audience sits on the boat seats collected at the
// end of each summer. A tall filing cabinet forms the west side of the booth.
import {
  at,
  flat,
  mat,
  rod,
  box,
  cyl,
  arc,
  ring,
  disc,
  egg,
  brass,
  iron,
  blue,
  red,
  cedar,
  line,
  paint,
  face,
  dice,
  object,
  slack,
  plaque,
} from './shore-art.js';
import { roof, bench, post, pot, bulbs, crate, barrel, pennants, flag } from './shore-joinery.js';
import { platforms, facePath } from './shore-headlands.js';

const { PI } = Math;
export const apron = platforms[1].y;
const h = apron,
  stageX = 25.754,
  back = -20.378;
export const stageZ = back;
export const stageFace = stageX;
export const clothWidth = 4.613,
  clothHeight = 2.123,
  clothY = h + 1.466;
const velvet = () => mat('sail', 0xa23626);
const trim = () => mat('stucco', 0xead8ae);
function velvetFold(g, side) {
  const p = at(2.785 * side, 0, 0, 0, g);
  for (let j = 0; j < 11; j++) {
    const r = j / 10;
    const x = side * 0.838 * (r - 0.5),
      d = j % 2 ? 0.127 : 0.239;
    const tint = mat('sail', [0x9f362b, 0x81201b, 0x9b2b22, 0x94231e][j % 4]);
    const u = side * (0.103 + 0.411 * (r - 0.5));
    arc(
      p,
      [
        [x, 0.241, d],
        [u, 0.851, d + 0.301],
        [x, 2.092, d + 0.21],
        [x, 3.021, d],
      ],
      0.089,
      tint,
      15,
    );
  }
  for (let i = 0; i < 3; i++)
    ring(p, side * 0.106, 0.824 + i * 0.027, 0.568, 0.296, 0.021, brass(), true).scale.y = 0.59;
  const tassel = at(-0.19 * side, 0.721, 0.622, 0, p);
  cyl(tassel, 0.017, 0.044, 0.231, brass(), 0, -0.206, 0);
  egg(tassel, 0, 0.007, 0, 0.037, 0.039, 0.037, brass());
}
function proscenium(a) {
  const g = a.fixed,
    u = stageX,
    z = back;
  const p = at(u, h, z, 0, g);
  box(p, 6.985, 0.241, 1.383, cedar(0x965233), 0, 0.001, 0.241);
  box(p, 6.99, 0.046, 1.402, mat('deck', 0xd89659), 0, 0.232, 0.243);
  box(p, 6.912, 2.861, 0.176, blue(), 0, 0.219, -0.14);
  box(p, 5.132, 2.473, 0.094, iron(), 0, 0.218, -0.001);
  for (const s of [-1, 1]) {
    box(p, 0.093, 2.298, 0.067, brass(), s * 2.357, 0.351, 0.083);
    box(p, 4.808, 0.088, 0.054, brass(), 0, 1.427 + s * 1.107, 0.081);
    velvetFold(p, s);
    const w = 3.314 * s;
    box(p, 0.26, 2.904, 0.884, mat('siding', 0x1e6769), w, 0.241, 0.041);
    for (const k of [0.273, 0.317, 1.867, 2.542, 2.708, 2.965]) box(p, 0.317, 0.047, 0.968, trim(), w, k, 0.052);
    const theatre = at(w, 0.961, 0.599, 0, p);
    for (const side of [-1, 1]) rod(theatre, [side * 0.115, 0, 0], [side * 0.115, 0.382, 0.081], 0.017, brass());
    box(theatre, 0.262, 0.251, 0.152, iron(), 0, 0.333, 0);
    box(
      theatre,
      0.188,
      0.171,
      0.027,
      flat(0xf9d289, { emissive: 0xeb994c, emissiveIntensity: 0.59 }),
      0,
      0.371,
      0.079,
    );
    box(theatre, 0.314, 0.049, 0.242, brass(), 0, 0.586, 0);
    a.block(u + w, z + 0.08, 0.416, 0.972, h + 3.222, h);
    a.lamp(u + w, h + 1.531, z + 0.874, 0xffb957, 0.393, 1.842);
  }
  a.block(u, z + 0.241, 6.99, 1.391, h + 0.28, h);
  a.block(u, z - 0.041, 6.863, 0.392, h + 3.132, h);
  a.block(u, z + 0.429, 6.882, 2.467, h + 3.613, h + 2.938);
  box(p, 6.989, 0.311, 1.754, blue(), 0, 2.793, 0.177);
  plaque(p, 0, 2.938, 1.059, 3.128, 0.274, 'THE LITTLE LANTERN', 0, '#26394b');
  box(p, 6.914, 0.041, 0.069, brass(), 0, 2.76, 1.044);
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.789;
    egg(p, x, 2.791, 0.739, 0.431, 0.196, 0.127, velvet(), 10);
  }
  roof(g, u, h + 3.147, z + 0.183, 7.495, 2.352, 0.743, 0x973e28, 0xd68254);
  for (const x of [-3.23, -2.893, -2.556, -2.219, -1.882, 1.882, 2.219, 2.556, 2.893, 3.23]) {
    egg(
      p,
      x,
      2.933,
      1.091,
      0.042,
      0.042,
      0.042,
      flat(0xf9dab8, { emissive: 0xf7b673, emissiveIntensity: 0.804 }),
      7,
    );
  }
  const card = paint(
    'lantern-house',
    1330,
    612,
    (c, w, h) => {
      c.fillStyle = '#234850';
      c.fillRect(0, 0, w, h);
      const r = dice(76103);
      for (let j = 0; j < 89; j++) {
        c.fillStyle = r() < 0.427 ? '#ebb35c' : '#c8cfa3';
        c.beginPath();
        c.arc(r() * w, r() * h, r() * 2.3 + 0.661, 0, 2 * PI);
        c.fill();
      }
      c.strokeStyle = '#d4a85e';
      c.lineWidth = 4;
      c.strokeRect(32, 32, w - 64, h - 64);
      c.strokeStyle = '#bc8e49';
      c.lineWidth = 2;
      c.strokeRect(45, 45, w - 90, h - 90);
      c.fillStyle = '#f8d592';
      c.textAlign = 'center';
      c.font = 'bold 48px Georgia,serif';
      c.fillText('B O T T L E     R O C K', w * 0.5, 156);
      c.fillStyle = '#faedcf';
      c.font = 'italic bold 106px Georgia,serif';
      c.fillText('The Last Saturday', w * 0.5, 313);
      c.fillStyle = '#d6b976';
      c.font = 'italic 52px Georgia,serif';
      c.fillText('Four tales on a single reel', w * 0.5, 414);
      c.fillStyle = '#f4d89f';
      c.font = 'bold 31px Georgia,serif';
      c.fillText('I R I S       •       T H E   S U N   R O O M S', w * 0.5, 506);
      for (const x of [112, 1218])
        for (const y of [112, 500]) {
          c.strokeStyle = '#ca9256';
          c.lineWidth = 4;
          c.beginPath();
          c.arc(x, y, 35, 0, 2 * PI);
          c.stroke();
          c.beginPath();
          c.arc(x, y, 16, 0, 2 * PI);
          c.fill();
        }
    },
    0.582,
  );
  const screen = face(a.live, u, clothY, z + 0.071, clothWidth, clothHeight, card);
  a.cinema = { screen, card };
}
function gallery(a) {
  const g = a.fixed;
  // The top of the iron cabinet has space for a rat under the soffit.
  // Cats can get onto it from either the packing cases or the outside sill.
  const x = 22.756,
    z = -12.276;
  const q = at(x, h, z, 0, g);
  const m = mat('siding', 0x52756e);
  box(q, 1.437, 2.084, 1.16, m, 0, 0, 0);
  box(q, 1.542, 0.071, 1.261, cedar(), 0, 2.039, 0);
  a.block(x, z, 1.532, 1.257, h + 2.108, h, 'wall');
  const front = at(0, 0, -0.588, PI, q);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const u = (j - 0.5) * 0.693,
        v = 0.192 + 0.323 * i;
      box(front, 0.665, 0.291, 0.069, cedar(0x9f6c4f), u, v - 0.135, 0);
      box(front, 0.331, 0.089, 0.021, brass(), u, v - 0.032, 0.059);
      disc(front, u, v, 0.081, 0.043, 0.044, iron());
    }
  crate(g, 21.365, h, -16.433, 1.094, 0.547, 1.114);
  crate(g, 21.516, h, -15.029, 1.022, 1.074, 1.028);
  crate(g, 21.297, h, -13.741, 1.097, 1.594, 1.088);
  for (const [u, v, w, d, r] of [
    [21.365, -16.433, 1.094, 1.114, 0.547],
    [21.516, -15.029, 1.022, 1.028, 1.074],
    [21.297, -13.741, 1.097, 1.088, 1.594],
  ]) {
    a.block(u, v, w, d, h + r, h, 'landing');
    object(g, 'leaves', u - 0.327, h + r, v - 0.247, 0.18, 0.324);
  }
  const stair = at(21.429, h, -12.243, 0, g);
  box(stair, 1.218, 2.037, 1.106, mat('siding', 0x236862), 0, 0, 0);
  box(stair, 1.217, 0.072, 1.107, cedar(), 0, 2.037, 0);
  a.block(21.429, -12.243, 1.22, 1.107, h + 2.108, h, 'wall');
  const west = at(21.429, h, -12.254, -PI * 0.5, g);
  box(west, 1.231, 0.322, 0.077, blue(), 0, 1.104, 0.602);
  plaque(west, 0, 1.249, 0.644, 1.146, 0.196, 'The Lantern');
  const walkway = at(24.193, h, -12.273, 0, g);
  box(walkway, 1.414, 0.112, 1.22, cedar(), 0, 1.998, 0);
  a.block(24.193, -12.273, 1.413, 1.221, h + 2.108, h + 1.998, 'landing');
  for (const s of [-1, 1]) {
    box(walkway, 0.079, 2.103, 0.081, blue(), 0.458, 0, s * 0.548);
    a.block(24.65, -12.273 + s * 0.548, 0.078, 0.078, h + 2.09, h);
    box(q, 1.263, 0.294, 0.151, blue(), 0, 2.106, 0.486 * s);
    a.block(x, z + 0.486 * s, 1.263, 0.294, h + 2.407, h + 2.096);
  }
  const soffit = at(x, h + 2.304, z, 0, g);
  box(soffit, 1.271, 0.542, 1.089, mat('siding', 0xcb5840), 0, 0, 0);
  box(soffit, 1.41, 0.09, 1.263, trim(), 0, 0.47, 0);
  for (const i of [-1, 1]) {
    box(soffit, 0.134, 0.411, 1.132, cedar(), i * 0.482, 0.021, 0);
    for (const z of [-0.381, 0.381]) {
      disc(soffit, i * 0.641, 0.218, z, 0.035, 0.025, brass()).rotation.y = PI * 0.5;
    }
  }
  a.block(x, z, 1.296, 1.116, h + 2.864, h + 2.303, 'wall');
  roof(g, x, h + 2.886, z, 1.647, 1.697, 0.476, 0x9f4529);
  // Landing immediately behind the projection lens.
  const booth = at(25.992, h, -12.263, 0, g);
  box(booth, 1.311, 2.571, 0.988, mat('siding', 0x1c5a5f), 0, 0, 0);
  box(booth, 1.427, 0.061, 1.13, cedar(), 0, 2.553, 0);
  a.block(25.992, -12.263, 1.42, 1.123, h + 2.613, h, 'wall');
  for (const side of [-1, 1]) {
    const border = at(0, 0.016, 0.531 * side, side === 1 ? 0 : PI, booth);
    box(border, 1.12, 0.652, 0.041, mat('sail', 0x854233), 0, 1.711, 0);
    plaque(border, 0, 2.055, 0.043, 1.049, 0.345, 'FILM', 0, '#243e4b');
    for (const i of [-1, 1]) box(border, 0.082, 2.544, 0.056, trim(), i * 0.562, 0, 0);
    box(border, 0.854, 1.49, 0.093, mat('oak', 0x864f31), 0, 0.08, 0);
    disc(border, -0.343, 0.728, 0.087, 0.057, 0.039, brass());
  }
  const motor = at(0, 2.617, 0.27, 0, booth);
  box(motor, 1.047, 0.082, 0.483, blue(), 0, 0, 0);
  for (const u of [-0.397, 0.397]) {
    disc(motor, u, 0.206, 0.011, 0.193, 0.141, iron(), 23);
    ring(motor, u, 0.201, -0.061, 0.174, 0.013, brass());
    for (const v of [-1, 1]) {
      disc(motor, u, 0.206, v * 0.081, 0.088, 0.024, cedar());
      disc(motor, u, 0.206, v * 0.098, 0.026, 0.024, brass());
    }
  }
  const reel = at(0, 0.207, 0, 0, motor);
  for (let j = 0; j < 2; j++)
    rod(reel, [-0.39, j * 0.265 - 0.137, 0], [0.39, j * 0.265 - 0.137, 0], 0.014, line());
  box(motor, 0.397, 0.146, 0.191, red(), 0, 0.096, 0);
  plaque(motor, 0, 0.17, -0.101, 0.34, 0.103, 'FEED', PI, '#753830');
  for (const [x, z, scale] of [
    [22.762, -12.271, 0.73],
    [25.981, -12.247, 0.634],
  ]) {
    const q = at(x, h + 2.094, z, 0, g);
    rod(q, [0.641 * scale, 0, 0], [0.641 * scale, 2.395 * scale, 0], 0.023, iron());
    flag(a, x + 0.641 * scale, h + 2.031 + 2.395 * scale, z, scale * 0.914, '#bd3927');
  }
  slack(g, [26.379, h + 3.542, -12.245], [26.719, h + 0.343, -12.552], 0.156, 0.014, line());
}
function booth(a) {
  const x = 29.469,
    z = -17.822,
    g = a.fixed;
  const q = at(x, h, z, -PI * 0.5, g);
  box(q, 1.793, 0.694, 1.139, mat('siding', 0xb4462d), 0, 0, 0);
  box(q, 1.841, 0.074, 1.334, cedar(), 0, 0.688, 0.07);
  box(q, 1.783, 1.884, 0.168, mat('siding', 0xb4462d), 0, 0.619, -0.471);
  for (const side of [-1, 1]) {
    box(q, 0.072, 2.481, 0.076, trim(), side * 0.817, 0, 0.474);
    box(q, 0.131, 2.381, 0.124, blue(), side * 0.834, 0, -0.471);
    box(q, 0.105, 1.813, 0.061, brass(), side * 0.778, 0.574, -0.371);
  }
  box(q, 1.822, 0.369, 1.341, blue(), 0, 2.087, 0);
  plaque(q, 0, 2.278, 0.684, 1.644, 0.274, 'PAY HERE', 0, '#1a5964');
  for (const dir of [-PI * 0.5, PI * 0.5])
    plaque(q, 0.929 * Math.sign(dir), 2.272, 0, 1.071, 0.243, 'Tickets', dir, '#1c5253');
  roof(g, x, h + 2.514, z, 1.687, 2.212, 0.677, 0x19596f, 0xf1d2a6, true);
  a.block(x, z, 1.336, 1.855, h + 0.771, h);
  a.block(x + 0.451, z, 0.221, 1.786, h + 2.295, h);
  a.block(x, z, 1.438, 1.971, h + 2.627, h + 2.069);
  a.lamp(x - 0.16, h + 1.288, z, 0xffe6b2, 0.467, 2.881);
  const bell = at(0.58, 0.762, 0.26, 0, q);
  cyl(bell, 0.093, 0.114, 0.042, iron(), 0, 0, 0);
  egg(bell, 0, 0.059, 0, 0.089, 0.047, 0.089, brass());
  cyl(bell, 0.018, 0.026, 0.062, iron(), 0, 0.089, 0);
  object(q, 'mug', -0.623, 0.764, 0.11, 0.111, 0.423);
  plaque(q, 0, 1.286, -0.363, 1.383, 0.578, 'One smile', 0, '#8f462d');
  return q;
}
export function theatre(a) {
  const g = a.fixed;
  facePath(a, 25.449, -16.188, h, 9.421, 9.926);
  const wall = at(0, 0, 0, 0, g);
  for (const [x, z] of [
    [20.972, -20.741],
    [30.017, -20.681],
    [29.96, -11.642],
  ]) {
    post(wall, x, h, z, 3.131, cedar(0xb87149), 0.081);
    cyl(wall, 0.111, 0.107, 0.195, brass(), x, h + 3.069, z);
    egg(wall, x, h + 3.29, z, 0.084, 0.093, 0.084, blue());
    a.pillar(x, z, 0.092, h + 3.341, h);
  }
  const finial = [20.982, h + 3.13, -20.74],
    tower = [23.207, h + 3.582, -12.126],
    tip = [29.96, h + 3.143, -11.642];
  bulbs(g, finial, tower, 0.612, 17);
  pennants(g, [20.978, h + 3.038, -20.737], [23.227, h + 3.392, -12.11], 0.54, 9, 0.349);
  bulbs(g, [30.016, h + 3.11, -20.653], tip, 0.615, 16);
  bulbs(g, tower, tip, 0.413, 14);
  for (const x of [22.973, 28.586]) {
    const z = -15.397;
    bench(a, x, h, z, PI);
  }
  for (const [x, z] of [
    [21.221, -19.774],
    [23.116, -11.659],
    [29.577, -20.339],
    [29.684, -14.557],
    [27.578, -11.769],
  ])
    pot(g, x, h, z, 0.991, 'marigold');
  barrel(g, 27.414, h, -12.237, 0.566);
  a.pillar(27.414, -12.237, 0.183, h + 0.566, h);
  const house = at(26.443, h + 3.517, -12.056, 0, g);
  box(house, 3.174, 0.589, 0.131, red(), 0, 0, 0);
  for (const s of [-1, 1])
    plaque(house, 0, 0.284, s * 0.072, 3.093, 0.491, 'BOTTLE ROCK', s > 0 ? 0 : PI, '#992e26');
  for (const u of [-1.366, 1.366]) {
    box(house, 0.067, 2.03, 0.072, cedar(), u, -1.772, 0);
    egg(house, u, 0.607, 0, 0.053, 0.068, 0.054, brass());
  }
  proscenium(a);
  gallery(a);
  a.ticketBooth = booth(a);
}
