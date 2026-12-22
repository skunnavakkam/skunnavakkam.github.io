import { navy, cream, milk, straw, gold, ochre, brick, wine, vermilion, jade, pine, noise } from './paper-cut.js';
import { storefront, lot, windowBay } from './paper-town.js';
import { garland } from './paper-sky.js';
import { cog } from './paper-works.js';
import { crossing, elevator } from './paper-lifts.js';

const { PI, sin } = Math,
  turn = PI * 0.5;
const steel = 0x365066,
  wood = 0xa25836,
  teal = 0x297673;
export const warehouse = [-15.708, -8.639, 3.701, 2.946, 0];
export const forge = [-15.761, -22.386, 6.787, 3.574, 0];
export const quay = [-23.781, -8.732, 3.152],
  loft = [-15.26, -8.649, 3.152],
  stack = [-14.858, -22.109, 3.713];
export const chain = [-23.214, -8.619, 3.347],
  caseLatch = [-16.716, -8.673, 3.293];
export const railDesk = [-16.579, -19.782, 0.554],
  board = [-15.051, -19.455, 0.398];
export const startMarks = [-20, -12.298];
function wharf(a, b) {
  const g = b.turn(quay[0], 0, quay[1]);
  const h = quay[2];
  g.card(0, h - 0.139, 0, 1.978, 0.139, 2.641, 0xcc935d);
  a.block(quay[0], quay[1], 1.978, 2.646, h, h - 0.139);
  for (let j = -6; j <= 6; j++) g.top(0, h + 0.004, j * 0.202, 1.971, 0.026, wood);
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      const x = u * 0.825,
        z = v * 1.161;
      g.block(x, 0, z, 0.156, h, 0.133, teal);
      g.block(x, 0.013, z, 0.252, 0.341, 0.219, wood);
      g.block(x, h - 0.239, z, 0.289, 0.135, 0.263, ochre);
      a.block(quay[0] + x, quay[1] + z, 0.181, 0.171, h);
    }
  for (const s of [-1, 1]) {
    for (const v of [-1, 1])
      g.strut([v * 0.832, 0.11, s * 1.166], [-v * 0.84, h - 0.183, s * 1.166], 0.052, 0x418b83);
    a.block(quay[0], quay[1] + s * 1.166, 1.802, 0.092, h - 0.073);
  }
  g.block(-0.909, h, 0, 0.082, 0.551, 2.628, wood);
  g.block(-0.908, h + 0.541, 0, 0.096, 0.052, 2.618, cream);
  a.block(quay[0] - 0.91, quay[1], 0.091, 2.62, h + 0.609, h);
  const post = g.turn(0.589, h, 0.114);
  post.block(0, 0, 0, 0.322, 0.148, 0.586, wine);
  post.block(0, 0.146, 0, 0.356, 0.047, 0.616, gold);
  post.turn(0, 0.196, 0, turn, -turn).label(0, 0, 0, 0.519, 0.264, 'WINCH', milk, pine);
  const dial = a.cut();
  cog(dial, 0, 0, 0, 0.094, 14, ochre, teal);
  const gear = dial.bake(a.group, 'The windlass');
  gear.rotation.x = -turn;
  gear.position.set(chain[0], h + 0.201, chain[1] + 0.185);
  a.animate((dt, t) => {
    gear.rotation.z = 0.1 * sin(t * 0.831);
  });
  const [x, z] = quay;
  a.lamp(x - 0.18, h + 0.423, z + 0.326, 1.296, 3.179, 0xffdb88);
}
function storehouse(a, b) {
  const { g, w, d, part, panel } = lot(a, b, warehouse);
  part(0, 0, -d / 2, w, 2.946, d, 0x965439);
  panel(0, 2.939, -d / 2, w + 0.173, 0.213, d + 0.217, 0xca8558);
  for (let i = -1; i <= 1; i++) {
    const k = g.turn(i * 1.138, 0, 0.013);
    k.front(0, 0.86, 0, 1.016, 1.52, pine);
    for (let j = 0; j < 7; j++) k.front(0, 0.197 + j * 0.172, 0.012, 1.006, 0.053, teal);
    windowBay(k, 0, 1.847, 0.021, 0.82, 0.789, wine, 3, i !== -1);
  }
  g.block(0, 1.324, 0.037, w, 0.301, 0.123, steel);
  g.label(0, 1.484, 0.101, 3.45, 0.242, 'C R A N E    •    S H E D', cream, pine, 'bold serif', false);
  for (const k of [-1, 1]) {
    const side = g.turn((w / 2) * k, 0, -d / 2, k * turn);
    for (let i = -1; i <= 1; i++) {
      windowBay(side, i * 0.834, 1.895, 0.026, 0.596, 0.672, steel, 2, i !== 1);
      side.front(i * 0.847, 0.841, 0.008, 0.771, 0.793, 0xd07445);
    }
    const crown = g.turn(0, 3.149, -d / 2, k * turn);
    for (const u of [-1, 1]) crown.block(u * 1.38, 0, 0, 0.101, 0.336, 2.62, teal);
    const [x, z] = warehouse;
    a.block(x, z + k * 1.371, 2.6, 0.104, 3.493, 3.148);
  }
  const valve = b.turn(caseLatch[0], 3.157, caseLatch[1]);
  valve.card(0, 0, 0, 0.438, 0.137, 0.532, brick);
  valve.turn(0, 0.14, 0, -turn, -turn).label(0, 0, 0, 0.468, 0.371, 'Nº 7', cream, pine);
  valve.tube(0, 0.137, 0.191, 0.083, 0.071, 0.079, gold, 7);
}
function foundry(a, b) {
  const { g, w, d, part, panel } = lot(a, b, forge);
  const iron = 0x3c5350,
    terracotta = 0xbb583c;
  part(0, 0, -d / 2, w, 3.507, d, terracotta);
  panel(0, 3.471, -d / 2, w + 0.082, 0.242, d + 0.048, 0x8d5443);
  for (let i = -2; i <= 2; i++) {
    const u = i * 1.276;
    g.block(u - 0.594, 0.033, 0.031, 0.089, 3.504, 0.117, wood);
    windowBay(g, u, 2.007, 0.017, 1.019, 1.159, iron, 3, i % 2 === 0);
    g.front(u, 1.048, 0.016, 1.096, 1.581, leather);
    g.front(u, 1.019, 0.018, 1.017, 1.559, i === -1 ? 0xffad5a : iron);
    for (let j = 0; j < 7; j++) g.front(u, 0.297 + j * 0.163, 0.021, 1.047, 0.044, i === -1 ? terracotta : teal);
  }
  g.block(0, 0.158, 0.029, w, 0.142, 0.048, iron);
  g.label(
    0,
    3.312,
    0.115,
    6.549,
    0.337,
    'W E S T     B E R K E L E Y     •     F O U N D R Y',
    milk,
    wine,
    'bold serif',
  );
  for (let j = -1; j <= 1; j++) {
    const roof = g.turn(-2.62, 3.711, -d / 2);
    const k = j * 1.114;
    roof.face(
      [
        [-0.619, 0, k - 0.5],
        [0.619, 0, k - 0.5],
        [0.619, 0.623, k + 0.398],
        [-0.619, 0.623, k + 0.398],
      ],
      teal,
    );
    roof.front(0, 0.31, k + 0.398, 1.239, 0.624, steel);
    roof.front(0, 0.338, k + 0.401, 1.089, 0.355, 0xffc369, 'lit');
    for (const side of [-0.619, 0.619])
      roof.face(
        [
          [side, 0, k - 0.5],
          [side, 0, k + 0.399],
          [side, 0.629, k + 0.399],
        ],
        steel,
      );
    a.block(forge[0] - 2.62, forge[1] + k, 1.236, 0.916, 4.319, 3.71);
  }
  for (let i = 0; i < 2; i++) {
    const x = -0.914 + 1.419 * i,
      z = -3.056;
    const stack = g.turn(x, 3.713, z);
    stack.tube(0, 0, 0, 0.253, 0.191, 1.534, wood, 12);
    for (let j = 0; j < 3; j++)
      stack.tube(0, 0.449 + j * 0.384, 0, 0.261 - j * 0.018, 0.248 - j * 0.018, 0.104, cream, 12);
    stack.tube(0, 1.516, 0, 0.253, 0.259, 0.111, terracotta, 12);
    stack.tube(0, 1.626, 0, 0.19, 0.18, 0.01, wine, 12);
    a.round(forge[0] + x, forge[1] + d / 2 + z, 0.239, 5.343, 3.709);
  }
  // A belt-driven pulley on the wall and brass metering strips in the street.
  const c = a.cut();
  cog(c, 0, 0, 0, 0.64, 21, ochre, iron, 6);
  const wheel = c.bake(a.group, 'Foundry flywheel');
  wheel.position.set(forge[0] + 3.42, 2.016, forge[1]);
  wheel.rotation.y = turn;
  a.animate((dt, t) => {
    wheel.rotation.z = -t * 0.924;
  });
  for (let u = 0; u < 2; u++) {
    const mark = b.turn(u ? -12 : -20, 0.013, u ? -17 : startMarks[1], u ? turn : 0);
    for (const s of [-1, 1]) {
      mark.top(s * 0.599, 0, 0, 0.071, 2.774, u ? gold : cream);
      for (let i = -6; i <= 6; i++) mark.top(s * 0.723, 0, i * 0.208, 0.18, 0.053, u ? cream : gold);
    }
  }
  a.lamp(-16.926, 1.267, -20.278, 2.145, 3.04, 0xffb965);
}
const leather = 0x763d2d;
function boat(a, b, x, z, hue, s = 1) {
  const g = b.turn(x, 0.113, z, 0, 0, 0, s);
  g.shadow(0, -0.102, 0, 1.528, 3.413);
  for (const k of [-1, 1]) {
    g.face(
      [
        [0, -0.097, -1.02],
        [k * 0.32, 0.002, 0.758],
        [k * 0.442, 0.231, 0.953],
        [k * 0.453, 0.219, -0.889],
      ],
      hue,
    );
    g.face(
      [
        [0, -0.091, 1.326],
        [0.323 * k, 0, 0.735],
        [0.442 * k, 0.23, 0.953],
      ],
      cream,
    );
    g.face(
      [
        [0, -0.059, 1.262],
        [0.421 * k, 0.213, 0.936],
        [0, 0.17, 0.417],
      ],
      hue,
    );
    g.face(
      [
        [0.429 * k, 0.206, -0.88],
        [0, 0.387, -0.124],
        [0.421 * k, 0.22, 0.932],
      ],
      straw,
    );
    g.face(
      [
        [-0.439 * k, 0.207, -0.861],
        [0.432 * k, 0.214, -0.861],
        [0, -0.092, -0.901],
      ],
      cream,
    );
  }
  g.strut([0, 0.212, 0], [0, 2.118, 0], 0.024, wood, 5);
  g.face(
    [
      [0, 2.08, 0],
      [0.211, 0.476, -0.996],
      [0, 0.371, 0],
    ],
    cream,
  );
  g.face(
    [
      [0, 1.751, 0.026],
      [0.194, 0.419, 0.779],
      [0, 0.421, 0.086],
    ],
    hue,
  );
  g.face(
    [
      [0, 0.377, -0.023],
      [0.21, 0.483, -0.984],
      [0.103, 0.771, -0.795],
    ],
    vermilion,
  );
  g.face(
    [
      [0, 2.084, 0],
      [0, 2.34, 0],
      [0, 2.187, -0.428],
    ],
    vermilion,
  );
  a.block(x, z, 0.786 * s, 2.055 * s, 0.457 * s);
  a.block(x, z - 0.107, 0.154 * s, 1.429 * s, 2.363 * s, 0.303 * s);
}
function marina(a, b) {
  for (let i = 0; i < 3; i++) {
    const z = [-10.74, -3.795, 2.218][i];
    const g = b.turn(-23.766, 0, z);
    g.card(0, 0, 0, 3.891, 0.099, 0.748, straw);
    for (let k = -8; k <= 8; k++) g.top(k * 0.226, 0.105, 0, 0.014, 0.747, wood);
    a.block(-23.766, z, 3.891, 0.761, 0.103);
    for (const u of [-1, 1]) {
      g.tube(1.797 * u, 0, 0.01, 0.084, 0.095, 0.322, leather, 8);
      g.tube(1.797 * u, 0.314, 0.009, 0.101, 0.094, 0.068, cream, 8);
      a.round(-23.766 + 1.797 * u, z, 0.09, 0.376);
    }
  }
  boat(a, b, -25.774, 0.917, vermilion, 0.796);
  boat(a, b, -25.312, -5.592, jade, 0.949);
  boat(a, b, -25.159, -8.854, ochre, 1.049);
  const g = b.turn(-24.922, 0, 9.447);
  g.tube(0, 0, 0, 0.912, 0.821, 0.32, wood, 14);
  g.tube(0, 0.318, 0, 0.714, 0.373, 2.553, cream, 14);
  for (let k = 0; k < 3; k++) g.tube(0, 0.39 + k * 0.832, 0, 0.73 - k * 0.112, 0.67 - k * 0.111, 0.357, brick, 14);
  g.tube(0, 2.806, 0, 0.624, 0.601, 0.178, iron, 14);
  g.tube(0, 2.986, 0, 0.471, 0.382, 0.778, 0xffbc44, 14, 'lit');
  g.tube(0, 3.748, 0, 0.573, 0, 0.63, brick, 14);
  g.tube(0, 4.366, 0, 0.051, 0.026, 0.297, iron, 8);
  for (let j = 0; j < 8; j++)
    g.turn(0, 0, 0, (j * PI) / 4).strut([0, 2.871, 0.466], [0, 3.805, 0.46], 0.024, iron, 5);
  a.round(-24.922, 9.447, 0.656, 3.947);
  a.lamp(-24.922, 3.314, 9.447, 2.573, 4.665, 0xffad45);
  // Punched crescent waves printed onto the blue tissue.
  const rnd = noise(119);
  for (let i = 0; i < 154; i++) {
    const x = -26.682 + rnd() * 2.941,
      z = rnd() * 44 - 23;
    const d = 0.197 + rnd() * 0.423;
    b.top(x, 0.009, z, 0.036, d, i % 3 === 0 ? 0x467fc2 : 0x87cecf);
    b.top(x + 0.046, 0.011, z + 0.051, 0.022, d * 0.567, 0x71acce);
  }
}
const iron = 0x183a46;
function truss(a, b) {
  // The cable descends to an anchorage cut out of the old box lid.
  const g = b.turn(-32.43, 0, 3, PI / 2);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 19; j++) {
      const h = 1.05 + 6.98 * (1 - j / 20) ** 2;
      g.front(side * (10.68 + j * 0.665), 2.4 + h / 2, 0.07, 0.035, h, 0xa7473c, 'horizon');
    }
    g.front(24.261 * side, 1.792, 0, 1.609, 3.654, 0x2b3348, 'horizon');
    g.front(24.261 * side, 3.715, 0, 1.771, 0.307, 0x784b48, 'horizon');
  }
}
export function bay(a) {
  const b = a.plate;
  wharf(a, b);
  storehouse(a, b);
  foundry(a, b);
  marina(a, b);
  truss(a, b);
  a.braced = crossing(a, b);
  for (const name of ['pier', 'foundry', 'pictures']) elevator(a, b, name);
  storefront(a, b, [-15.46, -14.286, 3.211, 1.957, 0], 'FERRY', 0x9b7d6b, pine, cream, 2.906);
  storefront(a, b, [-17.776, 17.138, 3.471, 3.818, 0], 'WATCHES', 0x938469, navy, straw, 3.314);
  storefront(a, b, [-13.671, 17.176, 4.412, 3.792, 0], 'BUTTONS', 0xbd7353, wine, cream, 2.953);
  storefront(a, b, [-20.557, 21.521, 3.481, 3.924, turn], 'REPAIRS', 0x966c67, steel, ochre, 2.76);
  garland(b, [-13.9, -0.02 + 3.139, -8.085], [-10.181, 3.072, -8.069], 0.429);
  garland(b, [-13.187, 2.934, 15.292], [-9.194, 3.007, 15.373], 0.395);
  garland(b, [-14.938, 2.844, 6.712], [-15.566, 1.684, -2.197], 0.386);
}
