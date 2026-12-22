import { upright } from './instruments.js';
import { furniture, localBoxes, seatContact } from './scenery-contact.js';
// Floor plans are kept open at pet height. The seat, backrest, tabletop,
// and legs have separate bounds so they can be used as steps or tunnels.
import { THREE as T, scene, mat, flat, canvasTex, box, cyl, slab, solid, prop } from './engine.js';
import { at, mesh, rod, arc, cushion, turned, planter, plant, sign, wicker, stool } from './details.js';
const { PI, sin, cos } = Math;
const cream = 0xfffbef;
const tea = (x, z, y, w = 0.58) => prop(scene, 'tea', x, z, { size: w, fit: 'w', y, collide: false });
const pot = (x, z, y, h = 0.31) => plant('aloe', x, z, h, y);
const seat = (kind, x, z, rot, y = 0.031, size = 0.887, yaw = 0) => {
  const model = prop(scene, kind, x, z, { size, rot, y, yaw, collide: false });
  seatContact(model, size);
  return model;
};
const bronze = () => flat(0xae8654, { metalness: 0.33, roughness: 0.44 });
const oak = () => mat('oak', 0xac7758);
const white = () => mat('sail', cream);

function carpet(x, z, w, d, tint = 0xfff3d7) {
  slab(scene, x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5, 0.039, mat('wool', tint), 1.57);
  for (const s of [-1, 1]) {
    box(scene, 0.036, 0.008, d, mat('sail', 0xaf9678), x + s * w * 0.5, 0.031, z, 0.62);
    box(scene, w, 0.008, 0.036, mat('sail', 0xaf9678), x, 0.031, z + s * d * 0.5, 0.62);
  }
}
function pendant(x, z, diameter = 0.57, height = 2.23, circuit = null) {
  const g = at(x, 0, z),
    r = diameter * 0.5;
  cyl(g, 0.096, 0.111, 0.037, bronze(), 0, 2.957, 0, 14);
  cyl(g, 0.221, 0.241, 0.019, mat('stucco'), 0, 2.974, 0, 18);
  cyl(g, 0.009, 0.01, 2.924 - height, bronze(), 0, height + 0.047, 0);
  const cloth = mat('sail', 0xfff5e3, { emissive: 0xffeac2, emissiveIntensity: 0.73 });
  const m = circuit ? circuit.lamp(cloth, 0xc8beb0) : cloth;
  cyl(g, r, r + 0.018, 0.219, m, 0, height, 0, 22);
  for (const h of [height - 0.005, height + 0.216]) cyl(g, r + 0.018, r + 0.024, 0.012, bronze(), 0, h, 0, 22);
  cyl(g, r * 0.882, r * 0.87, 0.023, m, 0, height - 0.022, 0, 22);
}
function floorLamp(x, z, h = 1.68) {
  const g = at(x, 0, z);
  const wood = oak();
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3;
    rod(g, [0, h - 0.23, 0], [sin(a) * 0.218, 0.031, cos(a) * 0.218], 0.016, wood, true);
  }
  cyl(
    g,
    0.191,
    0.234,
    0.32,
    mat('sail', 0xffeeb8, { emissive: 0xffba68, emissiveIntensity: 0.94 }),
    0,
    h - 0.319,
    0,
    18,
  );
  solid(x - 0.106, z - 0.106, x + 0.106, z + 0.106, h - 0.25);
  const shade = solid(x - 0.215, z - 0.215, x + 0.215, z + 0.215, h, h - 0.319);
  Object.assign(shade, { cx: x, cz: z, outer: 0.215 });
}

function sofa(x, z, rot, w = 2.451, tint = cream) {
  const m = mat('sail', tint),
    base = mat('wool', tint),
    g = at(x, 0.031, z, (rot * PI) / 2);
  const half = w * 0.5;
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) cyl(g, 0.038, 0.024, 0.146, oak(), s * (half - 0.12), 0, t * 0.344);
    cushion(g, s * (half - 0.081), 0.426, 0, 0.17, 0.454, 0.916, base);
  }
  cushion(g, 0, 0.234, 0, w - 0.062, 0.225, 0.914, base, 0.043);
  cushion(g, 0, 0.512, -0.384, w, 0.689, 0.202, m, 0.049);
  const n = w > 2.15 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const dx = (w - 0.324) / n,
      cx = (i + 0.5 - n / 2) * dx;
    cushion(g, cx, 0.411, 0.087, dx - 0.011, 0.184, 0.73, m);
    cushion(g, cx, 0.656, -0.264, dx - 0.011, 0.443, 0.215, m).rotation.x = -0.148;
  }
  cushion(g, half - 0.375, 0.651, 0.101, 0.404, 0.414, 0.186, mat('plaid')).rotation.set(-0.36, 0.669, -0.285);
  cushion(g, -half + 0.351, 0.674, 0.094, 0.413, 0.401, 0.201, mat('wool', 0xf2eed8)).rotation.set(
    -0.26,
    -0.436,
    0.188,
  );
  const part = localBoxes(x, 0, z, g.rotation.y);
  part(0, 0.076, w - 0.092, 0.732, 0.531, 0.141);
  // The soft sloped bolster is a second step up to the back.
  part(0, -0.174, w - 0.092, 0.37, 0.715, 0.141);
  part(0, -0.352, w - 0.092, 0.212, 0.902, 0.141);
  for (const side of [-1, 1]) {
    part(side * (half - 0.081), 0, 0.151, 0.858, 0.674, 0.204);
    for (const end of [-1, 1]) part(side * (half - 0.12), 0.344 * end, 0.068, 0.068, 0.177, 0.031);
  }
}
// Low, armless modular lounges in the atrium.
function island(x, z, rot) {
  const m = white(),
    g = at(x, 0, z, (rot * PI) / 2);
  for (let i = -1; i <= 1; i++) {
    cushion(g, 0.827 * i, 0.19, 0, 0.823, 0.302, 1.58, m, 0.082);
    cushion(g, 0.827 * i, 0.596, -0.178, 0.815, 0.552, 0.353, m, 0.081).rotation.x = -0.265;
  }
  if (rot % 2) {
    solid(x - 0.77, z - 1.217, x + 0.77, z + 1.217, 0.338);
    solid(x - 0.39, z - 1.194, x + 0.03, z + 1.194, 0.865, 0.339);
  } else {
    solid(x - 1.217, z - 0.781, x + 1.217, z + 0.781, 0.338);
    solid(x - 1.194, z - 0.419, x + 1.194, z + 0.047, 0.865, 0.339);
  }
}

