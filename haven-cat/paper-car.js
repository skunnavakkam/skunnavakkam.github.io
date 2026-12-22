// A scrap-built interurban. The barrel roof and tall windows take cues
// from East Bay bridge trains (Western Railway Museum, Key System 187).
// This is the fair's own shortened, single-car design with a cab on top.
import { tau, lines, points, stops, offset, switches } from './paper-plan.js';
import {
  ink,
  cream,
  milk,
  straw,
  vermilion,
  peach,
  gold,
  jade,
  pine,
  ochre,
  wine,
  holder,
  typeset,
} from './paper-cut.js';

const { PI, sin, cos } = Math,
  quarter = PI / 2;
const lining = 0x7f372e,
  metal = 0x3e3740,
  body = 0xff891d,
  glass = 0xf9aa50;
export const deck = 0.932;
function windows(b) {
  for (const side of [-1, 1]) {
    const w = b.turn(0, 0, 0, quarter * side);
    w.block(0, 0.179, 0.388, 2.073, 0.262, 0.029, body);
    w.block(0, 0.216, 0.404, 2.063, 0.016, 0.008, lining);
    w.block(0, 0.394, 0.404, 2.063, 0.022, 0.008, vermilion);
    w.block(0, 0.43, 0.401, 2.094, 0.045, 0.026, cream);
    w.block(0, 0.472, 0.397, 2.081, 0.294, 0.013, cream);
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.278;
      w.block(x, 0.482, 0.407, 0.258, 0.275, 0.014, lining);
      w.front(x, 0.62, 0.416, 0.222, 0.241, i % 2 ? glass : 0xffce76, 'lit');
      w.front(x, 0.704, 0.417, 0.219, 0.065, 0xffea9b, 'lit');
      w.front(x, 0.663, 0.421, 0.227, 0.013, lining);
      w.front(x, 0.584, 0.421, 0.012, 0.15, lining);
      if (i % 2 === 0) {
        w.front(x + 0.036, 0.554, 0.42, 0.058, 0.09, 0xa74a28);
        w.disc(x + 0.025, 0.589, 0.42, 0.034, 0xa74a28, 7);
        w.disc(x + 0.024, 0.619, 0.42, 0.013, 0xa74a28, 5);
      }
      for (const dx of [-0.096, 0.096]) w.front(x + dx, 0.619, 0.425, 0.013, 0.194, 0xf8bc68, 'lit');
    }
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * 0.23;
      w.front(u, 0.707, 0.428, 0.015, 0.054, lining);
      w.arc(u, 0.666, 0.429, 0.028, 0, tau, 0.011, lining, 9);
      if (i === 1 || i === 4) {
        w.front(u + 0.023, 0.645, 0.43, 0.059, 0.044, cream);
        w.front(u + 0.023, 0.645, 0.431, 0.032, 0.007, wine);
      }
    }
    for (const dir of [-1, 1]) {
      const d = w.turn(0.864 * dir, 0, 0.41);
      d.block(0, 0.17, 0, 0.318, 0.582, 0.02, lining);
      for (const i of [-1, 1]) {
        d.block(i * 0.076, 0.183, 0.009, 0.138, 0.552, 0.021, body);
        d.front(i * 0.077, 0.594, 0.023, 0.092, 0.235, 0xffcf75, 'lit');
        d.front(i * 0.076, 0.325, 0.021, 0.097, 0.164, vermilion);
        d.front(i * 0.075, 0.324, 0.023, 0.081, 0.145, body);
        d.strut([i * 0.018, 0.32, 0.03], [i * 0.018, 0.465, 0.03], 0.007, cream, 5);
      }
      d.block(0, 0.116, 0.034, 0.325, 0.048, 0.125, ink);
      d.block(0, 0.155, 0.074, 0.327, 0.013, 0.047, cream);
    }
    w.label(0, 0.304, 0.423, 0.719, 0.131, 'EAST BAY', cream, wine, 'bold serif', false);
    for (const u of [-1, 1]) {
      w.disc(u * 0.529, 0.301, 0.418, 0.064, wine, 12);
      w.label(u * 0.529, 0.301, 0.426, 0.077, 0.051, '07', cream, wine, 'bold serif', false);
    }
  }
}
function ends(b) {
  for (const side of [-1, 1]) {
    const g = b.turn(0, 0, 0, side === 1 ? 0 : PI).turn(0, 0, 1.053);
    g.block(0, 0.16, 0.023, 0.779, 0.278, 0.137, body);
    g.block(0, 0.42, 0.026, 0.779, 0.337, 0.141, cream);
    g.block(0, 0.179, 0.104, 0.769, 0.044, 0.054, lining);
    g.block(0, 0.09, 0.139, 0.812, 0.076, 0.118, ink);
    g.block(0, 0.12, 0.163, 0.819, 0.021, 0.086, metal);
    for (const k of [-1, 0, 1]) {
      const x = 0.243 * k;
      g.front(x, 0.591, 0.101, 0.22, 0.258, pine);
      g.front(x, 0.601, 0.107, 0.187, 0.213, 0xffcb78, 'lit');
      g.front(x, 0.663, 0.118, 0.19, 0.012, lining);
      g.front(x, 0.692, 0.11, 0.178, 0.039, 0xffedac, 'lit');
      if (k) {
        g.strut([x - 0.05, 0.488, 0.114], [x + 0.03, 0.622, 0.114], 0.006, ink, 4);
        g.front(x, 0.323, 0.108, 0.173, 0.09, lining);
        g.label(x, 0.323, 0.11, 0.147, 0.072, '07', milk, lining, 'bold sans-serif', false);
        g.disc(x, 0.237, 0.122, 0.023, 0xff6536, 8, 'lit');
      }
    }
    g.label(
      0,
      0.752,
      0.102,
      0.548,
      0.068,
      side === 1 ? 'NIGHT FAIR' : 'BERKELEY',
      cream,
      ink,
      'bold sans-serif',
      false,
    );
    const lamp = g.turn(0, 0.352, 0.078, 0, quarter);
    lamp.tube(0, 0, 0, 0.09, 0.097, 0.052, ink, 12);
    lamp.tube(0, 0.052, 0, 0.089, 0.081, 0.023, gold, 12);
    lamp.tube(0, 0.076, 0, 0.063, 0.059, 0.008, side === 1 ? milk : vermilion, 12, 'lit');
    for (const k of [-1, 1]) {
      g.strut([k * 0.386, 0.167, 0.108], [k * 0.386, 0.652, 0.108], 0.009, metal);
      g.strut([k * 0.381, 0.164, 0.108], [k * 0.381, 0.622, 0.108], 0.005, gold);
    }
  }
}
function chassis(b) {
  b.block(0, 0.101, 0, 0.735, 0.079, 2.114, metal);
  b.block(0, 0.173, 0, 0.788, 0.597, 2.086, lining);
  for (const side of [-1, 1]) {
    const y = 0.116,
      u = side * 0.29;
    b.block(u, 0.103, 0, 0.072, 0.107, 1.763, ink);
    for (const z of [-0.752, 0.752]) {
      for (const dz of [-0.149, 0.149]) {
        const a = b.turn(u, y, z + dz, quarter * side, quarter);
        a.tube(0, 0, 0, 0.103, 0.103, 0.05, ink, 12);
        a.tube(0, 0.05, 0, 0.093, 0.093, 0.009, metal, 12);
        a.tube(0, 0.061, 0, 0.057, 0.057, 0.012, lining, 8);
      }
      b.block(side * 0.369, 0.089, z, 0.02, 0.057, 0.411, metal);
      b.block(side * 0.379, 0.105, z, 0.016, 0.045, 0.337, ink);
      for (const dz of [-0.149, 0.149]) {
        b.turn(side * 0.388, y, z + dz, quarter * side, quarter).tube(0, 0, 0, 0.028, 0.032, 0.014, ochre, 7);
      }
    }
  }
  b.block(0, 0.748, 0, 0.841, 0.045, 2.305, lining);
  b.block(0, 0.792, 0, 0.871, 0.021, 2.324, cream);
  const profile = (k) => [0.451 * sin(k), 0.789 + 0.116 * cos(k)];
  for (let i = -5; i < 5; i++) {
    const [x, h] = profile((i * PI) / 10),
      [u, v] = profile(((i + 1) * PI) / 10);
    b.face(
      [
        [x, h, 1.168],
        [u, v, 1.168],
        [u, v, -1.168],
        [x, h, -1.168],
      ],
      0x5d715b,
    );
    for (const d of [-1, 1])
      b.face(
        [
          [x, h, d * 1.168],
          [u, v, d * 1.168],
          [0, 0.789, d * 1.168],
        ],
        0x405748,
      );
  }
  for (let i = -3; i <= 3; i++) {
    const [x, h] = profile((i * PI) / 9);
    b.block(x, h - 0.004, 0, 0.018, 0.012, 2.33, 0x324841);
  }
  // The cab is the lid of a matchbox. Its footboard is flat and broad
  // enough to jump on from the street.
  b.card(0, 0.891, 0.06, 0.674, deck - 0.891, 1.956, 0xbb7644);
  for (let i = -4; i <= 4; i++) b.top(i * 0.069, deck + 0.0016, 0.06, 0.012, 1.907, 0x743b25);
  b.block(0, deck, 0.957, 0.473, 0.049, 0.133, ink);
  for (let j = -1; j <= 1; j++) b.tube(0.15 * j, deck + 0.041, 0.941, 0.029, 0.032, 0.035, j ? cream : peach, 8);
  b.block(0, 0.889, -0.981, 0.447, 0.083, 0.207, pine);
  for (let i = -2; i <= 2; i++) b.block(0.079 * i, 0.951, -0.977, 0.04, 0.049, 0.174, lining);
  for (let i = -1; i <= 1; i++) b.strut([i * 0.229, 0.947, 0.842], [i * 0.229, 1.032, 0.842], 0.009, gold);
  b.strut([-0.231, 1.032, 0.842], [0.231, 1.032, 0.842], 0.014, gold);
}
export function coach(b) {
  chassis(b);
  windows(b);
  ends(b);
}
export function tram(a) {
  const g = holder(a.group);
  const b = a.cut();
  coach(b);
  b.shadow(0, 0.012, 0, 1.732, 3.548);
  b.light(0, 0.013, 1.764, 1.31, 2.057);
  b.bake(g, 'Fair car seven');
  const beam = a.shop.glow(g, 0xffd079, 0.616, 0.35);
  beam.position.set(0, 0.352, 1.251);
  const cab = a.cut();
  cab.block(0, 0, 0, 0.062, 0.038, 0.207, lining);
  cab.face(
    [
      [-0.096, 0.018, 0.057],
      [0.096, 0.018, 0.057],
      [0, 0.018, 0.219],
    ],
    gold,
    'lit',
  );
  const control = cab.bake(g, 'Route selector');
  control.position.set(0, 1.042, 0.954);
  const lamp = a.lamp(0, 0.52, 0, 2.966, 3.168, 0xffc972);
  return { g, control, lamp };
}

