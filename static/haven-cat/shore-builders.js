import {
  T,
  at,
  box,
  cyl,
  disc,
  ring,
  egg,
  rod,
  arc,
  flat,
  mat,
  line,
  brass,
  iron,
  cedar,
  join,
  clamp,
  plaque,
  panel,
  shade,
} from './shore-art.js';
import { farther, dune, millrace } from './shore-millrace.js';
import { inlet, current } from './shore-locks.js';
import { sand } from './shore-coast.js';
const { PI, sin, cos, hypot, max, min } = Math;
const x = inlet;
const wood = () => cedar(0x934324);
const enamel = () => mat('stucco', 0x257770);
const twine = () => flat(0x886346);
const ruby = () => flat(0xc33926);
const foam = () => flat(0xdccc92);
export const drawZ = 25.783;
export const berth = [x + 0.128, 26.589];
export const pail = [54.228, 29.871];
export const pedal = [x + 0.626, 30.143];
function drum(a, g, u, z, r, h, ripples = 6) {
  const y = sand(u, z);
  const p = at(u, y, z, 0, g);
  const golden = dune(0xe9ba7d),
    wet = dune(0xb88447);
  cyl(p, r, r * 1.289, h + 0.132, golden, 0, -0.142, 0, 15);
  cyl(p, r * 1.046, r * 1.119, h * 0.137, wet, 0, h * 0.735, 0, 15);
  cyl(p, r * 1.105, r * 1.043, h * 0.089, golden, 0, h * 0.814, 0, 15);
  for (let j = 0; j < ripples; j++) {
    const arc = at(0, 0, 0, (j * PI * 2) / ripples, p);
    box(arc, r * 0.383, r * 0.33, r * 0.394, golden, 0, h - 0.018, r * 0.791);
    if (j % 2 === 0) {
      egg(arc, 0, h * 0.557, r * 1.113, r * 0.077, r * 0.162, 0.014, flat(0x805137), 8);
      egg(arc, 0, h * 0.449, r * 1.134, r * 0.157, r * 0.045, 0.029, flat(0xb98e6a), 7);
    }
  }
  a.pillar(u, z, r * 1.081, y + h + 0.023, y - 0.133);
  shade(p, 0, 0.043, 0, r * 2.777, r * 2.666, 0.373);
  return p;
}
function spout(a) {
  const g = a.fixed;
  const brassware = at(x, sand(x, 30.312), 30.312, PI, g);
  const h = sand(x, 30.312);
  box(brassware, 0.581, 0.877, 0.159, enamel(), 0, -0.088, 0);
  for (let j = 0; j < 9; j++) {
    const u = ((j % 3) - 1) * 0.146,
      v = 0.136 + Math.floor(j / 3) * 0.136;
    box(brassware, 0.14, 0.131, 0.014, j % 2 ? foam() : enamel(), u, v, 0.092);
    disc(brassware, u, v + 0.068, 0.105, 0.032, 0.017, j % 2 ? enamel() : foam(), 8);
  }
  box(brassware, 0.619, 0.049, 0.193, wood(), 0, 0.767, 0);
  plaque(brassware, 0, 0.671, 0.087, 0.527, 0.133, 'SANDY FEET', 0, '#296565');
  disc(brassware, 0, 0.409, 0.117, 0.089, 0.037, brass());
  arc(
    brassware,
    [
      [0, 0.41, 0.113],
      [0, 0.409, 0.286],
      [0, 0.332, 0.386],
      [0, 0.265, 0.386],
    ],
    0.026,
    brass(),
    11,
  );
  cyl(brassware, 0.046, 0.054, 0.049, brass(), 0, 0.233, 0.385);
  cyl(brassware, 0.021, 0.02, 0.112, brass(), 0, 0.431, 0.25);
  ring(brassware, 0, 0.521, 0.251, 0.063, 0.012, ruby(), true);
  box(brassware, 1.117, 0.072, 0.423, wood(), 0, -0.078, 0.183);
  for (let i = 0; i < 9; i++) box(brassware, 0.048, 0.026, 0.361, cedar(), (i - 4) * 0.061, -0.039, 0.174);
  a.block(x, 30.313, 0.592, 0.182, h + 0.809, h - 0.142);
  const button = at(pedal[0], sand(...pedal), pedal[1], 0, g);
  box(button, 0.367, 0.044, 0.309, wood(), 0, -0.019, 0);
  box(button, 0.341, 0.033, 0.284, brass(), 0, 0.019, 0);
  for (let i = -2; i <= 2; i++) box(button, 0.019, 0.014, 0.23, iron(), i * 0.047, 0.049, 0);
  a.block(pedal[0], pedal[1], 0.359, 0.298, sand(...pedal) + 0.054, sand(...pedal) - 0.06);
  const bucket = at(pail[0], sand(...pail), pail[1], -0.316, g);
  cyl(bucket, 0.101, 0.126, 0.208, ruby(), 0, 0.008, 0, 14);
  cyl(bucket, 0.114, 0.119, 0.054, foam(), 0, 0.071, 0, 13);
  ring(bucket, 0, 0.019, 0, 0.124, 0.014, brass(), true, 18);
  arc(
    bucket,
    [
      [-0.121, 0.039, 0],
      [-0.156, 0.136, 0.193],
      [0, 0.158, 0.221],
      [0.156, 0.136, 0.191],
      [0.121, 0.039, 0],
    ],
    0.008,
    brass(),
    12,
  );
  box(bucket, 0.141, 0.027, 0.027, cedar(), 0, 0.149, 0.218);
  cyl(bucket, 0.046, 0.071, 0.024, foam(), 0, 0.211, 0, 13);
  shade(bucket, 0, 0.041, 0, 0.446, 0.489);
  a.pillar(pail[0], pail[1], 0.117, sand(...pail) + 0.229, sand(...pail) - 0.045);
  const water = at(x, h + 0.237, 29.926, 0, a.live);
  cyl(water, 0.029, 0.037, 0.291, flat(0x6ca8ad), 0, -0.291, 0, 7);
  for (let j = 0; j < 6; j++)
    egg(water, 0.044 * sin(j * 0.712), -0.27 - 0.022 * cos(j), 0.027 * cos(j), 0.012, 0.029, 0.016, foam(), 7);
  join(water);
  return water;
}
function wheel(a, u, s) {
  const z = 25.514,
    y = sand(u, z) + 0.178;
  const g = at(u, y, z, PI * 0.5, a.fixed);
  const r = 0.163;
  for (const k of [-1, 1]) {
    const n = at(0, 0, k * 0.169, 0, g);
    box(n, 0.064, 0.356, 0.049, wood(), 0, -0.293, 0);
    box(n, 0.334, 0.044, 0.087, cedar(), 0, -0.174, 0);
    disc(n, 0, 0, 0, 0.047, 0.077, brass());
    a.pillar(u + k * 0.169, z, 0.041, y + 0.064, y - 0.288);
  }
  const p = at(u, y, z, PI * 0.5, a.live);
  const rim = cedar(0xcb7741);
  for (const d of [-0.106, 0.106]) {
    ring(p, 0, 0, d, r, 0.021, rim);
    ring(p, 0, 0, d, r * 0.651, 0.009, wood());
    for (let j = 0; j < 4; j++) box(p, 0.012, r * 2, 0.016, wood(), 0, -r, d).rotation.z = j * PI * 0.25;
  }
  disc(p, 0, 0, 0, 0.046, 0.393, brass());
  for (let j = 0; j < 12; j++) {
    const t = at(0, 0, 0, (j * PI) / 6, p);
    box(t, 0.066, 0.027, 0.225, j % 3 ? rim : enamel(), 0, r, 0);
  }
  join(p);
  const o = at(u - s * 0.297, y - 0.086, z, 0, a.fixed);
  box(o, 0.189, 0.438, 0.059, wood(), 0, -0.139, 0);
  box(o, 0.148, 0.399, 0.023, foam(), 0, -0.123, 0.028);
  box(o, 0.152, 0.107, 0.024, enamel(), 0, 0.139, 0.034);
  for (let j = 0; j < 8; j++)
    box(o, j === 6 ? 0.124 : 0.042, 0.008, 0.023, iron(), -0.041, -0.081 + j * 0.041, 0.047);
  for (const sign of [-1, 1]) box(o, 0.023, 0.39, 0.049, wood(), sign * 0.081, -0.114, 0.057);
  const arrow = at(u - s * 0.297, y - 0.144, z + 0.091, 0, a.live);
  box(arrow, 0.173, 0.031, 0.04, ruby(), 0, -0.012, 0);
  const link = at(u, y, z, 0, a.fixed);
  const post = [inlet - u + s * 0.487, 0.576, 0.264];
  rod(link, [-s * 0.148, 0, 0], post, 0.009, twine());
  rod(link, [-s * 0.153, 0.059, 0.002], [post[0], post[1] + 0.051, post[2]], 0.006, line());
  return (dt, v, reset) => {
    p.rotation.z += v * dt * 17;
    arrow.position.y = y - 0.153 + clamp(v * 0.977, 0, 0.34);
  };
}
function drawbridge(a) {
  const h = sand(x, drawZ);
  const g = at(x, h, drawZ, 0, a.fixed);
  for (const s of [-1, 1]) {
    const e = x + s * 0.507;
    drum(a, a.fixed, e, drawZ, 0.223, 0.547, 9);
    drum(a, a.fixed, e + s * 0.343, drawZ + 0.734, 0.194, 0.372, 7);
    const wall = at(e + s * 0.172, h, drawZ + 0.372, -s * 0.423, a.fixed);
    box(wall, 0.217, 0.509, 0.792, dune(0xd9a56f), 0, -0.221, 0);
    for (let i = -2; i <= 2; i++) box(wall, 0.197, 0.073, 0.084, dune(0xe6bf91), 0, 0.286, i * 0.13);
    box(g, 0.04, 0.623, 0.069, wood(), s * 0.277, 0, 0);
    box(g, 0.067, 0.041, 0.077, brass(), s * 0.277, 0.491, 0);
    ring(g, s * 0.507, 0.612, 0, 0.051, 0.009, brass());
    rod(g, [s * 0.492, 0.618, 0], [s * 0.273, 0.517, 0], 0.008, twine());
  }
  box(g, 0.672, 0.057, 0.113, cedar(0x814321), 0, 0.456, 0);
  plaque(g, 0, 0.491, 0.063, 0.462, 0.112, 'INWARD');
  plaque(g, 0, 0.491, -0.063, 0.462, 0.112, 'OUTWARD', PI);
  const lifting = at(x, h, drawZ, 0, a.live);
  for (let j = -3; j <= 3; j++) {
    box(lifting, 0.036, 0.236, 0.031, wood(), j * 0.068, 0, 0);
    box(lifting, 0.039, 0.023, 0.037, brass(), j * 0.068, 0.019, 0);
  }
  box(lifting, 0.482, 0.036, 0.043, brass(), 0, 0.143, 0);
  box(lifting, 0.466, 0.037, 0.046, wood(), 0, 0.031, 0);
  join(lifting);
  return (left, right) => {
    lifting.position.y = h + 0.036 + min(0.256, 0.986 * min(left, right));
    lifting.rotation.z = clamp((right - left) * 1.242, -0.31, 0.31);
  };
}
function colours(a) {
  const q = [flat(0x356691), flat(0xa85526), flat(0x2b7d68)];
  const flags = [];
  for (const s of [-1, 1]) {
    const u = x + s * 0.507,
      v = drawZ;
    const stand = at(u, sand(u, v) + 0.549, v, 0, a.live);
    cyl(stand, 0.01, 0.014, 0.432, cedar(0x714329), 0, 0, 0, 9);
    egg(stand, 0, 0.441, 0, 0.023, 0.023, 0.023, brass(), 8);
    flags.push(
      q.map((color) => {
        const flag = at(0, 0.381, 0, 0, stand);
        color.side = T.DoubleSide;
        panel(flag, color, [0, -0.071, 0], [0.31, -0.021, 0.05], [0.31, -0.019, 0.05], [0, 0.067, 0]);
        egg(flag, 0.073, -0.004, 0.011, 0.029, 0.027, 0.014, foam(), 8);
        return flag;
      }),
    );
  }
  return (i, t) => {
    for (const set of flags)
      for (let j = 0; j < 3; j++) {
        set[j].visible = i === j;
        set[j].rotation.y = -0.356 + 0.113 * sin(t * 4.193);
      }
  };
}
function packet(a) {
  const boat = at(0, 0, 0, 0, a.live);
  const paper = mat('sail', 0xf4e7b1, { side: T.DoubleSide });
  const inside = mat('sail', 0xb47544, { side: T.DoubleSide });
  const red = mat('sail', 0xc64824, { side: T.DoubleSide });
  for (const k of [-1, 1]) {
    const h = 0.066 * k;
    const low = [h * 0.747, 0.003, -0.094],
      far = [h * 0.747, 0.003, 0.094];
    const bow = [0, 0.109, -0.162],
      aft = [0, 0.109, 0.162];
    const peak = [0, 0.186, 0];
    panel(boat, paper, low, [h, 0.059, -0.121], [h, 0.059, 0.121], far);
    panel(boat, inside, [h, 0.059, -0.121], bow, aft, [h, 0.059, 0.121]);
    panel(boat, paper, low, bow, [h, 0.059, -0.121], low);
    panel(boat, paper, far, [h, 0.059, 0.121], aft, far);
    panel(boat, paper, [h, 0.059, -0.121], peak, [h, 0.059, 0.121], [h, 0.059, 0.121]);
    panel(
      boat,
      red,
      [h * 1.021, 0.057, -0.115],
      [h * 0.764, 0.087, -0.088],
      [h * 0.764, 0.087, 0.088],
      [h * 1.021, 0.057, 0.115],
    );
    panel(boat, red, [h * 0.229, 0.156, -0.027], peak, [h * 0.229, 0.156, 0.027], [h * 0.229, 0.156, 0.027]);
  }
  join(boat);
  return boat;
}
export function port(a) {
  const water = spout(a);
  const race = at(0, 0, 0, 0, a.live);
  const streams = millrace(race);
  const axle = farther.map((u, i) => wheel(a, u, i === 0 ? -1 : 1));
  const lift = drawbridge(a);
  const crest = colours(a);
  const boat = packet(a);
  const flow = [0, 0];
  let last = null,
    measuring = null;
  const update = (dt, t, reset, running, journey) => {
    const { s } = a;
    const present = s.jetty > 0;
    race.visible = present;
    water.visible = running;
    boat.visible = s.jetty > 0 && s.jetty < 4;
    if (!reset && hypot(x - a.x, a.z - 27) > 29) return;
    water.rotation.y = t * 3.212;
    if (last !== s.shells) {
      measuring = current(s.shells);
      last = s.shells;
    }
    const rate = measuring;
    crest(['blue', 'kite', 'sea'].indexOf(s.pennant), t);
    const k = reset ? 1 : min(1, dt * 5.267);
    streams(s.shells, dt, t, rate, running, reset);
    for (let j = 0; j < 2; j++) {
      flow[j] += ((running ? rate.pull[j] : 0) - flow[j]) * k;
      axle[j](dt, flow[j], reset);
    }
    lift(...flow);
    if (boat.visible) {
      const z = journey ?? berth[1];
      const ahead = z < 25.239;
      const u = x + (ahead ? 0.108 * sin((z - 25.239) * 2.637) : 0);
      const y = max(a.level.value + 0.024, sand(u, z) + (running ? 0.042 : 0.022));
      boat.position.set(u, y + 0.006 * sin(t * 3.678), z);
      boat.rotation.x = ahead ? 0.083 : 0.153;
      boat.rotation.z = 0.038 * sin(t * 3.462);
      boat.rotation.y = ahead ? 0.144 * sin(t * 3.656) : 0.022;
    }
  };
  return { update, boat };
}