function mantelDecor(g) {
  const shape = new T.SphereGeometry(1, 6, 4);
  const foliage = [0x436643, 0x486337, 0x859055, 0x758556].map((c) => flat(c));
  const berries = flat(0xfcefc9);
  for (let j = 0; j < 38; j++) {
    const a = (2 * PI * j) / 38;
    const sprig = at(0.439 + 0.292 * sin(a), 1.764 + 0.292 * cos(a), -0.078, 0, g);
    sprig.rotation.z = -a;
    for (const t of [-1, 1]) {
      const leaf = mesh(sprig, shape, foliage[(j + (t > 0 ? 1 : 0)) % 4], 0, t * 0.026, 0.009 * cos(j * 5));
      leaf.scale.set(0.061, 0.023, 0.013);
      leaf.rotation.z = t * 0.537;
    }
    if (j % 3 === 1) mesh(sprig, shape, berries, 0, 0.01, 0.024).scale.setScalar(0.018);
  }
  const brass = bronze();
  turned(
    g,
    -0.585,
    1.44,
    0,
    [
      [0.062, 0],
      [0.071, 0.021],
      [0.029, 0.048],
      [0.014, 0.152],
      [0.06, 0.201],
    ],
    brass,
  );
  mesh(
    g,
    new T.SphereGeometry(0.132, 16, 10),
    flat(0xfbc358, { emissive: 0xe79731, emissiveIntensity: 0.64 }),
    -0.585,
    1.755,
    0,
  );
}
function mantel(x, z, green = false) {
  const g = at(x, 0, z, PI),
    stone = mat('stucco', 0xf9f5ed),
    frame = green ? oak() : stone;
  const inside = mat('brick', 0x462928);
  box(g, 2.387, 2.95, 0.245, frame, 0, 0.03, -0.25, 1.213);
  box(g, 1.278, 0.935, 0.147, inside, 0, 0.036, -0.085, 0.632);
  box(g, 2.188, 0.065, 0.818, mat('slate', green ? 0x547871 : 0xada9a1), 0, 0.031, 0.221);
  for (const s of [-1, 1]) {
    box(g, 0.423, 1.245, 0.431, frame, s * 0.827, 0.038, 0.022);
    for (const y of [0.048, 0.225, 1.037, 1.163]) box(g, 0.487, 0.081, 0.465, frame, s * 0.827, y, 0.028);
    for (let i = -1; i <= 1; i++) box(g, 0.031, 0.818, 0.082, frame, s * 0.827 + i * 0.098, 0.258, 0.238);
    for (let k = 0; k < 7; k++) box(g, 0.016, 0.678, 0.026, flat(0x2e2825), (k + 0.5) * s * 0.084, 0.099, 0.299);
  }
  box(g, 1.83, 0.367, 0.35, frame, 0, 0.923, -0.017);
  for (let j = -5; j <= 5; j++) {
    for (let i = 0; i < 9; i++) {
      if (Math.abs(j) < 4 && i < 6) continue;
      const m = green
        ? mat('stucco', [0x346757, 0x467668, 0x386155][Math.abs(i * 11 + j) % 3], { rough: 0.34 })
        : stone;
      box(g, 0.129, 0.123, 0.058, m, j * 0.134, 0.082 + i * 0.132, 0.252);
    }
  }
  for (const [h, w] of [
    [1.232, 2.16],
    [1.299, 2.29],
    [1.363, 2.386],
  ])
    box(g, w, 0.074, 0.566, frame, 0, h, 0.044);
  for (const i of [0, 1, 2, 3])
    rod(g, [-0.423, 0.177 + i * 0.036, 0.15], [0.395, 0.248 - i * 0.027, 0.118], 0.063, mat('bark'));
  for (const h of [0.141, 0.721]) box(g, 1.193, 0.041, 0.041, flat(0x322e2e), 0, h, 0.311);
  if (green) {
    prop(g, 'clock', 0, 0, { size: 0.312, y: 1.441, collide: false });
    prop(g, 'vase', -0.851, 0, { size: 0.397, y: 1.441, collide: false });
    prop(g, 'pot', 0.853, 0, { size: 0.308, y: 1.441, collide: false });
  } else {
    mantelDecor(g);
    prop(g, 'vase', 0.911, 0, { size: 0.273, y: 1.441, collide: false });
  }
  solid(x - 1.169, z - 0.31, x + 1.169, z + 0.318, 1.436);
  solid(x - 1.163, z + 0.172, x + 1.163, z + 0.375, 2.993);
}
function arch(x1, x2, z, oakTrim = false) {
  const m = oakTrim ? oak() : mat('stucco', cream);
  for (const x of [x1, x2]) {
    box(scene, 0.294, 2.94, 0.326, m, x, 0.031, z);
    for (const [y, h, w] of [
      [0.029, 0.089, 0.432],
      [0.118, 0.163, 0.381],
      [2.364, 0.074, 0.363],
      [2.438, 0.081, 0.403],
      [2.519, 0.061, 0.441],
    ])
      box(scene, w, h, w, m, x, y, z);
    solid(x - 0.155, z - 0.17, x + 0.155, z + 0.17, 3);
  }
  box(scene, x2 - x1 + 0.362, 0.42, 0.342, m, (x1 + x2) * 0.5, 2.575, z);
  box(scene, x2 - x1 + 0.472, 0.092, 0.473, m, (x1 + x2) * 0.5, 2.909, z);
  solid(x1, z - 0.173, x2, z + 0.173, 3, 2.57);
}