function railHead(b, line, side, n) {
  const s = line.samples,
    top = 0.021 + 0.00024 * n;
  for (let k = 1; k < s.length; k++) {
    const a = s[k - 1],
      c = s[k];
    const p = (q, dx, h) => [q.x + cos(q.a) * (0.256 * side + dx), h, q.z - sin(q.a) * (0.256 * side + dx)];
    for (const [u, v, h, colour] of [
      [-0.041, 0.041, 0.006, metal],
      [-0.023, 0.023, top, 0xcfb79d],
      [-0.021, -0.009, top + 0.002, milk],
    ]) {
      b.face([p(a, u, h), p(a, v, h), p(c, v, h), p(c, u, h)], colour);
    }
  }
}
function station(a, b, id) {
  const stop = stops[id],
    { at: place, side, name } = stop;
  const [x, z] = offset(place, side * 1.173, 0),
    yaw = place[3];
  const g = b.turn(x, 0, z, yaw + (side < 0 ? PI : 0));
  g.card(0, 0, 0, 0.922, 0.089, 2.94, 0xcc9d69);
  g.top(-0.395, 0.094, 0, 0.09, 2.925, 0xffd768);
  g.top(-0.292, 0.096, 0, 0.023, 2.917, wine);
  for (let i = -5; i <= 5; i++) g.top(0, 0.091, i * 0.258, 0.912, 0.01, 0x704535);
  const horizontal = absSin(yaw);
  a.block(x, z, horizontal ? 2.94 : 0.922, horizontal ? 0.922 : 2.94, 0.089);
  const [px, pz] = offset([x, z, 0, yaw], 0.263 * side, -1.032);
  const pole = b.turn(px, 0.089, pz, yaw);
  pole.tube(0, 0, 0, 0.095, 0.064, 0.211, ink, 8);
  pole.tube(0, 0.198, 0, 0.036, 0.031, 1.226, pine, 8);
  pole.tube(0, 1.29, 0, 0.073, 0.094, 0.087, ochre, 8);
  pole.ball(0, 1.454, 0, 0.095, milk, 8, 'lit');
  pole.block(0, 0.891, 0, 1.076, 0.37, 0.064, pine);
  for (const q of [0, PI]) {
    const display = pole.turn(0, 0, 0, q);
    display.label(0, 1.08, 0.033, 1.033, 0.316, name.toUpperCase(), cream, 0x185956, 'bold serif');
  }
  pole.block(0, 0.573, 0, 0.268, 0.269, 0.046, wine);
  pole.label(0, 0.709, 0.026, 0.254, 0.261, String(Object.keys(stops).indexOf(id) + 1), milk, wine);
  pole.turn(0, 0, 0, PI).label(0, 0.709, 0.026, 0.254, 0.261, '07', milk, wine);
  a.round(px, pz, 0.057, 1.502);
  a.block(px, pz, horizontal ? 0.073 : 1.076, horizontal ? 1.076 : 0.073, 1.37, 0.977);
  const [u, v] = offset(place, side * 1.43, 1.05);
  const crate = b.turn(u, 0.089, v, yaw);
  crate.card(0, 0, 0, 0.31, 0.196, 0.52, 0xa95736);
  crate.card(0, 0.195, 0, 0.36, 0.038, 0.578, peach);
  crate.block(0, 0.021, 0, 0.32, 0.156, 0.14, 0x8a372c);
  a.block(u, v, horizontal ? 0.555 : 0.344, horizontal ? 0.344 : 0.555, 0.311);
  b.light(x, 0.011, z, 2.687, 2.821, ochre);
  a.lamp(px, 1.464, pz, 2.142, 2.93, 0xffca87);
}
const absSin = (x) => Math.abs(sin(x)) > 0.4;
function indication(b, left, right, id) {
  b.block(0, 0, 0, 1.397, 0.34, 0.069, pine);
  b.stamp(0, 0.171, 0.037, 1.356, 0.319, 'gate.' + id, 344, 80, (g, w, h) => {
    g.fillStyle = '#193c38';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffdd91';
    g.lineWidth = 2;
    g.strokeRect(3, 3, w - 6, h - 6);
    typeset(g, left.toUpperCase(), 99, 39, 114, 23, milk);
    typeset(g, right.toUpperCase(), w - 99, 39, 114, 23, milk);
    for (let k = 0; k < 2; k++) {
      g.save();
      if (k) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      g.beginPath();
      g.moveTo(35, 25);
      g.lineTo(18, 40);
      g.lineTo(35, 55);
      g.lineWidth = 6;
      g.strokeStyle = '#ffc562';
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#a45033';
    g.fillRect(w / 2 - 11, 15, 22, 48);
    typeset(g, id, w / 2, 39, 19, 26, milk);
  });
}
function turnout(a, b, id) {
  const {
    at: [x, z, , yaw],
    left,
    right,
  } = switches[id];
  const g = b.turn(x, 0, z, yaw + PI);
  g.shadow(0, 0.008, 0, 0.944, 1.061);
  g.card(0, 0, 0, 0.507, 0.039, 0.537, 0xa56b39);
  g.block(0, 0.041, 0, 0.444, 0.315, 0.401, jade);
  g.block(0, 0.353, 0, 0.479, 0.044, 0.452, ochre);
  g.block(0, 0.388, 0, 0.421, 0.02, 0.391, ink);
  g.block(0, 0.407, 0, 0.369, 0.009, 0.111, straw);
  g.label(0, 0.201, 0.202, 0.294, 0.226, id, gold, pine);
  for (const k of [-1, 1]) g.top(0.161 * k, 0.416, 0, 0.027, 0.104, cream);
  a.block(x, z, 0.486, 0.48, 0.402);
  const [u, v] = offset([x, z, 0, yaw], 0, 0.491);
  const sign = b.turn(u, 0, v, yaw + PI);
  sign.tube(0, 0, 0, 0.041, 0.03, 1.418, ink);
  sign.tube(0, 1.39, 0, 0.079, 0.071, 0.065, gold);
  indication(sign.turn(0, 0.991, 0), left, right, id);
  sign.ball(0, 1.51, 0, 0.073, milk, 8, 'lit');
  a.round(u, v, 0.04, 1.58);
  a.block(u, v, 1.389, 0.07, 1.329, 0.991);
  const arm = a.cut();
  arm.tube(0, 0, 0, 0.028, 0.026, 0.218, peach, 7);
  arm.ball(0, 0.241, 0, 0.061, vermilion, 8);
  const lever = arm.bake(a.group, 'Point ' + id);
  lever.position.set(x, 0.387, z);
  lever.rotation.y = yaw + PI;
  const vane = a.cut();
  vane.block(0, -0.023, 0, 0.17, 0.06, 0.049, ink);
  vane.front(0, 0.003, 0.026, 0.13, 0.026, gold, 'lit');
  vane.face(
    [
      [0.123, 0.003, 0.026],
      [0.044, 0.068, 0.026],
      [0.044, -0.062, 0.026],
    ],
    gold,
    'lit',
  );
  const blade = vane.bake(a.group, 'Switch vane');
  blade.position.set(u, 0.793, v);
  blade.rotation.y = yaw + PI;
  const rod = a.cut();
  rod.block(0, 0, -0.53, 0.052, 0.039, 1.11, 0xc69149);
  rod.top(0, 0.042, -0.52, 0.03, 0.914, cream);
  const tongue = rod.bake(a.group, 'Switch blade');
  const root = offset(
    [x, z, 0, yaw],
    id === 'A' ? -1.47 : id === 'E' ? -1.51 : 1.47,
    id === 'A' ? 0.57 : id === 'B' ? 0.54 : id === 'C' ? 0.46 : 0.44,
  );
  tongue.position.set(root[0], 0.021, root[1]);
  tongue.rotation.y = yaw + PI;
  let mark = 0;
  a.animate((dt, t, reset) => {
    const k = (a.s.forks >> points.indexOf(id)) & 1;
    const v = k ? 1 : -1;
    mark = reset ? v : v + (mark - v) * Math.exp(-14 * dt);
    lever.rotation.z = -0.694 * mark;
    blade.rotation.z = PI * (1 - mark) * 0.5;
    tongue.rotation.y = yaw + PI - 0.192 * mark;
  });
}
export function tracks(a) {
  const b = a.cut();
  for (const [i, line] of Object.values(lines).entries()) for (const k of [-1, 1]) railHead(b, line, k, i);
  b.bake(a.group, 'Nickel rail', false);
  const platforms = a.plate;
  for (const key of Object.keys(stops)) station(a, platforms, key);
  for (const id of points) turnout(a, platforms, id);
}
