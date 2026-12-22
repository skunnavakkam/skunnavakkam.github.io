import {
  milk,
  cream,
  straw,
  ink,
  navy,
  gold,
  ochre,
  peach,
  vermilion,
  brick,
  wine,
  orange,
  pine,
  jade,
  holder,
} from './paper-cut.js';
import { hangar, folds } from './paper-air.js';
import { storefront } from './paper-town.js';
import { garland } from './paper-sky.js';
import { elevator } from './paper-lifts.js';
const { PI, sin, cos } = Math;
const turn = PI / 2,
  wood = 0x834932,
  canvas = 0xffdf96;
export const windowSeat = [19.5, -17.817, 4.416];
export const windsock = [22.037, -13.507, 4.567];
export const marker = [19.02, -7.171, 0.633];

function terraces(a, b) {
  // The hill is a pile of much-thumbed atlases. Each cover projects
  // in front of the next one, enough for a landing on the south face.
  const low = -12.338,
    width = 6.137;
  const names = ['CITY STREETS', 'THE BAY', 'HILLS', 'RIDGE', 'PAPER', 'AIR'];
  const colours = [pine, brick, navy, jade, wine, orange];
  let bottom = 0;
  for (let i = 0; i < 6; i++) {
    const wide = width + (5 - i) * 0.128;
    const h = 0.694 + (i === 5 ? 0.001 : 0),
      front = low + (5 - i) * 0.97;
    const back = -19.372 - 0.364 * (5 - i);
    const d = front - back;
    const x = 18.047 + wide / 2,
      z = (front + back) / 2;
    const g = b.turn(x, bottom, z),
      paint = colours[i];
    g.block(0, 0.021, 0, wide - 0.094, h - 0.074, d - 0.076, 0xd6bc92);
    g.block(0, 0, 0, wide, 0.063, d, paint);
    g.card(0, h - 0.072, 0, wide, 0.072, d, paint);
    g.block(0, 0.038, d / 2 - 0.077, wide - 0.031, h - 0.067, 0.157, paint);
    for (const side of [-1, 1]) {
      g.front(2.776 * side, h * 0.497, d / 2 + 0.004, 0.088, h * 0.891, gold);
      g.front(2.61 * side, h * 0.497, d / 2 + 0.006, 0.041, h * 0.821, cream);
      const edge = g.turn(side * (wide / 2 - 0.038), 0, 0, side * turn);
      for (let k = 0; k < 8; k++) edge.front(0, 0.123 + k * 0.058, 0.002, d - 0.227, 0.008, straw);
      edge.front(-d * 0.307, 0.3, 0.054, 0.126, 0.547, brick);
      edge.front(d * 0.261, 0.3, 0.054, 0.189, 0.533, wood);
    }
    g.label(0, 0.341, d / 2 + 0.021, 4.647, 0.413, names[i].split('').join('  '), milk, paint, 'bold serif');
    a.block(x, z, wide, d, bottom + h, bottom);
    bottom += h;
  }
  const [x, z, y] = marker;
  b.turn(x, y + 0.065, z - 0.817, 0, -turn).label(0, 0, 0, 1.134, 0.414, 'HILLS', milk, pine);
}
function canopy(a, b) {
  const [x, z, y] = hangar;
  const g = b.turn(x - 0.721, y, z - 1.737),
    c = 0x427272;
  const w = 2.872,
    d = 2.271;
  g.block(0, 0, -1.179, w, 0.836, 0.13, wood);
  g.block(0, 0.836, -1.179, w, 0.607, 0.143, c);
  for (let i = -2; i <= 2; i++) {
    g.front(i * 0.511, 1.148, -1.098, 0.425, 0.448, gold, 'lit');
    g.front(i * 0.511, 1.148, -1.092, 0.033, 0.443, c);
    g.front(i * 0.511, 1.148, -1.09, 0.429, 0.027, c);
  }
  a.block(x - 0.721, z - 1.737 - 1.179, w, 0.168, y + 1.88, y);
  for (const k of [-1, 1]) {
    for (const n of [-1, 1]) {
      g.block(k * 1.365, 0, n * 1.078, 0.089, 1.738, 0.083, teal);
      g.block(k * 1.365, 0, n * 1.078, 0.153, 0.211, 0.141, gold);
      g.strut([k * 1.363, 1.081, n * 1.064], [k * 0.808, 1.729, n * 1.064], 0.043, jade);
      a.block(x - 0.721 + k * 1.365, z - 1.737 + n * 1.078, 0.113, 0.108, y + 1.756, y);
    }
    g.face(
      [
        [0, 2.348, d * 0.596],
        [k * 1.679, 1.608, d * 0.596],
        [k * 1.679, 1.608, -d * 0.626],
        [0, 2.348, -d * 0.626],
      ],
      c,
    );
    g.face(
      [
        [0, 2.276, d * 0.548],
        [k * 1.489, 1.635, d * 0.548],
        [0, 1.635, d * 0.548],
      ],
      wood,
    );
    g.strut([0, 2.346, d * 0.602], [k * 1.665, 1.605, d * 0.602], 0.054, canvas, 4);
    g.strut([0, 2.349, 0.653], [k * 1.683, 1.61, 0.653], 0.019, cream, 4);
    g.strut([0, 2.349, -0.624], [k * 1.683, 1.61, -0.624], 0.019, cream, 4);
  }
  g.block(0, 1.465, d * 0.544, 2.994, 0.306, 0.104, teal);
  g.label(0, 1.644, d * 0.577, 2.893, 0.283, 'B E R K E L E Y   •   A I R', milk, pine, 'bold serif');
  g.disc(0, 1.992, d * 0.552, 0.193, cream, 9);
  g.face(
    [
      [-0.15, 1.971, d * 0.557],
      [0.149, 2.095, d * 0.557],
      [0.041, 1.847, d * 0.557],
      [0, 1.965, d * 0.557],
    ],
    brick,
  );
  a.block(x - 0.721, z - 1.737, 3.336, 2.831, y + 2.371, y + 1.545);
  // The practical keyboard. The outer creases are wings, the middle one the tail.
  const desk = b.turn(folds[0], y, folds[1]);
  desk.card(0, 0, 0, 2.114, 0.206, 0.807, 0xbf6341);
  for (let i = -1; i <= 1; i++) {
    desk.top(0.708 * i, 0.211, 0, 0.626, 0.741, [peach, cream, gold][i + 1]);
    desk.front(0.708 * i, 0.106, 0.41, 0.614, 0.123, pine);
    desk.label(
      0.708 * i,
      0.104,
      0.417,
      0.574,
      0.116,
      ['LEFT', 'TAIL', 'RIGHT'][i + 1],
      cream,
      pine,
      'bold serif',
      false,
    );
  }
  a.block(folds[0], folds[1], 2.124, 0.811, y + 0.211, y);
  g.card(-0.12, 0, -0.826, 1.176, 0.243, 0.456, brick);
  a.block(windowSeat[0], windowSeat[1], 1.176, 0.456, y + 0.248, y);
  for (const k of [-1, 1]) {
    const shelf = g.turn(k * 1.187, 0.623, -0.921);
    shelf.card(0, 0, 0, 0.39, 0.033, 0.42, gold);
    shelf.tube(0, 0.028, 0, 0.093, 0.087, 0.217, cream, 9);
    shelf.tube(0, 0.063, 0, 0.097, 0.094, 0.153, k > 0 ? brick : teal, 9);
  }
  a.lamp(19.477, y + 1.096, -16.733, 2.824, 3.841, 0xffd275);
}
const teal = 0x1f5f5c;
function turbine(a, b) {
  const x = 23.112,
    z = -16.946,
    h = hangar[2];
  const body = b.turn(x, h, z);
  body.tube(0, 0, 0, 0.697, 0.356, 2.618, cream, 10);
  body.tube(0, 2.589, 0, 0.622, 0.437, 0.536, brick, 10);
  body.tube(0, 3.114, 0, 0.521, 0, 0.536, teal, 10);
  body.tube(0, 0.911, 0, 0.673, 0.601, 0.183, pine, 10);
  body.tube(0, 1.887, 0, 0.591, 0.527, 0.17, ochre, 10);
  body.front(0, 0.514, 0.689, 0.563, 0.91, wine);
  body.front(0, 0.514, 0.694, 0.44, 0.733, jade);
  body.disc(0.134, 0.55, 0.705, 0.049, gold, 7);
  for (const s of [-1, 1]) {
    const flank = body.turn(0, 0, 0, turn * s);
    flank.front(0, 1.543, 0.537, 0.396, 0.521, wood);
    flank.front(0, 1.555, 0.554, 0.246, 0.413, milk, 'lit');
  }
  a.round(x, z, 0.626, h + 3.397, h);
  const bld = a.cut();
  for (let j = 0; j < 6; j++) {
    const arm = bld.turn(0, 0, 0, 0, 0, (j * PI) / 3);
    arm.block(-0.016, 0.108, 0, 0.061, 1.843, 0.053, wood);
    arm.face(
      [
        [-0.023, 0.516, 0.033],
        [0.266, 1.293, 0.033],
        [0.167, 1.929, 0.093],
        [0.016, 1.797, 0],
      ],
      j % 2 ? canvas : gold,
    );
    arm.face(
      [
        [0.016, 1.797, 0.012],
        [0.17, 1.929, 0.093],
        [-0.177, 1.953, 0.033],
      ],
      brick,
    );
    for (let i = 0; i < 3; i++) arm.front(0.11, 1.496 + i * 0.09, 0.102, 0.198, 0.037, vermilion);
  }
  bld.disc(0, 0, 0.057, 0.273, teal, 13);
  bld.disc(0, 0, 0.069, 0.181, ochre, 13);
  bld.disc(0, 0, 0.083, 0.077, cream, 9);
  const rotor = bld.bake(a.group, 'Windmill');
  rotor.position.set(x, h + 2.526, z + 0.672);
  a.block(x, z + 0.567, 3.492, 0.158, h + 4.229, h + 0.776);
  const pole = b.turn(windsock[0], h, windsock[1]);
  pole.tube(0, 0, 0, 0.082, 0.057, 1.676, ink, 8);
  pole.tube(0, 0, 0, 0.147, 0.121, 0.27, teal, 8);
  pole.ball(0, 1.748, 0, 0.103, gold, 7, 'lit');
  a.round(windsock[0], windsock[1], 0.078, h + 1.73, h);
  const sock = a.cut();
  for (let i = 0; i < 6; i++) {
    const r = 0.14 - i * 0.014;
    sock.tube(0, i * 0.152, 0, r, r - 0.014, 0.151, i % 2 ? cream : vermilion, 9, 'paper', false);
  }
  const cloth = sock.bake(a.group, 'Windsock');
  cloth.position.set(windsock[0], h + 1.599, windsock[1]);
  cloth.rotation.order = 'YXZ';
  a.animate((dt, t) => {
    rotor.rotation.z = t * 0.923;
    cloth.rotation.set(-1.763 + 0.046 * sin(t * 4.19), 1.404 + 0.114 * sin(t * 2.1), 0);
  });
}
function balloons(a) {
  const g = holder(a.group);
  for (const [i, x, z, h, scale, c] of [
    [0, 30.71, -6.412, 5.731, 1.167, brick],
    [1, 29.98, 4.61, 6.284, 0.753, pine],
    [2, -29.44, 19.227, 4.145, 0.991, 0x7b4c71],
  ]) {
    const balloon = a.cut();
    const profile = [
      [0.39, 0.221],
      [0.648, 0.442],
      [1.13, 0.711],
      [1.954, 1.125],
      [2.834, 1.437],
      [3.447, 1.369],
      [4.013, 1.141],
      [4.484, 0.668],
      [4.681, 0.264],
    ];
    const pt = (j, k) => [sin((j * PI) / 9) * profile[k][1], profile[k][0], cos((j * PI) / 9) * profile[k][1]];
    for (let j = 0; j < 18; j++) {
      for (let k = 0; k < profile.length - 1; k++) {
        balloon.face(
          [pt(j, k), pt(j + 1, k), pt(j + 1, k + 1), pt(j, k + 1)],
          k === 1 || k === 6 ? gold : j % 2 ? c : cream,
        );
      }
      balloon.strut(pt(j, 3), pt(j, 4), 0.011, wood, 3);
    }
    balloon.tube(0, 4.637, 0, 0.289, 0, 0.246, c, 11);
    balloon.tube(0, 0.313, 0, 0.243, 0.289, 0.111, gold, 9);
    balloon.ball(0, 0.241, 0, 0.124, milk, 7, 'lit');
    balloon.card(0, -0.808, 0, 0.702, 0.493, 0.705, wood);
    balloon.block(0, -0.337, 0, 0.738, 0.107, 0.727, brick);
    for (const u of [-0.306, 0.306])
      for (const v of [-0.321, 0.321]) balloon.strut([u, -0.309, v], [u * 0.514, 0.418, v * 0.524], 0.021, ink, 4);
    const envelope = balloon.bake(g, 'Balloon', false);
    envelope.scale.setScalar(scale);
    a.animate((dt, t) => {
      envelope.position.set(x, h + 0.353 * sin(t * 0.428 + i * 1.77), z + 1.16 * sin(t * 0.246));
      envelope.rotation.z = 0.058 * sin(0.673 * t + 2 * i);
    });
  }
}
export function hillside(a) {
  const b = a.plate;
  terraces(a, b);
  canopy(a, b);
  turbine(a, b);
  balloons(a);
  elevator(a, b, 'hills');
  storefront(a, b, [18.472, -3.372, 3.699, 3.187, 0], 'ORCHARD', 0xb56d5a, pine, cream, 3.099);
  storefront(a, b, [22.793, -3.43, 4.152, 3.218, 0], 'SUNSET', 0x7f8276, navy, peach, 2.888);
  storefront(a, b, [19.06, 3.074, 3.756, 2.632, PI], 'PETALS', 0xcb7f61, wine, cream, 2.979);
  storefront(a, b, [10.019, 9.699, 3.318, 1.971, 0], 'FLUTES', 0xc98847, pine, cream, 3.159);
  storefront(a, b, [9.769, 22.886, 3.041, 4.331, -turn], 'PAPER', 0x856684, navy, gold, 2.854);
  storefront(a, b, [21.844, 23.714, 3.576, 1.796, PI], 'ROSES', 0xb6564a, pine, cream, 2.689);
  storefront(a, b, [0.736, -9.112, 3.018, 2.153, 0], 'HARMONY', 0x619197, wine, cream, 2.935);
  storefront(a, b, [3.811, -14.314, 5.67, 1.449, 0], 'ARCHITECTS', 0xce9371, pine, straw, 3.216);
  garland(b, [16.898, -0.031 + 3, -1.828], [17.415, 3.018, 1.824], 0.346);
  garland(b, [-0.348, 2.988, -8.051], [0.178, 3.062, -13.451], 0.512, false);
}