export function aumann(W, whiteboard) {
  upright();
  const S = W.spots;
  const book = (x, z) => prop(scene, 'bookcase', x, z, { size: 1.644, y: 0.03 });
  // A continuous shelf top and the sofa's higher back make a two-jump route.
  book(1.463, -1.881);
  book(2.481, -1.881);
  box(scene, 2.208, 0.057, 0.552, oak(), 1.962, 1.674, -1.881);
  solid(0.858, -2.157, 3.066, -1.605, 1.731, 1.594);
  sofa(4.478, -1.758, 0, 2.47);
  pot(1.231, -1.928, 1.731, 0.278);
  S.sofa = [4.478, -1.758];
  S.cheese1 = [2.501, 1.752, -1.881];
  floorLamp(6.348, -1.7);
  planter(0.861, -0.66, 1.911, 'caladium', 0.031);
  carpet(4.339, -0.358, 4.234, 2.408);
  furniture('coffee', 4.24, 0.014, { rot: 1, size: 0.389, y: 0.033 });
  tea(4.243, 0.017, 0.42);
  seat('lounge', 6.563, 0.598, 3);
  pendant(4.35, 0.2);
  arch(0.362, 7.617, 2.736);
  arch(7.617, 14.131, 2.736);
  whiteboard(10, -2.088, 0, W.T.whiteboard, 3.125);
  whiteboard(19.332, 11.572, 3, W.T.whiteboard2);
  carpet(9.366, 7.005, 5.38, 5.63);
  island(8.417, 6.681, 1);
  sofa(10.63, 4.797, 0, 2.33, 0xd4d0b9);
  sofa(11.932, 7.362, 3, 2.243, 0x9ba190);
  furniture('coffee', 10.29, 7.216, { size: 0.427, y: 0.04 });
  tea(10.311, 6.913, 0.472);
  pot(10.25, 7.601, 0.472, 0.174);
  seat('lounge', 9.831, 9.43, 2);
  pendant(9.53, 6.69, 0.788);
  floorLamp(12.451, 5.548);
  planter(11.973, 9.247, 1.614, 'caladium', 0.034);
  // A low corner with beanbags, a marker board and books.
  carpet(4.398, 13.096, 3.91, 3.89, 0xe6ddc2);
  for (const [x, z, h, tone] of [
    [3.336, 12.126, 0.45, 0xe1d2b4],
    [4.374, 13.47, 0.513, cream],
    [5.676, 13.874, 0.461, 0xb0b7a8],
    [5.925, 12.266, 0.456, 0xf4e5c7],
  ]) {
    const bag = mesh(scene, new T.SphereGeometry(1, 19, 12), mat('wool', tone), x, 0.035, z);
    const v = bag.geometry.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const a = v.getX(i),
        b = v.getY(i),
        c = v.getZ(i);
      const fold = 0.926 + 0.074 * cos(Math.atan2(c, a) * 8) * Math.abs(b);
      v.setXYZ(i, a * fold * 0.61, 0.23 + b * h * 0.53 - Math.max(0, b) ** 7 * 0.199 - c * 0.147, c * fold * 0.57);
    }
    bag.geometry.computeVertexNormals();
    solid(x - 0.426, z - 0.411, x + 0.426, z + 0.433, 0.38);
  }
  arch(0.393, 7.647, 10.141);
  arch(7.647, 14.126, 10.141);
  floorLamp(2.671, 14.906);
  pendant(4.42, 12.614);
  stool(3.04, 13.511, 0.03);
  prop(scene, 'book', 3.04, 13.514, { size: 0.202, y: 0.415, collide: false });
  mantel(14, 15.548);
  carpet(13.242, 13.255, 4.312, 3.296);
  sofa(11.474, 12.934, 1, 2.187, 0xb3b198);
  prop(scene, 'bookcase', 16.087, 15.437, { size: 1.63, rot: 2, y: 0.031, paint: { Wood1: cream, Wood2: cream } });
  seat('lounge', 15.876, 13.773, 3);
  pendant(13.51, 12.623, 0.667);
  island(13.66, 11.845, 0);
  furniture('desk', 17.882, 9.21, { size: 0.749, rot: 3, y: 0.031 });
  prop(scene, 'reading', 17.967, 8.821, { size: 0.498, y: 0.781, rot: 3, collide: false });
  seat('dining', 16.9, 9.267, 1);
  prop(scene, 'laptop', 17.86, 9.413, { size: 0.23, y: 0.781, rot: 3, collide: false });
  planter(18.549, 14.636, 2.154, 'caladium', 0.031);
  planter(0.95, 14.273, 1.889, 'caladium', 0.031);
  // Front desk on the Telegraph side of the inn.
  furniture('table', 16.6, 3.22, { size: 0.749, y: 0.031, rot: 1 });
  prop(scene, 'laptop', 15.956, 3.227, { size: 0.221, y: 0.781, rot: 2, collide: false });
  prop(scene, 'light', 17.488, 3.114, { size: 0.327, y: 0.782, collide: false });
  W.badges = [0x62bfa7, 0xe8a451, 0xed8465].map((color, i) => {
    const card = at(16.461 + i * 0.201, 0.784, 3.316, 0.071 * (i - 1));
    box(card, 0.155, 0.009, 0.11, flat(cream, { map: W.T.badge }), 0, 0, 0, 0.145);
    box(card, 0.155, 0.004, 0.02, flat(color), 0, 0.009, -0.042);
    return card;
  });
  seat('dining', 16.071, 2.101, 0);
  sign(scene, 'Registration', 16.602, 0.546, 3.882, 0, 1.48, 0.284);
  S.registration = [16.6, 3.868];
  S.start = [-2.51, 7.36];
  planter(18.685, -1.561, 1.858, 'caladium', 0.031);
  pendant(16.612, 3.284);
  furniture('bistro', 15.035, 0.554, { size: 0.955, y: 0.031, rot: 1 });
  tea(15.058, 0.57, 0.846, 0.436);
  floorLamp(1.141, 5.427);
  sofa(0.886, 5.989, 1, 2.138);
  sofa(0.891, 9.672, 1, 1.755, 0xe3e8df);
  whiteboard(3.139, 18.411, 2, W.T.odds, 2.106);
}

