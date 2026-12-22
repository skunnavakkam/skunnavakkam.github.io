// Folded echoes of Sather Tower, the south gate and the Greek Theatre.
// The balcony is an actual landing place. The gaps under the ironwork
// are the same gaps the player and their folded wings travel through.
import {
  ink,
  cream,
  milk,
  straw,
  gold,
  ochre,
  vermilion,
  brick,
  wine,
  jade,
  pine,
  pool,
  peach,
  lilac,
  holder,
  typeset,
} from './paper-cut.js';
import { X, Z, tau } from './paper-plan.js';
import { garland } from './paper-sky.js';
const { PI, cos, sin, abs } = Math;
const pale = 0xf4d595,
  sand = 0xd0a365,
  umber = 0xaa6b49,
  patina = 0x469588,
  teal = 0x285d55,
  slate = 0x374251;
export const camp = [7.81, -9.418],
  balcony = 6.42;
export const towerClutch = [camp[0], camp[1] + 1.184, balcony + 0.243];
export const arch = [6.247, -2.548],
  sceneCentre = [18.447, 11.643, 0.359],
  roundabout = [5.846, -22.379];
function clock(g, w, h) {
  g.fillStyle = '#71553e';
  g.fillRect(0, 0, w, h);
  const r = w * 0.45;
  g.translate(w / 2, h / 2);
  for (const [k, c] of [
    [1.085, '#f8b452'],
    [1.034, '#243039'],
    [1, '#ffdb75'],
    [0.818, '#ffe399'],
  ]) {
    g.beginPath();
    g.arc(0, 0, k * r, 0, tau);
    g.fillStyle = c;
    g.fill();
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = '#173c41';
    g.fillRect(i % 5 ? -1 : -2, -r * 0.96, i % 5 ? 2 : 4, i % 5 ? 4 : 11);
    if (i % 5 === 0)
      typeset(
        g,
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
        0,
        -r * 0.707,
        31,
        23,
        ink,
        'bold serif',
      );
    g.rotate(PI / 30);
  }
  g.strokeStyle = '#c78846';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, r * 0.502, 0, tau);
  g.stroke();
}
function tower(a, b) {
  const [x, z] = camp,
    g = b.turn(x, 0, z);
  const cap = (y, w, h, c) => {
    g.card(0, y, 0, w, h, w, c);
    a.block(x, z, w, w, y + h, y);
  };
  cap(0, 3.071, 0.125, umber);
  cap(0.125, 2.77, 0.103, cream);
  cap(0.228, 2.54, 0.111, pale);
  g.block(0, 0.339, 0, 2.128, 5.772, 2.128, pale);
  a.block(x, z, 2.174, 2.174, 6.169, 0.339);
  cap(6.076, 2.385, 0.181, cream);
  cap(6.254, 4.451, balcony - 6.254, straw);
  g.block(0, balcony, 0, 1.834, 1.581, 1.834, pale);
  a.block(x, z, 1.878, 1.878, 8.24, balcony);
  cap(7.915, 2.147, 0.247, cream);
  const hands = [];
  for (let k = 0; k < 4; k++) {
    const face = g.turn(0, 0, 0, (k * PI) / 2);
    face.front(0, 2.665, 1.072, 1.485, 4.061, 0xe1bf84);
    face.front(0, 2.655, 1.079, 1.336, 4.038, 0xd1a36d);
    face.front(0, 2.698, 1.089, 1.196, 3.949, cream);
    for (const side of [-1, 1]) {
      face.block(side * 0.856, 0.336, 1.064, 0.177, 5.686, 0.091, cream);
      face.block(side * 0.901, 4.821, 1.071, 0.179, 1.164, 0.169, pale);
      face.front(side * 0.417, 3.338, 1.094, 0.12, 0.549, umber);
      face.front(side * 0.421, 3.338, 1.101, 0.069, 0.477, ink);
      face.front(side * 0.417, 2.287, 1.098, 0.12, 0.538, umber);
      face.front(side * 0.421, 2.287, 1.105, 0.069, 0.46, ink);
      face.block(side * 0.825, balcony, 0.869, 0.163, 1.477, 0.135, cream);
    }
    face.front(0, 5.424, 1.091, 1.371, 1.324, sand);
    face.stamp(0, 5.425, 1.099, 1.184, 1.184, 'dial', 228, 228, clock);
    // All four faces keep the same fair time.
    const clockFace = holder(a.group, x, 5.425, z, (k * PI) / 2);
    for (const side of [0, 1]) {
      const hand = a.cut();
      hand.front(0, 0.145, 0, 0.048 + side * 0.027, side ? 0.329 : 0.551, ink);
      hand.disc(0, 0, 0.006, 0.049, wine, 10);
      if (!side)
        hand.face(
          [
            [-0.043, 0.396, 0.002],
            [0, 0.496, 0.002],
            [0.043, 0.396, 0.002],
          ],
          ink,
        );
      const mesh = hand.bake(clockFace, 'Hands', false);
      mesh.position.z = 1.118 + side * 0.012;
      hands.push(mesh);
    }
    for (let i = -1; i <= 1; i++) {
      const towerFace = face.turn(i * 0.514, balcony + 0.146, 0.935);
      towerFace.front(0, 0.562, 0.011, 0.394, 1.006, slate);
      towerFace.arc(0, 1.05, 0.012, 0.195, 0, PI, 0.197, slate, 9);
      towerFace.arc(0, 1.05, 0.022, 0.241, 0, PI, 0.058, sand, 9);
      towerFace.front(0, 0.774, 0.017, 0.036, 0.794, gold, 'lit');
      const bell = towerFace.turn(0, 0.241, 0.049);
      bell.tube(0, 0, 0, 0.14, 0.097, 0.202, ochre, 8);
      bell.tube(0, -0.033, 0, 0.173, 0.135, 0.059, gold, 8);
      bell.ball(0, 0.213, 0, 0.104, ochre, 8, 'paper', 0.063);
      bell.ball(0, -0.045, 0, 0.049, straw, 7);
    }
    for (let i = -5; i <= 5; i++) face.block(i * 0.189, 7.795, 0.934, 0.105, 0.159, 0.144, sand);
    face.block(0, balcony, 2.176, 4.45, 0.094, 0.089, gold);
    for (let i = -3; i <= 3; i++) {
      face.tube(i * 0.598, balcony + 0.077, 2.183, 0.046, 0.034, 0.071, pine, 6);
      face.ball(i * 0.598, balcony + 0.184, 2.183, 0.063, milk, 6, 'lit');
    }
    face.label(
      0,
      6.333,
      2.23,
      3.847,
      0.147,
      '  S   A   T   H   E   R      •      N I G H T   F A I R  ',
      gold,
      teal,
      'bold sans-serif',
      false,
    );
    face.block(0, 0.389, 1.072, 0.826, 1.28, 0.157, umber);
    face.front(0, 0.979, 1.155, 0.715, 1.099, pine);
    for (const s of [-1, 1]) {
      face.front(0.161 * s, 1.147, 1.161, 0.269, 0.48, 0xf9ba67, 'lit');
      face.front(0.16 * s, 0.683, 1.16, 0.249, 0.263, jade);
      face.front(0.16 * s, 1.192, 1.165, 0.273, 0.038, teal);
    }
    face.arc(0, 1.534, 1.157, 0.433, 0, PI, 0.436, umber, 9);
    face.arc(0, 1.534, 1.169, 0.363, 0, PI, 0.364, 0xf2b364, 9, 'lit');
    face.arc(0, 1.534, 1.18, 0.298, 0, PI, 0.029, patina, 9);
    face.block(0, 1.998, 1.069, 0.991, 0.124, 0.105, straw);
    face.block(0, 4.611, 1.067, 2.017, 0.111, 0.131, sand);
    face.block(0, 5.987, 1.092, 2.204, 0.161, 0.186, cream);
    face.face(
      [
        [-0.993, 8.13, 0.993],
        [0.993, 8.13, 0.993],
        [0, 10.581, 0],
      ],
      k % 2 ? patina : teal,
    );
    face.strut([0.993, 8.13, 0.993], [0, 10.581, 0], 0.027, gold, 4);
  }
  g.tube(0, 10.481, 0, 0.092, 0.023, 0.594, gold, 8);
  g.ball(0, 10.923, 0, 0.164, milk, 8, 'lit');
  // Narrow the cap with height, keeping the overhanging balcony open below.
  for (let k = 0; k < 5; k++) {
    const w = 1.989 - k * 0.399;
    a.block(x, z, w, w, 8.669 + k * 0.488, 8.132 + k * 0.488);
  }
  g.top(0, balcony + 0.006, 1.612, 1.458, 0.824, teal);
  for (const k of [-1, 1]) g.top(0.648 * k, balcony + 0.013, 1.618, 0.049, 0.747, cream);
  g.block(0, balcony, 1.093, 0.449, 0.243, 0.273, brick);
  g.label(0, balcony + 0.137, 1.234, 0.368, 0.118, 'LIFT', cream, ink);
  g.tube(0, balcony + 0.228, 1.117, 0.088, 0.091, 0.047, ochre, 10);
  a.lamp(x, balcony + 0.619, z + 1.521, 2.656, 3.45, 0xffce70);
  a.animate((dt, t) => {
    const minute = t / 26.1 + 0.183;
    for (const [i, m] of hands.entries()) m.rotation.z = -(i % 2 ? (minute + 7) / 12 : minute) * tau;
  });
}
function gate(a, b) {
  const [x, z] = arch,
    g = b.turn(x, 0, z);
  const sideColour = 0x175f59;
  for (const s of [-1, 1]) {
    for (const end of [0, 1]) {
      const u = (1.815 + 0.543 * end) * s,
        h = end ? 1.771 : 2.399;
      const post = g.turn(u, 0, 0);
      post.block(0, 0, 0, 0.384, 0.206, 0.488, umber);
      post.block(0, 0.207, 0, 0.337, 0.143, 0.434, cream);
      post.block(0, 0.349, 0, 0.289, h - 0.349, 0.339, pale);
      post.block(0, h, 0, 0.402, 0.106, 0.428, cream);
      post.tube(0, h + 0.105, 0, 0.229, 0.161, 0.193, sideColour, 8);
      post.tube(0, h + 0.298, 0, 0.067, 0.066, 0.211, gold, 7);
      post.ball(0, h + 0.551, 0, 0.13, milk, 8, 'lit', 0.169);
      post.front(0, 1.033, 0.172, 0.156, 0.867, sand);
      post.front(0, 1.032, 0.177, 0.087, 0.81, cream);
      a.block(x + u, z, 0.345, 0.411, h + 0.649);
    }
    g.front(s * 2.067, 0.927, 0, 0.339, 1.754, sideColour);
    g.strut([s * 1.815, 2.504, 0], [s * 2.358, 1.832, 0], 0.047, patina);
  }
  const curve = (u) => 2.682 - 0.164 * u * u;
  const n = 24;
  for (let i = 0; i < n; i++) {
    const u = (i - n / 2) * 0.139,
      v = u + 0.139;
    for (const j of [0, 0.236]) {
      g.strut([u, curve(u) + j, 0], [v, curve(v) + j, 0], 0.037, sideColour);
      g.face(
        [
          [u, curve(u) + j, 0.038],
          [v, curve(v) + j, 0.038],
          [v, curve(v) + j + 0.03, 0.038],
          [u, curve(u) + j + 0.03, 0.038],
        ],
        patina,
      );
    }
    g.strut([u, curve(u), 0], [v, curve(v) + 0.236, 0], 0.016, patina, 4);
    g.strut([v, curve(v), 0], [u, curve(u) + 0.236, 0], 0.017, patina, 4);
    g.disc(u, curve(u) + 0.236, 0.072, 0.027, gold, 6);
    if (i % 3 === 0) a.block(x + u + 0.2085, z, 0.417, 0.114, curve(u + 0.209) + 0.34, curve(u + 0.209) - 0.07);
  }
  for (const k of [-1, 1]) {
    const face = g.turn(0, 0, 0, k > 0 ? 0 : PI);
    face.block(0, 2.338, 0.012, 2.047, 0.287, 0.123, sideColour);
    face.label(0, 2.491, 0.087, 1.957, 0.249, 'SATHER   GATE', gold, sideColour, 'bold serif');
    for (const s of [-1, 1]) {
      face.arc(s * 1.307, 2.021, 0.046, 0.251, 0, PI * 2, 0.038, patina);
      face.strut([s * 1.671, 1.716, 0], [s * 0.938, 2.497, 0], 0.034, teal);
      face.disc(s * 1.306, 2.017, 0.055, 0.073, ochre, 7);
    }
  }
  a.block(x, z, 2.065, 0.171, 2.633, 2.34);
  for (let i = 0; i < 5; i++) g.top(0, 0.009, -0.44 + i * 0.219, 3.273, 0.192, straw);
}
function stage(a, b) {
  const [x, z] = sceneCentre,
    g = b.turn(x, 0, z);
  const fill = 0xf2cb86;
  g.shadow(0, 0.01, 0.134, 6.347, 6.438);
  for (let j = 0; j < 3; j++) {
    const w = 4.631 - j * 0.081,
      d = 2.746 - j * 0.172;
    g.card(0, j * 0.119, 0, w, 0.12, d, fill);
    a.block(x, z, w, d, (j + 1) * 0.119 + 0.001, j * 0.119);
  }
  const wall = g.turn(0, 0, -1.062);
  wall.block(0, 0.355, 0, 4.33, 2.207, 0.253, 0xc58d53);
  a.block(x, z - 1.062, 4.356, 0.375, 2.722, 0.355);
  wall.block(0, 2.478, 0.044, 4.526, 0.204, 0.438, cream);
  wall.label(
    0,
    2.599,
    0.269,
    4.114,
    0.178,
    'H E A R S T     •     G R E E K     T H E A T R E',
    milk,
    0x965133,
    'bold serif',
    false,
  );
  for (let i = -2; i <= 2; i++) {
    const v = wall.turn(i * 0.826, 0.352, 0.14);
    v.front(0, 1.047, 0.013, 0.643, 1.936, 0x5e363a);
    v.front(0, 0.876, 0.019, 0.58, 1.726, 0x302638);
    v.front(0, 1.859, 0.041, 0.66, 0.228, wine);
    v.disc(0, 1.877, 0.049, 0.063, ochre, 7);
    for (const k of [-1, 1]) {
      v.face(
        [
          [0.289 * k, 0.134, 0.028],
          [0.289 * k, 1.613, 0.028],
          [0.083 * k, 1.613, 0.028],
          [0.205 * k, 0.613, 0.028],
        ],
        brick,
      );
      v.face(
        [
          [0.285 * k, 0.031, 0.048],
          [0.218 * k, 0.646, 0.048],
          [0.134 * k, 0.041, 0.048],
        ],
        vermilion,
      );
      v.front(0.227 * k, 0.653, 0.048, 0.111, 0.046, gold);
    }
  }
  for (let i = 0; i < 6; i++) {
    const col = wall.turn((i - 2.5) * 0.826, 0.358, 0.254);
    col.tube(0, 0, 0, 0.136, 0.098, 1.95, cream, 10);
    col.tube(0, 1.949, 0, 0.124, 0.182, 0.138, pale, 8);
    col.block(0, 2.055, 0, 0.354, 0.098, 0.317, cream);
    col.tube(0, 0, 0, 0.167, 0.157, 0.136, cream, 9);
    a.round(x + (i - 2.5) * 0.826, z - 0.809, 0.129, 2.441, 0.35);
  }
  for (let i = -1; i <= 1; i++) g.tube(i * 1.23, 0.358, 0.945, 0.071, 0.084, 0.066, gold, 8, 'lit');
  // Crossed flat tiers step up around the orchestra. The aisle between
  // them is wide enough to walk a rat one seat at a time.
  for (let k = -3; k <= 3; k++) {
    const dx = k * 0.734,
      dz = -0.053 * k * k;
    const n = abs(k) === 3 ? 6 : 7;
    for (let i = 0; i < n; i++) {
      const y = (i + 1) * 0.107,
        v = 1.93 + dz + i * 0.357;
      g.card(dx, 0, v, 0.733, y, 0.358, i % 2 ? pale : sand);
      g.top(dx, y + 0.003, v, 0.711, 0.273, k === 0 ? peach : brick);
      a.block(x + dx, z + v, 0.736, 0.359, y);
    }
  }
  for (const k of [-1, 1]) a.lamp(x + k * 1.426, 1.61, z + 0.331, 1.712, 2.848, 0xffbb73);
  for (let i = -2; i <= 2; i++) wall.block(i * 0.761, 2.677, 0.027, 0.14, 0.14, 0.19, sand);
}
function pony(g, colour) {
  // Two mirrored folds meet at the ridge of the paper horse.
  for (const k of [-1, 1]) {
    const v = 0.087 * k;
    const nose = [0.389, 0.162, 0.005],
      head = [0.267, 0.324, v * 0.427],
      tail = [-0.42, 0.101, 0.032],
      seat = [-0.031, 0.122, v];
    g.face([[-0.256, 0.078, v], seat, [0.197, -0.025, v], [-0.107, -0.132, v]], colour);
    g.face(
      [
        [-0.206, 0.049, v],
        [-0.147, -0.129, v],
        [-0.329, -0.253, v],
      ],
      peach,
    );
    g.face(
      [
        [0.047, -0.014, v],
        [0.297, -0.247, v],
        [0.172, -0.023, v],
      ],
      peach,
    );
    g.face([seat, head, [0.173, -0.082, v]], colour);
    g.face([head, [0.224, 0.105, v], nose], milk);
    g.face([head, [0.166, 0.409, v], [0.19, 0.264, v]], ochre);
    g.face([tail, [-0.242, 0.071, v], [-0.317, -0.059, v]], cream);
    g.face(
      [
        [-0.12, 0.103, v * 1.019],
        [0.119, 0.011, v * 1.019],
        [-0.02, -0.075, v * 1.019],
      ],
      wine,
    );
    g.disc(0.261, 0.213, v, 0.013, ink, 6);
  }
}
function carousel(a, b) {
  const [x, z] = roundabout,
    g = b.turn(x, 0, z);
  g.shadow(0, 0.011, 0, 6.656, 6.675);
  g.tube(0, 0, 0, 2.395, 2.329, 0.104, brick, 28);
  g.tube(0, 0.104, 0, 2.197, 2.178, 0.095, gold, 28);
  g.tube(0, 0.199, 0, 2.191, 2.168, 0.017, straw, 28);
  a.round(x, z, 2.383, 0.104);
  a.round(x, z, 2.174, 0.216);
  g.tube(0, 0.219, 0, 0.576, 0.537, 1.88, teal, 16);
  a.round(x, z, 0.576, 2.119);
  for (let i = 0; i < 8; i++) {
    const face = g.turn(0, 0, 0, (i * PI) / 4);
    face.front(0, 1.116, 0.538, 0.333, 1.566, wine);
    face.front(0, 1.137, 0.547, 0.274, 1.466, cream);
    face.disc(0, 1.337, 0.556, 0.129, ochre, 12);
    face.front(0, 0.957, 0.561, 0.053, 0.526, brick);
  }
  for (let i = 0; i < 24; i++) {
    const pt = (k) => [2.449 * sin((k * PI) / 12), 2.537, 2.449 * cos((k * PI) / 12)];
    const p = pt(i),
      q = pt(i + 1),
      n = i % 2 ? cream : brick;
    g.face([p, q, [0, 3.916, 0]], n);
    g.face([p, q, [q[0], 2.111, q[2]], [p[0], 2.111, p[2]]], n);
    const u = g.turn(0, 2.221, 0, ((i + 0.5) * PI) / 12);
    u.disc(0, 0, 2.447, 0.29, n, 12);
    u.disc(0, 0.027, 2.456, 0.118, gold, 10);
    u.disc(0, 0.027, 2.462, 0.068, milk, 8, 'lit');
    g.strut(p, [0, 3.921, 0], 0.016, ochre, 4);
  }
  a.round(x, z, 2.453, 2.613, 1.979);
  for (let i = 0; i < 4; i++) a.round(x, z, 2.216 - 0.555 * i, 2.965 + 0.334 * i, 2.539 + 0.334 * i);
  g.tube(0, 3.899, 0, 0.116, 0.047, 0.695, ochre, 8);
  g.face(
    [
      [0, 4.197, 0],
      [0, 4.599, 0],
      [0.626, 4.286, 0],
    ],
    vermilion,
  );
  const spin = holder(a.group, x, 0, z);
  const rack = a.cut(),
    ponies = [];
  const wheel = (a.wheel = { ponies, phase: 0, rate: 0.246, rider: null });
  for (let i = 0; i < 7; i++) {
    const h = (i * tau) / 7;
    const u = rack.turn(0, 0, 0, h);
    u.tube(0.083, 0.225, 1.359, 0.021, 0.028, 1.904, gold, 6);
    u.tube(0.083, 0.223, 1.359, 0.081, 0.027, 0.21, brick, 6);
    const p = a.cut();
    pony(p, [milk, pool, gold, vermilion, lilac, peach, cream][i]);
    p.block(-0.088, 0.107, 0, 0.155, 0.062, 0.244, brick);
    p.block(-0.096, 0.142, 0, 0.137, 0.025, 0.253, straw);
    for (let s of [-1, 1]) {
      const seat = p.turn(-0.068, -0.034, 0.112 * s, s === 1 ? 0 : PI);
      seat.front(0, 0.014, 0.018, 0.154, 0.196, wine);
      seat.disc(0, 0.041, 0.021, 0.046, gold, 9);
    }
    const m = p.bake(spin, 'Folded horse');
    m.rotation.y = h;
    m.position.set(sin(h) * 1.359, 0.859, cos(h) * 1.359);
    const c = a.round(x, z, 0.154, 2.079, 0.21);
    c.moving = true;
    c.envelope = { x1: X + x - 1.6, x2: X + x + 1.6, z1: Z + z - 1.6, z2: Z + z + 1.6 };
    ponies.push({ h, c, m });
  }
  rack.bake(spin, 'Carousel shafts');
  a.animate((dt, t, reset) => {
    if (reset) {
      wheel.phase = 0;
      wheel.rate = 0.246;
      wheel.rider = null;
    }
    wheel.phase += dt * wheel.rate;
    const phase = wheel.phase;
    spin.rotation.y = phase;
    for (const { h, c, m } of ponies) {
      m.position.y = 0.879 + 0.252 * sin(t * 1.77 + h);
      c.top = wheel.rider?.c === c ? 0.217 : 2.079;
      c.cx = X + x + 1.359 * sin(phase + h);
      c.cz = Z + z + 1.359 * cos(phase + h);
      c.x1 = c.cx - c.outer;
      c.x2 = c.cx + c.outer;
      c.z1 = c.cz - c.outer;
      c.z2 = c.cz + c.outer;
    }
  });
  for (const k of [-1, 1]) a.lamp(x + 1.195 * k, 1.798, z + 0.62, 1.426, 2.978, 0xffb66e);
}
export function campus(a) {
  const b = a.plate;
  tower(a, b);
  gate(a, b);
  stage(a, b);
  carousel(a, b);
  garland(b, [3.881, 2.163, -2.578], [-0.113, 2.758, -2.649], 0.264, false);
}
