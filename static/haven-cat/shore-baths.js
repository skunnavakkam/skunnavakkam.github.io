import {
  T,
  at,
  box,
  mat,
  flat,
  rod,
  cyl,
  turned,
  ring,
  disc,
  face,
  slack,
  egg,
  arc,
  dice,
  plaque,
  brass,
  blue,
  white,
  iron,
  cedar,
  linen,
  red,
  canvasTex,
  bollard,
  preserver,
  shade,
  coil,
  join,
} from './shore-art.js';

import { roof } from './shore-joinery.js';
import { view } from './shore-company.js';

const { PI, abs, sin, cos } = Math;
export const jet = [12.313, 26.456, 1.964],
  float = [18.617, 3.812];
export const forecasts = [47, 62, 89];
const [x, z, h] = jet;
const [u, v] = float;
export const boardView = () => view([x - 1.106, h + 1.091, z - 0.156], [x - 1.106, h + 0.864, z - 1.723], 54);
export const trophyView = () => view([x + 1.45, h + 1.09, z - 0.884], [x + 1.02, h + 0.886, z - 1.793], 37);
export const distanceView = (a) => view([x + 0.164, h + 1.741, z - 3.131], [u, a.level.value + 0.341, v], 32);
function timing(c, w, h, entry) {
  c.fillStyle = '#1c433f';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#cfbd91';
  c.lineWidth = 2;
  c.strokeRect(13, 13, w - 26, h - 26);
  c.textAlign = 'center';
  c.fillStyle = '#fbe6be';
  c.font = 'bold 58px Alegreya, Georgia, serif';
  c.fillText('The Minute Cup', w * 0.5, 89, w - 76);
  c.font = 'bold 27px Lato, sans-serif';
  c.fillText('DAYMARK   •   ANNUAL SWIM', w * 0.5, 139, w - 68);
  c.font = 'italic 34px Alegreya, Georgia, serif';
  c.fillText('From this pier to the raft and back.', w * 0.5, 209, w - 55);
  c.fillText('Nearest to your forecast wins.', w * 0.5, 257, w - 55);
  c.fillStyle = '#f4c579';
  c.font = 'bold 22px Lato, sans-serif';
  c.fillText('NO WATCHES     /     TWO SECONDS EITHER WAY', w * 0.5, 316, w - 59);
  c.strokeStyle = '#fef1d3a1';
  c.beginPath();
  c.moveTo(50, 356);
  c.lineTo(w - 50, 356);
  c.stroke();
  c.fillStyle = '#f7e8ba';
  c.font = 'bold 28px Alegreya, Georgia, serif';
  for (const [k, word] of ['Paddlers', 'Forecast', 'Elapsed'].entries()) c.fillText(word, [164, 366, 499][k], 414);
  for (const [j, row] of [['N. Clemens', '64', '68.7'], ['I. & K.', '1 hr', '1 hr'], entry].entries()) {
    c.font = 'italic 32px Alegreya, Georgia, serif';
    if (!row) continue;
    for (const [k, word] of row.entries()) c.fillText(word, [164, 366, 499][k], 477 + j * 62, k === 0 ? 211 : 116);
  }
  const r = dice(7561);
  for (let i = 0; i < 7107; i++) {
    c.fillStyle = i % 2 ? '#22604e44' : '#f2edcf0f';
    c.fillRect(w * r(), h * r(), 1 + r() * 5, 0.785 + 1.82 * r());
  }
}
function cup(g) {
  const m = brass();
  const o = at(0, 0, 0, 0, g);
  turned(
    o,
    0,
    0,
    0,
    [
      [0, 0],
      [0.102, 0],
      [0.101, 0.025],
      [0.039, 0.056],
      [0.013, 0.132],
      [0.086, 0.16],
      [0.128, 0.227],
      [0.153, 0.359],
      [0.139, 0.366],
      [0.117, 0.229],
      [0.041, 0.188],
      [0, 0.185],
    ],
    m,
    25,
  );
  for (const s of [1, -1]) {
    const p = [0.142 * s, 0.336, 0],
      q = [0.087 * s, 0.187, 0];
    arc(o, [p, [0.225 * s, 0.36, 0], [0.19 * s, 0.265, 0], q], 0.012, m, 13);
  }
  ring(o, 0, 0.352, 0, 0.149, 0.006, m, true);
  cyl(o, 0.141, 0.155, 0.052, cedar(0x75432b), 0, -0.052, 0);
  disc(o, 0, 0.285, 0.142, 0.048, 0.008, m);
  return o;
}
function pier(a) {
  const g = at(x, h, z, 0, a.fixed);
  box(g, 3.531, 0.15, 5.523, mat('deck', 0xb89275), 0, -0.15, -1.321);
  a.block(x, z - 1.321, 3.546, 5.522, h, 0, 'deck');
  for (const s of [-1, 1]) {
    box(g, 0.174, 0.247, 5.427, mat('bark', 0x957651), s * 1.592, -0.373, -1.321);
    for (const dz of [-4.002, -1.792, 1.24]) {
      cyl(g, 0.088, 0.103, 2.396, mat('bark', 0x6c5743), s * 1.61, -h, dz, 12);
      a.pillar(x + s * 1.61, z + dz, 0.092, 2.376);
      cyl(g, 0.108, 0.116, 0.094, white(), s * 1.61, 0.741, dz, 10);
    }
    slack(g, [s * 1.61, 0.692, 1.24], [s * 1.61, 0.692, -1.792], 0.228, 0.019);
    slack(g, [s * 1.61, 0.692, -1.792], [s * 1.61, 0.692, -4.002], 0.184, 0.019);
    for (const dz of [1.147, -1.779, -2.548]) box(g, 0.109, 2.341, 0.111, white(), s * 1.697, 0, dz);
    box(g, 0.161, 0.111, 3.937, red(), s * 1.71, 2.241, -0.661);
  }
  roof(g, 0, 2.329, -0.711, 3.966, 4.591, 0.682, 0x47766b, 0xf1d6a4, true);
  a.block(x, z - 1.372, 3.816, 5.823, h + 3.1, h + 2.198);
  plaque(g, 0, 2.166, 1.559, 2.836, 0.437, 'DAYMARK BATHS', 0, '#904633', '#ffd291');
  plaque(g, 0, 2.121, -3.014, 2.266, 0.313, 'DAYMARK BATHS', PI, '#904633', '#ffd291');
  preserver(g, 1.659, 1.069, 1.343, 0.311);
  for (const s of [-1, 1]) {
    const p = at(s * 1.093, 0, -1.853, 0, g);
    box(p, 0.935, 0.65, 0.348, blue(), 0, 0, 0);
    box(p, 1.023, 0.073, 0.441, cedar(), 0, 0.628, 0);
    a.block(x + s * 1.093, z - 1.852, 0.994, 0.407, h + 0.709, h);
    shade(g, s * 1.093, 0.007, -1.855, 1.482, 0.667);
    if (s === 1) {
      cup(at(0, 0.764, 0, 0, p));
      box(
        p,
        0.561,
        0.457,
        0.391,
        flat(0x76a4a5, { transparent: true, depthWrite: false, opacity: 0.14 }),
        0,
        0.712,
        0,
      );
      box(p, 0.61, 0.047, 0.437, blue(), 0, 1.142, 0);
      plaque(p, 0, 0.394, 0.178, 0.714, 0.148, 'THE CUP');
      a.block(x + s * 1.093, z - 1.852, 0.557, 0.386, h + 1.201, h + 0.663);
    } else {
      box(p, 1.047, 1.239, 0.064, cedar(), 0, 0.397, 0.247);
      a.block(x + s * 1.093, z - 1.606, 1.045, 0.067, h + 1.641, h + 0.392);
    }
  }
  a.on(() => {
    const p = a.p;
    if (!p.swimming || a.talking() || p.busy || abs(a.x - x) > 0.5 || cos(p.yaw) < 0.55) return;
    const foot = z - 4.066 - 0.199 * Math.ceil((h + 0.009 - p.pos.y) / 0.109);
    if (a.z >= foot - 0.082 && a.z < z - 4.115) p.jumpQueue = 0.115;
  });
  const map = canvasTex(594, 682, (c, w, h) => timing(c, w, h, null));
  face(
    a.live,
    x - 1.093,
    h + 1.044,
    z - 1.568,
    0.991,
    1.136,
    new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.29 }),
  );
  const blueRibbon = at(x + 1.096, h + 0.579, z - 1.647, 0.106, a.live);
  for (const s of [-1, 1])
    box(blueRibbon, 0.047, 0.217, 0.011, blue(), s * 0.035, -0.167, 0).rotation.z = 0.241 * s;
  disc(blueRibbon, 0, 0.082, 0.011, 0.081, 0.022, blue(), 12);
  disc(blueRibbon, 0, 0.081, 0.026, 0.052, 0.021, brass(), 18);
  const ladder = at(0, 0, -4.022, 0, g);
  for (const s of [-1, 1]) {
    arc(
      ladder,
      [
        [s * 0.618, -1.34, -0.236],
        [s * 0.618, 0.187, -0.236],
        [s * 0.618, 0.387, -0.015],
        [s * 0.618, 0.203, 0.232],
        [s * 0.618, -0.041, 0.232],
      ],
      0.036,
      brass(),
    );
    a.pillar(x + s * 0.618, z - 4.19, 0.049, h + 0.386);
  }
  for (let i = 0; i < 17; i++) {
    const y = 0.009 - 0.109 * i,
      dz = -4.066 - 0.199 * i;
    box(g, 1.113, 0.076, 0.213, cedar(), 0, y - 0.071, dz);
    a.block(x, z + dz, 1.12, 0.208, h + y, 0, 'stair');
  }
  box(g, 2.814, 0.007, 0.052, white(), 0, 0.004, -3.066);
  let last = '';
  a.on((dt, t, reset) => {
    const { s } = a;
    const key = [s.lap, s.foretime, s.medal].join('.');
    if (!reset && last === key) return;
    last = key;
    const row = !s.foretime ? null : ['Kite & guest', String(s.foretime), s.lap ? (s.lap / 10).toFixed(1) : '—'];
    timing(map.image.getContext('2d'), 594, 682, row);
    map.needsUpdate = true;
    blueRibbon.visible = !!s.medal;
  });
}
function raft(a) {
  const g = at(u, 0.8, v, 0, a.live);
  for (let j = 0; j < 17; j++)
    box(g, 3.137, 0.102, 0.146, cedar(j % 2 ? 0xd8b385 : 0xd5ac79), 0, -0.102, (j - 8) * 0.149);
  for (const s of [-1, 1]) {
    const t = s * 1.491;
    box(g, 0.149, 0.217, 2.449, white(), t, -0.248, 0);
    box(g, 2.92, 0.189, 0.123, white(), 0, -0.201, s * 1.184);
    box(g, 2.85, 0.041, 0.137, red(), 0, -0.137, s * 1.186);
    box(g, 0.217, 0.19, 2.453, blue(), s * 0.735, -0.272, 0);
  }
  for (const t of [-1.177, 1.177]) {
    bollard(g, t, 0, 1.027, 0.139);
    cyl(g, 0.031, 0.049, 1.616, white(), t, 0, -0.971);
    egg(g, t, 1.617, -0.971, 0.073, 0.073, 0.073, brass());
  }
  slack(g, [-1.178, 1.528, -0.971], [1.176, 1.528, -0.971], 0.073, 0.015);
  for (let i = 0; i < 9; i++) {
    const sign = i % 2 === 0;
    const x = (i - 4) * 0.244;
    const p = at(x, 1.474 + 0.043 * x * x, -0.968, 0.15 * sin(i), g);
    box(p, 0.216, 0.243, 0.012, sign ? red() : white(), 0, -0.262, 0);
    box(p, 0.216, 0.052, 0.013, sign ? white() : red(), 0, -0.128, 0);
  }
  const desk = at(0, 0, -0.894, 0, g);
  box(desk, 1.721, 0.417, 0.322, blue(), 0, 0, 0);
  box(desk, 1.812, 0.046, 0.417, white(), 0, 0.396, 0);
  box(desk, 0.424, 0.117, 0.216, cedar(), 0, 0.434, 0);
  plaque(desk, 0, 0.271, 0.164, 1.408, 0.192, 'THE HALF-WAY HOUSE');
  const rail = at(0, 0.086, 1.311, 0, g);
  for (const s of [-1, 1]) rod(rail, [s * 0.631, -0.097, -0.144], [s * 0.631, 0, 0], 0.026, brass());
  rod(rail, [-0.651, 0, 0], [0.651, 0, 0], 0.033, brass());
  preserver(g, -1.444, 0.116, -0.566, 0.201, PI * 0.5);
  coil(g, 0.786, 0.007, 0.817, 0.161, 0.009);
  join(g);
  const time = at(0, 0, 0, 0, a.live);
  const clock = at(0, 0.721, -0.849, 0, time);
  disc(clock, 0, 0, 0, 0.236, 0.093, cedar(0x7b5130), 28);
  disc(clock, 0, 0, 0.047, 0.217, 0.035, brass(), 32);
  disc(clock, 0, 0, 0.073, 0.192, 0.027, linen(), 32);
  for (let j = 0; j < 60; j++) {
    const q = at(0, 0, 0.088, 0, clock);
    q.rotation.z = (PI * j) / 30;
    const d = j % 5 === 0 ? 0.027 : 0.013;
    box(q, 0.0047, d, 0.004, iron(), 0, 0.188 - d, 0);
  }
  join(clock);
  const second = at(0, 0, 0.097, 0, clock),
    minute = at(0, 0, 0.098, 0, clock);
  box(second, 0.008, 0.193, 0.003, red(), 0, -0.022, 0);
  box(minute, 0.011, 0.128, 0.006, iron(), 0, -0.017, 0);
  disc(clock, 0, 0, 0.109, 0.013, 0.022, brass(), 12);
  const parts = [
    [a.block(u, v, 3.147, 2.518, 1, 0, 'deck'), 0],
    [a.block(u, v - 0.901, 1.81, 0.479, 1, 0), 0.981],
    ...[-1, 1].map((s) => [a.pillar(u + s * 1.177, v - 0.968, 0.049, 2), 1.618]),
  ];
  // Keep the dynamic ceiling in the player’s spatial index through the turn of the tide.
  for (const [c, top] of parts) c.envelope = { top: 1.62 + top };
  const ring = at(u, 0.9, v + 1.319, 0, a.live);
  disc(ring, 0, 0, 0, 0.107, 0.018, iron());
  disc(ring, 0, 0, 0.012, 0.069, 0.019, brass());
  function on(dt, t) {
    const y = a.level.value + 0.103;
    g.position.y = y;
    const duration = a.elapsed?.() || 0;
    second.rotation.z = (-PI * duration) / 30;
    minute.rotation.z = second.rotation.z / 60;
    time.position.set(u, y, v);
    for (const [c, top] of parts) c.top = y + top;
    ring.position.y = y + 0.066;
  }
  a.on(on);
}
export function baths(a) {
  pier(a);
  raft(a);
}