// The north end of the Bayes lobby has a short, wide flight of stairs,
// turned spindles and a bench built into the side of the landing.
function bayesLanding(circuit) {
  const timber = mat('oak', 0x896647),
    panel = mat('oak', 0xac8256);
  const rise = 0.169,
    top = 0.031 + rise * 4,
    edge = 28.69;
  const stairsLeft = 6.846,
    stairsRight = 9.572;
  box(scene, 6.66, top - 0.031, 2.308, timber, 10.175, 0.031, 27.536);
  solid(6.845, 26.382, 13.505, edge, top).stair = true;
  slab(scene, 6.845, 26.382, 13.505, edge, top + 0.001, mat('laminate', 0xf6c793));
  const strip = circuit.lamp(flat(0xffefc9, { emissive: 0xffb34a, emissiveIntensity: 1.61 }), 0x787673);
  for (let i = 0; i < 4; i++) {
    const h = top - i * rise,
      z = edge + i * 0.343;
    const x = (stairsLeft + stairsRight) / 2,
      width = stairsRight - stairsLeft;
    if (i) {
      box(scene, width, h - 0.032, 0.343, panel, x, 0.031, z - 0.1715);
      solid(stairsLeft, z - 0.343, stairsRight, z, h).stair = true;
    }
    box(scene, width + 0.018, 0.042, 0.382, mat('oak', 0xe7ac72), x, h - 0.04, z - 0.15, 0.643);
    box(scene, width - 0.009, 0.019, 0.039, strip, x, h - 0.066, z + 0.008);
    box(scene, 0.131, h + 0.015, 0.343, timber, stairsLeft, 0.03, z - 0.172);
  }
  const newel = (x, z, h, base) => {
    box(scene, 0.156, h, 0.156, timber, x, base, z);
    for (const y of [base + 0.044, base + h - 0.134, base + h - 0.09])
      box(scene, 0.188, 0.042, 0.188, panel, x, y, z);
    box(scene, 0.232, 0.083, 0.232, timber, x, base + h - 0.032, z);
    turned(
      scene,
      x,
      base + h + 0.051,
      z,
      [
        [0.038, 0],
        [0.069, 0.036],
        [0.063, 0.085],
        [0.018, 0.122],
        [0, 0.126],
      ],
      panel,
      9,
    );
  };
  const x1 = 9.603,
    x2 = 13.226,
    z = edge - 0.057;
  for (const x of [x1, x2]) newel(x, z, 1.566, 0.031);
  newel(stairsLeft, z, 0.881, top);
  for (let i = 0; i < 19; i++) {
    const x = x1 + 0.191 * (1 + i);
    turned(
      scene,
      x,
      top + 0.228,
      z,
      [
        [0.048, 0],
        [0.047, 0.057],
        [0.062, 0.074],
        [0.03, 0.118],
        [0.07, 0.198],
        [0.061, 0.235],
        [0.033, 0.288],
        [0.044, 0.32],
        [0.031, 0.362],
        [0.067, 0.433],
        [0.062, 0.477],
        [0.037, 0.496],
        [0.048, 0.57],
      ],
      panel,
      7,
    );
  }
  for (const y of [top + 0.201, top + 0.775]) {
    box(scene, x2 - x1, 0.082, 0.173, timber, (x1 + x2) / 2, y, z);
    box(scene, x2 - x1, 0.022, 0.191, panel, (x1 + x2) / 2, y + 0.015, z);
  }
  box(scene, x2 - x1, 0.89, 0.146, panel, (x1 + x2) / 2, 0.029, z);
  solid(x1 - 0.075, z - 0.087, x2 + 0.084, z + 0.087, top + 0.85);
  rod(scene, [stairsLeft, 1.53, z], [stairsLeft, 0.86, 29.78], 0.052, timber, true);
  for (let i = 1; i < 7; i++) {
    const h = 1.531 - (0.67 * i) / 6;
    rod(scene, [stairsLeft, h - 0.872, z + i * 0.191], [stairsLeft, h, z + i * 0.191], 0.023, timber, true);
  }
  solid(6.784, 28.66, 6.928, 29.817, 1.175);
  const pad = mat('wool', 0xb49373),
    trim = mat('plaid', 0x704936);
  const mid = (x1 + x2) / 2;
  box(scene, 3.566, 0.306, 0.743, timber, mid, 0.031, 29.032);
  cushion(scene, mid, 0.398, 29.037, 3.56, 0.165, 0.733, trim, 0.045);
  solid(x1, 28.689, x2, 29.403, 0.481);
  solid(mid - 1.307, 28.781, mid + 1.307, 29.031, 1.022, 0.481);
  for (const s of [-1, 1]) {
    const x = mid + s * 1.725;
    box(scene, 0.145, 0.672, 0.758, panel, x, 0.031, 29.052);
    box(scene, 0.195, 0.084, 0.791, timber, x, 0.69, 29.042);
    solid(x - 0.073, 28.665, x + 0.073, 29.447, 0.775);
    cushion(scene, mid + s * 1.443, 0.654, 29.012, 0.428, 0.414, 0.273, trim, 0.07).rotation.set(
      -0.245,
      -s * 0.465,
      -0.28 * s,
    );
    cushion(scene, mid + s * 0.671, 0.733, 28.903, 1.325, 0.615, 0.255, pad, 0.103).rotation.x = -0.311;
    cushion(scene, mid + s * 0.284, 0.591, 29.056, 0.499, 0.298, 0.205, mat('plaid', 0xd1bb98), 0.071).rotation.x =
      -0.281;
  }
  slab(scene, 7.869, 26.693, 12.59, 28.48, top + 0.006, mat('wool', 0xf7e3c3), 1.55);
  seat('sofa3', 9.906, 27.011, 0, top + 0.006, 0.934);
  seat('armchair', 12.263, 27.738, 3, top + 0.006, 0.928);
  furniture('table_round', 8.22, 27.115, { size: 0.528, y: top + 0.002 });
  tea(8.211, 27.119, top + 0.53, 0.505);
  planter(7.321, 26.906, 1.742, 'caladium', top);
  planter(12.914, 26.905, 1.726, 'caladium', top);
  planter(12.998, 29.892, 1.016, 'caladium', 0.031, 2);
  for (const x of [7.112, 9.415, 12.322]) {
    box(scene, 0.118, 0.128, 4.806, panel, x, 2.855, 28.767);
  }
  chandelier(10.048, 30.064, circuit);
}

function chandelier(x, z, circuit) {
  const frame = bronze(),
    g = at(x, 1.951, z);
  const ivory = circuit.lamp(flat(0xfffbde, { emissive: 0xffd29a, emissiveIntensity: 1.83 }));
  const crystal = circuit.lamp(
    flat(0xf8f4dd, {
      emissive: 0xffcf8f,
      emissiveIntensity: 0.45,
      metalness: 0.23,
      roughness: 0.22,
    }),
    0xb4c1c4,
  );
  const prism = new T.OctahedronGeometry(0.027);
  turned(
    g,
    0,
    0,
    0,
    [
      [0, 0],
      [0.044, 0.057],
      [0.018, 0.107],
      [0.116, 0.16],
      [0.087, 0.228],
      [0.031, 0.255],
      [0.019, 0.447],
      [0.061, 0.538],
      [0.031, 0.575],
      [0.015, 0.771],
      [0.014, 0.954],
      [0.138, 1.004],
      [0.145, 1.046],
    ],
    frame,
  );
  for (let i = 0; i < 8; i++) {
    const a = at(0, 0, 0, i * 0.25 * PI, g),
      y = 0.46 + (i % 2) * 0.099;
    arc(
      a,
      [
        [0, 0.186, 0],
        [0.254, 0.124, 0],
        [0.375, 0.169, 0],
        [0.377, y - 0.13, 0],
      ],
      0.014,
      frame,
      8,
    );
    turned(
      a,
      0.377,
      y - 0.18,
      0,
      [
        [0.016, 0],
        [0.077, 0.046],
        [0.065, 0.06],
        [0.023, 0.061],
        [0.024, 0.113],
      ],
      frame,
      8,
    );
    cyl(a, 0.018, 0.02, 0.104, ivory, 0.377, y - 0.077, 0, 7);
    mesh(a, prism, ivory, 0.377, y + 0.069, 0).scale.set(0.8, 1.61, 0.8);
    for (const [dx, dy, h] of [
      [0.277, 0.119, 0.094],
      [0.352, 0.153, 0.08],
      [0.174, 0.31, 0.069],
      [0.412, y - 0.144, 0.101],
    ]) {
      const c = mesh(a, prism, crystal, dx, dy - h * 0.49, 0);
      c.scale.y = h * 19;
      rod(a, [dx, dy, 0], [dx, dy + 0.056, 0], 0.004, frame);
    }
    arc(
      a,
      [
        [0, 0.592, 0],
        [0.099, 0.386, 0],
        [0.206, 0.366, 0],
        [0.375, y - 0.105, 0],
      ],
      0.006,
      crystal,
      6,
    );
  }
}

export function bayes(W) {
  const counter = at(2.368, 0, 38.739, PI),
    creamPaint = flat(0xf5eedb);
  const brass = bronze();
  for (let i = 0; i < 6; i++) {
    const x = i * 0.772 - 1.93;
    box(counter, 0.765, 0.804, 0.654, creamPaint, x, 0.043, 0);
    box(counter, 0.677, 0.661, 0.039, white(), x, 0.119, 0.337);
    box(counter, 0.574, 0.562, 0.042, creamPaint, x, 0.166, 0.343);
    rod(counter, [x - 0.081, 0.634, 0.412], [x + 0.081, 0.634, 0.412], 0.017, brass);
  }
  box(counter, 4.71, 0.081, 0.762, mat('woodtable', 0xdac99f), 0, 0.844, 0, 0.88);
  solid(0.014, 38.358, 4.723, 39.12, 0.925);
  prop(scene, 'fridge', -0.609, 38.496, { size: 1.801, rot: 2, y: 0.03 });
  W.spots.cheese3 = [-0.609, 1.851, 38.491];
  plant('kettle', 4.25, 38.771, 0.316, 0.925, PI);
  prop(scene, 'pizza', 3.36, 38.79, { size: 0.391, fit: 'w', y: 0.929, collide: false });
  tea(1.78, 38.743, 0.929);
  pot(0.711, 38.832, 0.929);
  for (const s of [1, -1]) {
    const b = at(5.046, 0, 32.964 + 1.932 * s);
    box(b, 3.476, 0.066, 0.115, oak(), 0, 2.661, 0);
    for (const t of [-1, 1]) box(b, 0.098, 0.31, 0.126, oak(), t * 1.636, 2.691, 0);
    W.garden.fixture(prop(scene, 'pendant', 5.046, 32.964 + 0.845 * s, { size: 0.876, y: 2.104, collide: false }));
  }
  furniture('table', 5.046, 32.964, { size: 0.757, y: 0.031 });
  tea(5.081, 33.019, 0.789, 0.741);
  pot(5.32, 32.098, 0.789, 0.275);
  for (const a of [-1, 1]) {
    seat('dining', 5.046, 32.964 + 1.696 * a, a === 1 ? 2 : 0, 0.03, 1.04);
    for (const b of [1, -1]) seat('dining', 5.046 + 1.054 * b, 32.964 + 0.711 * a, b === 1 ? 3 : 1, 0.03, 1.04);
  }
  for (const z of [27.21, 30.517, 33.763, 37.126]) box(scene, 15.1, 0.162, 0.177, oak(), 6, 2.837, z);
  arch(6.748, 13.339, 31.145, true);
  arch(-1.311, 6.78, 31.145, true);
  bayesLanding(W.garden);
  prop(scene, 'bookcase', 12.963, 36.217, { size: 1.943, rot: 3, y: 0.031 });
  mantel(9.732, 38.791, true);
  island(9.787, 34.928, 0);
  carpet(9.753, 35.742, 4.712, 4.566, 0xe8dfcd);
  seat('lounge', 7.84, 36.68, 1);
  chairRail(-1.7, 13.7, 26.2, 39.4);
  planter(8.066, 38.37, 1.841, 'caladium', 0.032);
  // The doors on both sides of the sunroom lead through to the park.
  carpet(-4.11, 33.55, 3.743, 6.657);
  wicker(-5.727, 31.701, PI * 0.5, 2.029, 0.041);
  furniture('table_round', -4.181, 32.507, { size: 0.52, y: 0.041 });
  tea(-4.152, 32.494, 0.562, 0.48);
  seat('lounge', -2.68, 31.317, 3);
  planter(-5.952, 37.667, 1.839, 'caladium', 0.041);
  planter(-2.642, 29.356, 1.439, 'caladium', 0.041);
  furniture('bistro', -3.906, 37.129, { size: 0.922, rot: 1, y: 0.041 });
  pot(-3.891, 37.132, 0.828, 0.293);
  pendant(-4.257, 33.28, 0.57, 2.23, W.garden);
  planter(-0.628, 27.127, 1.826, 'caladium', 0.03);
  furniture('desk', -0.846, 29.411, { size: 0.799, y: 0.031, rot: 1 });
  W.garden.fixture(prop(scene, 'reading', -0.851, 29.911, { size: 0.533, y: 0.831, rot: 1, collide: false }));
  seat('lounge', 0.411, 29.084, 3);
}

// Dark wooden wall mouldings around the Bayes lobby.
function chairRail(x1, x2, z1, z2) {
  const m = oak();
  const dark = mat('oak', 0x895b40);
  for (const x of [x1 + 0.212, x2 - 0.212])
    for (const z of [z1 + 0.21, z2 - 0.21]) {
      box(scene, 0.183, 3, 0.19, m, x, 0, z);
    }
  for (const [a, b, z] of [
    [x1, 1.994, z1 + 0.211],
    [4.06, x2, z1 + 0.211],
    [x1, x2, z2 - 0.211],
  ]) {
    box(scene, b - a, 0.088, 0.148, m, (a + b) / 2, 0.737, z);
    box(scene, b - a, 0.239, 0.135, m, (a + b) / 2, 2.584, z);
  }
  for (const x of [x1 + 0.208, x2 - 0.208]) {
    box(scene, 0.153, 0.231, z2 - z1, m, x, 2.58, (z1 + z2) / 2);
  }
  // Each section ends at a door jamb or at a corner.
  const panels = (x, z, width, yaw) => {
    const g = at(x, 0.03, z, yaw),
      n = Math.round(width / 0.67),
      w = width / n;
    box(g, width, 0.727, 0.038, m, 0, 0, 0);
    for (let i = 0; i < n; i++) {
      const u = -width * 0.5 + w * (i + 0.5);
      box(g, w - 0.071, 0.536, 0.022, dark, u, 0.114, 0.022);
      box(g, w - 0.12, 0.493, 0.022, m, u, 0.136, 0.034);
    }
    box(g, width, 0.076, 0.107, dark, 0, 0.68, 0.023);
    box(g, width, 0.059, 0.103, dark, 0, 0, 0.02);
  };
  panels(8.686, 26.388, 9.491, 0);
  panels(13.516, 28.818, 4.739, -PI / 2);
  panels(13.516, 35.915, 6.131, -PI / 2);
  panels(-1.51, 29.537, 6.083, PI / 2);
  panels(-1.51, 36.761, 4.594, PI / 2);
}

export function otherRooms(W, whiteboard) {
  for (const x of [-18.595, -14.67, -10.794]) for (const z of [-16.34, -11.731, -7.95]) pendant(x, z, 0.42, 2.529);
  for (const [x, z] of [
    [-19.77, -19.31],
    [-9.48, -20.01],
    [-9.64, -6.416],
    [-8.89, 16.637],
    [-16.782, 21.046],
    [-23.755, 25.78],
  ]) {
    planter(x, z, 1.64, 'caladium', 0.031);
  }
  darwin(W, whiteboard);
  cantor(W, whiteboard);
  carpet(-20.448, 23.159, 6.556, 4.13);
  furniture('bistro', -20.353, 23.673, { size: 0.89, y: 0.033 });
  pot(-20.355, 23.673, 0.793, 0.269);
  seat('sofa3', -23.766, 22.261, 1);
  floorLamp(-23.917, 20.136);
  seat('settee', -17.675, 25.759, 2);
  furniture('desk', -20.96, 20.089, { size: 0.738, rot: 2, y: 0.031 });
  seat('dining', -20.861, 21.058, 2);
  pendant(-20.444, 23.05);
}

// Golden stitched blankets give explorers a small side quest that persists
// across chapters. The resting pose is also available anywhere with G.
export const blankets = [
  ['Balcony', -7.249, 2.944, 16.682, 1.626],
  ['Fireside', 13.986, 0.042, 14.665, PI],
  ['Sunroom', -4.895, 0.043, 36.366, -0.404],
  ['Daybed', -11.862, 0.572, 46.995, -1.26],
  ['Rose garden', -4.435, 0.569, 44.695, PI],
];
// Swap one embroidered patch per blanket, leaving the rest of the cloth batched.
function embroidery(paw) {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#fff';
    g.scale(4, 4);
    if (paw) {
      for (const [x, y, a] of [
        [11, 8, -0.22],
        [21, 8, 0.22],
        [4.7, 15, -0.39],
        [27.3, 15, 0.39],
      ]) {
        g.beginPath();
        g.ellipse(x, y, 3.13, 4.7, a, 0, 2 * PI);
        g.fill();
      }
      g.fill(
        new Path2D('M16 14 C11 14 11 17 7 21 C4 25 6 30 11 29 Q16 27 21 29 C26 30 28 25 25 21 C21 17 21 14 16 14'),
      );
    } else {
      g.translate(16, 16);
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 3.6 : i % 4 ? 10 : 15;
        g.lineTo(r * sin((i * PI) / 8), r * cos((i * PI) / 8));
      }
      g.fill();
    }
  });
}
export function sleepingPlaces(W) {
  const patches = [],
    star = embroidery(false),
    paw = embroidery(true);
  W.markBlankets = (flags) => patches.forEach((m, i) => (m.map = flags['nap' + i] ? paw : star));
  const velvet = mat('sail', 0x276766),
    binding = mat('sail', 0xf0b959);
  for (const [, x, y, z, yaw] of blankets) {
    const g = at(x, y, z, yaw);
    cushion(g, 0, 0.016, 0, 0.611, 0.038, 0.644, velvet, 0.018);
    for (const s of [-1, 1]) {
      box(g, 0.017, 0.004, 0.601, binding, s * 0.272, 0.034, 0);
      box(g, 0.564, 0.004, 0.015, binding, 0, 0.034, 0.284 * s);
      for (let i = 0; i < 13; i++)
        rod(g, [i * 0.043 - 0.258, 0.021, -0.308 * s], [i * 0.043 - 0.258, 0.006, -0.346 * s], 0.0065, binding);
    }
    const medallion = at(0, 0.037, 0, 0, g);
    const m = flat(0xfcd479, { emissive: 0x6c4b17 });
    mesh(medallion, new T.RingGeometry(0.168, 0.178, 30), m).rotation.x = -PI / 2;
    const patch = m.clone();
    patch.map = star;
    patch.alphaTest = 0.38;
    patch.userData.live = true;
    mesh(medallion, new T.PlaneGeometry(0.279, 0.279), patch, 0, 0.003, 0).rotation.x = -PI / 2;
    patches.push(patch);
    // A low solid on an upper floor still leaves the room beneath accessible.
    solid(x - 0.283, z - 0.294, x + 0.283, z + 0.294, y + 0.037, y);
  }
}

// Internal partitions keep their openings at walking height. Geometry and
// collisions come from the same interval so a jamb can't hide a wider solid.
function partition(x, z, length, across, finish, top = 2.993, y = 0.031) {
  const w = across ? length : 0.132,
    d = across ? 0.132 : length;
  box(scene, w, top - y, d, finish, x, y, z, 1.44);
  solid(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5, top, y);
  if (y < 0.1) box(scene, w + 0.037, 0.102, d + 0.037, flat(0xfffbef), x, y, z);
}
function deskStation(x, z, rot) {
  const angle = (rot * PI) / 2,
    a = sin(angle),
    b = cos(angle);
  furniture('station', x, z, { size: 1.187, rot, y: 0.031 });
  seat('swivel', x + a * 0.779, z + b * 0.779, rot + 2, 0.032, 1.11, 0.15);
}
function bedAndLamp(x, z, rot, lampOffset = 1.273) {
  prop(scene, 'bed', x, z, { y: 0.03, size: 1.109, rot, top: 0.611, pad: -0.041 });
  const a = sin((rot * PI) / 2),
    b = cos((rot * PI) / 2);
  const xx = x - 0.96 * a,
    zz = z - 0.96 * b;
  solid(
    xx - 0.08 - Math.abs(b) * 0.8,
    zz - 0.08 - Math.abs(a) * 0.8,
    xx + 0.08 + Math.abs(b) * 0.8,
    zz + 0.08 + Math.abs(a) * 0.8,
    1.12,
  );
  const sx = x + b * 1.213 - a * 0.708,
    sz = z - a * 1.213 - b * 0.708;
  furniture('table_round', sx, sz, { size: 0.55, y: 0.03 });
  pot(sx, sz, 0.58, 0.214);
  floorLamp(x - b * lampOffset - a * 0.714, z + a * lampOffset - b * 0.714, 1.405);
}
function darwin(W, whiteboard) {
  // Darwin has a work room with monitor desks, a wood-lined music nook
  // and sleeping quarters behind it. Leave both courtyard doors clear.
  const panel = mat('laminate', 0xf2dcb3, { rot: true }),
    plaster = mat('stucco', 0xfffbf3);
  partition(-15.87, 11.562, 2.76, false, panel);
  partition(-15.87, 15.727, 3.16, false, panel);
  partition(-15.87, 13.544, 1.217, false, panel, 3, 2.144);
  // Leave the sash beside the headboard clear of the shade.
  bedAndLamp(-18.217, 11.29, 0, 1.49);
  carpet(-18.29, 13.62, 3.01, 2.44, 0xf7efde);
  prop(scene, 'bookcase', -19.98, 15.85, { size: 1.836, y: 0.03, rot: 1 });
  deskStation(-17.523, 16.871, 2);
  pendant(-18.186, 13.802, 0.41, 2.43);
  deskStation(-9.79, 10.832, 0);
  deskStation(-11.576, 10.832, 0);
  deskStation(-8.784, 15.277, 3);
  whiteboard(-13.88, 10.476, 0, W.T.whiteboard, 2.12);
  partition(-13.57, 16.228, 2.249, false, plaster);
  carpet(-14.59, 15.51, 1.82, 2.319, 0xdccfb6);
  box(scene, 2.146, 2.815, 0.05, panel, -14.722, 0.03, 17.303);
  prop(scene, 'guitar', -15.24, 16.904, { size: 1.04, rot: 2, y: 0.034, pad: -0.032 });
  prop(scene, 'guitar', -14.761, 16.942, { size: 0.93, rot: 2, y: 0.031, pad: -0.024, tint: 0x96603f });
  stool(-14.312, 16.37, 0.031);
  floorLamp(-14.037, 16.926);
  seat('settee', -10.402, 16.789, 2);
  carpet(-10.958, 15.484, 2.024, 2.132, 0xebe5d9);
  pendant(-14.72, 13.57, 0.413, 2.41);
  pendant(-10.747, 13.717);
}
function cantor(W, whiteboard) {
  // A small meeting space opens onto a quieter room.
  whiteboard(-17.861, 19.684, 0, W.T.whiteboard2, 1.991);
  bedAndLamp(-23.305, 29.69, 1);
  carpet(-21.57, 29.577, 3.99, 3.37);
  deskStation(-20.498, 31.806, 2);
  planter(-23.838, 31.742, 1.66, 'caladium', 0.03);
  pendant(-21.604, 29.88);
  whiteboard(13.135, 29.41, 3, W.T.whiteboard, 2.475);
}

// 8 x 5 stacking chairs either side of a central aisle. Paws can go under
// the seat or land on it. Avoid a room-sized collider around the rows.
function rowChair(x, z, fabric, tube) {
  const g = at(x, 0.03, z);
  box(g, 0.465, 0.056, 0.408, fabric, 0, 0.397, 0);
  box(g, 0.467, 0.244, 0.056, fabric, 0, 0.579, 0.206).rotation.x = 0.112;
  const dark = flat(0x303337);
  for (const s of [-1, 1]) {
    const a = 0.201 * s;
    rod(g, [a, 0.019, -0.227], [a, 0.411, -0.143], 0.015, tube);
    rod(g, [a, 0.019, 0.228], [a, 0.428, 0.163], 0.015, tube);
    rod(g, [a, 0.403, 0.154], [a, 0.728, 0.214], 0.013, tube);
    box(g, 0.033, 0.025, 0.478, dark, a, 0.012, 0);
    solid(x + a - 0.019, z - 0.209, x + a + 0.019, z + 0.214, 0.445);
  }
  solid(x - 0.224, z - 0.191, x + 0.224, z + 0.197, 0.483, 0.417);
  solid(x - 0.221, z + 0.168, x + 0.221, z + 0.232, 0.864, 0.46);
}
function screen(x, z, yaw = 0) {
  const g = at(x, 0, z, yaw);
  const glass = canvasTex(512, 288, (c) => {
    const grad = c.createLinearGradient(0, 0, 440, 280);
    grad.addColorStop(0, '#151f31');
    grad.addColorStop(1, '#214f59');
    c.fillStyle = grad;
    c.fillRect(0, 0, 512, 288);
    c.strokeStyle = '#e9bf6f';
    c.lineWidth = 1.15;
    for (let i = 0; i < 11; i++) {
      c.beginPath();
      c.ellipse(256, 92, 20, 50, i * 0.571, 0, 2 * PI);
      c.stroke();
    }
    c.fillStyle = '#fff3cf';
    c.textAlign = 'center';
    c.font = 'italic 48px Georgia, serif';
    c.fillText('Lighthaven', 256, 210);
    c.font = '16px sans-serif';
    c.fillText('B E R K E L E Y', 256, 244);
  });
  box(g, 1.973, 1.131, 0.068, flat(0x23272a), 0, 0.924, 0);
  mesh(
    g,
    new T.PlaneGeometry(1.922, 1.081),
    flat(0xffffff, { map: glass, emissiveMap: glass, emissive: 0xffffff, emissiveIntensity: 0.47 }),
    0,
    1.491,
    0.037,
  );
  box(g, 0.095, 0.937, 0.084, flat(0x29272c), 0, 0, -0.074);
  box(g, 0.769, 0.053, 0.386, flat(0x2d333a), 0, 0.03, -0.046);
  solid(x - 0.073, z - 0.107, x + 0.073, z + 0.017, 0.958);
}
function gym() {
  const pine = mat('laminate', 0xe1c395),
    dark = flat(0x283238);
  for (const z of [-3.473, -1.04, 1.479]) {
    const light = flat(0xfffaff, { emissive: 0xfff5e6, emissiveIntensity: 0.92 });
    for (const x of [-19.822, -16.064]) box(scene, 1.39, 0.048, 0.137, light, x, 2.937, z);
  }
  // Give the rack individual uprights so walking between them works.
  const x = -19.917,
    z = -3.54;
  prop(scene, 'squat', x, z, { rot: 1, size: 2.31, y: 0.031, collide: false });
  for (const sign of [-1, 1]) {
    for (const side of [-1, 1]) {
      const a = x + side * 0.384,
        b = z + sign * 0.559;
      solid(a - 0.051, b - 0.051, a + 0.051, b + 0.051, 2.335);
    }
    solid(x - 0.65, z + 0.55 * sign - 0.044, x + 0.65, z + 0.55 * sign + 0.044, 0.099);
  }
  solid(x + 0.222, z - 1.113, x + 0.498, z + 1.113, 1.634, 1.184);
  prop(scene, 'workbench', -19.314, z, { rot: 1, size: 0.43, y: 0.032, collide: false });
  solid(-19.982, z - 0.149, -18.701, z + 0.149, 0.464, 0.343);
  for (const xx of [-19.847, -18.867]) solid(xx - 0.046, z - 0.17, xx + 0.046, z + 0.17, 0.345);
  prop(scene, 'weights', -20.297, -1.02, { size: 0.958, rot: 1, y: 0.031, pad: -0.031 });
  for (let i = 0; i < 3; i++)
    prop(scene, 'kettlebell', -19.682, -1.433 + i * 0.364, { y: 0.031, size: 0.225 + i * 0.043, rot: 1 });
  prop(scene, 'mat', -19.677, 1.686, { fit: 'w', size: 1.831, y: 0.033, collide: false });
  prop(scene, 'roll', -19.59, 2.716, { rot: 0, size: 0.142, y: 0.032, top: 0.175 });
  prop(scene, 'treadmill', -15.138, 0.861, { y: 0.031, size: 1.394, collide: false });
  solid(-15.543, -0.024, -14.748, 1.79, 0.241);
  solid(-15.52, 0.027, -14.773, 0.433, 1.426);
  // Vertical slats, towel hooks, water bottle and a wall clock.
  box(scene, 1.86, 2.845, 0.057, pine, -18.343, 0.027, 2.991);
  for (let i = 0; i < 16; i++)
    box(scene, 0.019, 2.813, 0.069, mat('oak', 0xb58c61), -19.208 + 0.115 * i, 0.032, 2.965);
  for (let i = 0; i < 3; i++) {
    const a = -18.93 + i * 0.47;
    rod(scene, [a, 1.56, 2.981], [a, 1.6, 2.835], 0.021, dark);
    if (i !== 1) {
      cushion(scene, a, 1.194, 2.805, 0.318, 0.838, 0.091, mat('wool', i ? 0x698b88 : cream), 0.034);
      for (const h of [0.842, 0.873]) box(scene, 0.313, 0.015, 0.013, flat(0xb6a987), a, h, 2.76);
    }
  }
  const face = canvasTex(256, 256, (c) => {
    c.fillStyle = '#f9f2e3';
    c.fillRect(0, 0, 256, 256);
    c.translate(128, 128);
    c.fillStyle = '#2b3333';
    for (let i = 0; i < 60; i++) {
      c.rotate(PI / 30);
      c.fillRect(i % 5 ? -1 : -3, -118, i % 5 ? 2 : 6, i % 5 ? 7 : 19);
    }
    c.rotate(1.71);
    c.fillRect(-5, -66, 10, 79);
    c.rotate(1.46);
    c.fillRect(-4, -92, 8, 102);
    c.fillStyle = '#b74421';
    c.rotate(2.6);
    c.fillRect(-2, -105, 4, 122);
  });
  const clock = at(-17.644, 2.02, -5.26);
  mesh(clock, new T.CircleGeometry(0.274, 32), dark);
  mesh(clock, new T.CircleGeometry(0.254, 32), flat(0xffffff, { map: face }), 0, 0, 0.002);
  box(scene, 1.606, 0.067, 0.377, pine, -17.736, 0.732, -5.055);
  solid(-18.543, -5.238, -16.932, -4.866, 0.799, 0.706);
  turned(
    scene,
    -17.948,
    0.799,
    -4.963,
    [
      [0, 0],
      [0.042, 0],
      [0.044, 0.18],
      [0.027, 0.21],
      [0.027, 0.239],
      [0, 0.24],
    ],
    flat(0x5ab7af),
  );
  cyl(scene, 0.029, 0.029, 0.021, dark, -17.948, 1.022, -4.963);
  pot(-18.28, -5.109, 0.799, 0.22);
  // Floor lamp is deliberately outside the running lane.
  planter(-14.997, -4.669, 1.279, 'caladium', 0.033);
}
export function eigenspace(W, whiteboard) {
  const oakWall = mat('laminate', 0xf6dbbf, { rot: true }),
    plaster = mat('stucco', 0xffffff);
  partition(-18.248, -10.224, 4.744, true, plaster);
  partition(-11.147, -10.224, 4.543, true, plaster);
  partition(-14.647, -10.224, 2.467, true, plaster, 3, 2.154);
  const frame = flat(0x545654, { metalness: 0.6, roughness: 0.45 });
  const fabric = [mat('carpet', 0x416373), mat('carpet', 0x567589)];
  for (let row = 0; row < 5; row++)
    for (const side of [-1, 1])
      for (let col = 0; col < 4; col++)
        rowChair(
          -14.684 + side * (1.12 + col * 0.748),
          -17.311 + row * 1.148,
          fabric[col === 1 && row % 2 ? 1 : 0],
          frame,
        );
  screen(-14.718, -20.404);
  whiteboard(-17.877, -20.294, 0, W.T.whiteboard, 2.626);
  box(scene, 0.594, 1.084, 0.452, mat('woodtable'), -12.43, 0.03, -19.419);
  solid(-12.726, -19.672, -12.132, -19.171, 1.118);
  // Lobby bench and meeting corner
  box(scene, 3.2, 0.095, 0.45, mat('cedar', 0xdca553), -18.9, 0.314, -5.95, 1);
  solid(-20.5, -6.18, -17.3, -5.72, 0.41, 0.314);
  for (const x of [-20.4, -17.4]) {
    box(scene, 0.074, 0.291, 0.397, frame, x, 0.03, -5.95);
    solid(x - 0.034, -6.14, x + 0.034, -5.753, 0.316);
  }
  W.spots.badgeEigen = [-18.9, 0.04, -5.95];
  seat('settee', -18.259, -9.394, 0);
  furniture('table_round', -18.247, -8.255, { size: 0.416, y: 0.03 });
  tea(-18.247, -8.25, 0.447, 0.378);
  deskStation(-9.537, -8.667, 3);
  gym();
  // Projecting room overlooking the small lawn
  partition(-17.117, 4.148, 1.551, false, oakWall);
  partition(-17.117, 6.362, 0.654, false, oakWall);
  partition(-17.117, 5.482, 1.142, false, oakWall, 3, 2.128);
  whiteboard(-16.824, 4.15, 1, W.T.whiteboard2, 1.325);
  carpet(-14.694, 5.031, 2.634, 2.294, 0xf7ece1);
  sofa(-14.63, 6.145, 2, 2.436, 0x95aa8d);
  seat('lounge', -13.433, 4.088, 3);
  furniture('table_round', -14.461, 4.838, { size: 0.408, y: 0.041 });
  pot(-14.487, 4.856, 0.449, 0.169);
  stool(-16.457, 6.257, 0.032);
  floorLamp(-13.083, 6.285);
  deskStation(-19.948, 4.748, 1);
  pendant(-18.951, 5.003, 0.39, 2.441);
  pendant(-14.654, 4.826, 0.462, 2.416);
}
