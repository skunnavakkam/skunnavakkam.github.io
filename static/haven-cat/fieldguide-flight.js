// Bird plumage, feather fans and the two kinds of large moth. Shapes,
// patterns and movement are drawn here, without downloaded illustrations.
// Natural history references for anatomy and behaviour
// https://www.nps.gov/articles/anna-s-hummingbird.htm
// https://hort.extension.wisc.edu/articles/white-lined-sphinx-moth-hyles-lineata/
import { THREE as T } from './engine.js';
import { group, skin, noise, sample, unit, tau, mix, ink, mark, gradient, stipple } from './fieldguide-studio.js';
const { sin, cos, sqrt, pow, PI, max, min, abs } = Math;

// Quills overlap at the breast. The folded coverts are a different shape
// from the long, nearly transparent flight feathers.
function plumage(head) {
  return (c, w, h) => {
    const rand = noise(head ? 112 : 358);
    const belly = ['#c1c3a0', '#e7dfcd', '#e4dec7', '#afafa0'];
    const cheek = ['#382839', '#62443f', '#594d3c', '#473b39'];
    const green = ['#176451', '#329057', '#588644', '#1b6046', '#559d59', '#8fa43b'];
    const rose = ['#942448', '#e81d68', '#bc1359', '#f5356c', '#791748', '#f8668b'];
    c.fillStyle = '#283b30';
    c.fillRect(0, 0, w, h);
    for (let row = -1; row < 24; row++) {
      const y = (row / 22) * h;
      for (let i = -1; i < 34; i++) {
        const x = ((i + (row % 2) * 0.43) / 32) * w;
        const side = abs(x / w - 0.5),
          k = rand();
        const paint = head
          ? (side > 0.322 && y < h * 0.64) || (side < 0.144 && y > h * 0.12 && y < h * 0.78)
            ? rose
            : side < 0.247
              ? green
              : cheek
          : side > 0.362 + 0.024 * cos(y * 0.12) + 0.04 * k
            ? belly
            : green;
        const tint = paint[Math.floor(k * paint.length)];
        const x0 = x + rand() * 2 - 1,
          y0 = y + rand() * 2;
        mark(c, '#1f202988', x0, y0 + 3, w / 46, h / 21);
        mark(c, tint, x0, y0, w / 47, h / 22);
        ink(c, paint === rose ? '#ffeca059' : '#ffee9838', 1.44, [x0 - 4, y0 + 4], [x0, y0 + 10, x0 + 4, y0 + 5]);
        if (rand() > 0.5) ink(c, '#1b142637', 1, [x0 + 1, y0 + 11], [x0 - 1, y0 + 1]);
      }
    }
    stipple(c, w, h, 5800, 1.17);
  };
}
function quill(c, w, h) {
  c.fillStyle = gradient(c, 0, 0, w, 0, '#384b4a', '#39484c', '#574856', '#6e6563');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 112; i++) {
    const x = (i * w) / 112;
    ink(c, i % 2 ? '#342e426b' : '#fff9eb29', 1.13, [x - 6, h * 0.52], [x + 21, 0]);
    ink(c, i % 2 ? '#211b3555' : '#fff9eb36', 1.2, [x, h * 0.52], [x + 7, h]);
  }
  ink(c, '#99877c', 2.3, [0, h * 0.48], [w, h * 0.48]);
  ink(c, '#f4ddc365', 4.5, [0, 0], [w, 0]);
  ink(c, '#120f20aa', 5, [0, h], [w, h]);
}
function feather(a, g, m, x, y, z, dx, dy, dz, r, camber = 0) {
  const k = 1 / Math.hypot(dx, dz);
  a.mesh(
    g,
    skin(10, 4, (u, v) => {
      const s = (v - 0.5) * 2;
      const span = r * pow(max(0, sin(PI * pow(u, 1.36))), 0.39);
      return [
        x + dx * u + dz * s * span * k,
        y + dy * u + sin(u * PI) * camber - 0.18 * s * s * span,
        z + dz * u - dx * s * span * k,
      ];
    }),
    m,
  );
}
export function hummingbird(a, g) {
  const torso = group(g),
    head = group(torso, 0, 0.018, 0.034),
    tail = group(torso, 0, 0.002, -0.045);
  const folded = group(torso),
    feet = group(torso, 0, -0.014, -0.013);
  const coat = a.paint('emerald', plumage(false), 460, 340, { roughness: 0.56, metalness: 0.18 });
  const throat = a.paint('carmine', plumage(true), 460, 340, { roughness: 0.43, metalness: 0.24 });
  const flight = a.paint('primary', quill, 328, 112, { roughness: 0.55 });
  const frame = group(torso);
  // A slim, spindle-shaped body and low shoulders.
  a.body(
    frame,
    coat,
    [
      [-0.057, 0.004, 0.0003, 0.0004],
      [-0.045, 0.002, 0.009, 0.011],
      [-0.024, 0, 0.017, 0.017],
      [-0.006, 0, 0.023, 0.022],
      [0.011, 0.003, 0.022, 0.023],
      [0.024, 0.009, 0.017, 0.017],
      [0.038, 0.015, 0.011, 0.011],
      [0.041, 0.016, 0, 0],
    ],
    28,
    22,
  );
  const face = group(head);
  a.body(
    face,
    throat,
    [
      [-0.023, -0.003, 0.001, 0.002],
      [-0.015, -0.002, 0.016, 0.017],
      [0, 0, 0.021, 0.021],
      [0.012, 0.001, 0.017, 0.015],
      [0.02, -0.001, 0.009, 0.008],
      [0.027, -0.002, 0.004, 0.003],
    ],
    28,
    19,
  );
  a.taper(face, 0x251e27, [0, -0.001, 0.019], [0, -0.003, 0.072], 0.00385, 0.0003, 10);
  a.taper(face, 0x62505a, [0, 0.0014, 0.023], [0, -0.002, 0.066], 0.00111, 0.0002);
  const beak = group(head, 0, -0.003, 0.018);
  a.taper(beak, 0x241723, [0, -0.0003, 0.002], [0, -0.0005, 0.053], 0.00256, 0.00028, 8);
  const tongue = a.taper(beak, 0xe28768, [0, 0, 0.051], [0, 0, 0.064], 0.00053, 0.0002);
  const wings = [];
  const shimmer = a.material('flight sheen', {
    color: 0x7f917d,
    roughness: 0.85,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  for (const s of [-1, 1]) {
    // Small white postocular spot, dark cheek, glints on both eyes.
    a.ell(face, 0xf3f2d3, s * 0.0197, 0.0013, -0.0035, 0.00143, 0.002, 0.0043);
    a.pipe(
      face,
      0x131f20,
      0.0023,
      [
        [s * 0.0189, -0.003, -0.009],
        [s * 0.0201, -0.002, 0.002],
        [s * 0.013, -0.001, 0.013],
      ],
      7,
    );
    a.eye(face, s * 0.0197, 0.0037, 0.0049, 0.00437, s, 0.94);
    a.pipe(
      face,
      0xe6dbb4,
      0.0008,
      [
        [s * 0.0164, 0.001, 0.01],
        [s * 0.0125, 0.0016, 0.016],
        [s * 0.006, 0.0012, 0.019],
      ],
      7,
    );
    // Rose-scale throat feathers stand proud of the breast when singing.
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 5; j++) {
        const u = j / 5,
          v = row / 3;
        const m = a.ell(
          face,
          [0xdc1455, 0x9c2047, 0xf93a67, 0xad164f][(j + row) % 4],
          s * (u + 0.1) * (0.017 - 0.002 * v),
          -0.013 - 0.006 * v + 0.006 * u,
          0.011 - 0.009 * v + 0.005 * (1 - u),
          0.00298,
          0.00226,
          0.00554,
          9,
        );
        m.rotation.x = -0.34;
        m.rotation.y = -s * (0.09 + 0.39 * u);
      }
    const leg = group(feet, s * 0.008, 0, 0);
    a.pipe(
      leg,
      0x44332d,
      0.0015,
      [
        [0, 0, 0],
        [s * 0.002, -0.009, -0.006],
        [0, -0.019, 0.002],
      ],
      5,
    );
    for (const t of [-1, 1]) {
      a.pipe(
        leg,
        0x25192b,
        0.0011,
        [
          [0, -0.019, 0.002],
          [t * 0.003, -0.021, 0.004],
          [t * 0.004, -0.022, 0.01],
          [t * 0.004, -0.025, 0.011],
        ],
        7,
      );
    }
    a.pipe(
      leg,
      0x25192b,
      0.0011,
      [
        [0, -0.019, 0.002],
        [0, -0.02, -0.003],
        [s * 0.003, -0.024, -0.006],
      ],
      5,
    );

    const covert = group(folded, s * 0.0218, 0.003, 0.007);
    const cover = a.ell(covert, flight, 0, 0, -0.037, 0.004, 0.012, 0.043);
    cover.rotation.y = s * 0.221;
    cover.rotation.x = -0.094;
    const arm = group(g, s * 0.012, 0.011, 0.007);
    arm.scale.x = s;
    const fan = group(arm);
    for (let j = 0; j < 11; j++) {
      const f = j / 10;
      feather(
        a,
        fan,
        flight,
        0.006,
        0.0016 - 0.00041 * j,
        0.008 - 0.019 * f,
        0.124 - 0.053 * f * f,
        -0.004 - 0.005 * f,
        0.041 - 0.096 * f,
        0.0105 + 0.0014 * f,
        0.008,
      );
    }
    for (let j = 0; j < 6; j++) {
      const f = j / 5;
      feather(
        a,
        fan,
        [0x2a654d, 0x4c754b, 0x335841][j % 3],
        0,
        0.005 - 0.0003 * j,
        0.011 - 0.021 * f,
        0.073 - 0.034 * f,
        0,
        0.018 - 0.041 * f,
        0.0083,
        0.006,
      );
    }
    a.batch(fan);
    const blur = a.mesh(
      arm,
      skin(16, 12, (u, v) => {
        const t = (v - 0.5) * 1.85;
        return [0.129 * u * cos(t), 0.002 + 0.027 * sin(u * PI) * v - 0.008 * v, 0.124 * u * sin(t) - 0.008];
      }),
      shimmer,
    );
    blur.rotation.z = 0.06;
    wings.push({ fan, arm, blur, s });
    for (let j = 0; j < 8; j++) {
      const f = j / 7;
      feather(
        a,
        folded,
        j < 3 ? 0x3d6748 : flight,
        s * (0.012 + 0.009 * f),
        0.015 - 0.014 * f,
        0.014,
        -s * 0.009,
        -0.007,
        -0.095 - 0.002 * f,
        0.0055,
        0.005,
      );
    }
    for (let j = 0; j < 4; j++) {
      feather(
        a,
        tail,
        [0x1c4c41, 0x285942, 0x154137, 0x333335][j],
        0,
        0.005 - 0.001 * j,
        0,
        s * (0.002 + 0.0041 * j),
        0.003,
        -0.056 + 0.001 * j,
        0.0052,
        -0.002,
      );
    }
  }
  for (const item of [frame, face, folded, tail, feet]) a.batch(item);
  return (t, { land = 0, drink = 0, lean = 0, turn = 0, cry = 0, speed = 0 } = {}) => {
    const phase = t * 52.91;
    const fold = unit((land - 0.42) * 1.9);
    torso.rotation.x = -0.42 - 0.28 * land + 0.31 * unit(speed) + 0.042 * sin(2.9 * t) - 0.07 * drink;
    head.rotation.x = -torso.rotation.x + 0.12 * drink + 0.022 * sin(4.6 * t);
    head.rotation.y = turn + land * 0.76 * sin(0.9 * t + 0.64 * sin(4.7 * t)) ** 5;
    head.rotation.z = land * 0.12 * cos(2.5 * t);
    tail.rotation.x = land * 0.21 + 0.13 * sin(t * 7) * (0.3 + speed * 0.5) + 0.13 * lean;
    tail.scale.x = 1 + 0.66 * min(0.94, abs(lean) + cry + drink * 0.38);
    feet.scale.setScalar(0.22 + 0.78 * land);
    feet.rotation.x = -0.12 - 0.48 * land;
    beak.rotation.x = cry * 0.134 + drink * 0.023;
    tongue.visible = drink > 0.48;
    tongue.scale.y = 0.54 + 0.43 * sin(t * 48);
    tongue.position.z = 0.051 + 0.0065 * tongue.scale.y;
    folded.visible = fold > 0.38;
    for (const { arm, fan, blur } of wings) {
      arm.visible = fold < 0.95;
      blur.visible = fold < 0.14;
      fan.rotation.order = 'YXZ';
      fan.rotation.y = 0.23 + mix(0.69 * drink + (0.86 - 0.591 * drink) * sin(phase), 1.29, fold);
      fan.rotation.x = (1 - fold) * 0.38 * cos(phase);
      fan.rotation.z = (1 - fold) * (0.34 * cos(2 * phase) - 0.06 * lean);
      fan.scale.x = 1 - 0.38 * fold;
    }
  };
}

function sphinx(fore) {
  return (c, w, h) => {
    const rand = noise(fore ? 483 : 531);
    c.fillStyle = fore
      ? gradient(c, 0, 0, 0, h, '#3a2b21', '#6c5b38', '#63472d', '#443420', '#282027')
      : gradient(c, 0, h * 0.16, w, h * 0.82, '#271d22', '#52272b', '#29202b');
    c.fillRect(0, 0, w, h);
    if (fore) {
      ink(c, '#332022', w * 0.192, [-25, h * 0.69], [w * 0.35, h * 0.64, w * 0.73, h * 0.32, w * 1.08, h * 0.08]);
      ink(c, '#e8ca8c', w * 0.139, [-25, h * 0.67], [w * 0.35, h * 0.63, w * 0.75, h * 0.32, w * 1.08, h * 0.08]);
      ink(c, '#ffeaad', w * 0.022, [-25, h * 0.56], [w * 0.32, h * 0.54, w * 0.74, h * 0.23, w * 1.08, h * 0.013]);
      for (let j = 0; j < 7; j++) {
        const x = ((j + 1) * w) / 8,
          arc = [
            [x * 0.58, -12],
            [x * 0.78, h * 0.38, x + 28, h + 10],
          ];
        ink(c, '#32211e', 7.32, ...arc);
        ink(c, '#fff6c6', 3.92, ...arc);
      }
      mark(c, '#251e1b', w * 0.485, h * 0.29, 10, 4, -0.69);
      mark(c, '#eee3b7', w * 0.48, h * 0.29, 4.4, 2.5, -0.69);
      ink(c, '#e9e1bf', 8, [0, 6], [w, 5]);
    } else {
      ink(c, '#cb4269', h * 0.51, [0, h * 0.3], [w * 0.53, h * 0.74, w * 1.03, h * 0.38]);
      ink(c, '#f5929e', h * 0.266, [0, h * 0.32], [w * 0.53, h * 0.68, w * 1.03, h * 0.42]);
      for (let j = 0; j < 9; j++) {
        const x = w * (0.07 + j * 0.115);
        ink(c, '#2d213291', 3, [x * 0.74, 0], [x * 0.74 + 5, h * 0.34, x, h]);
      }
    }
    ink(c, '#e0c79e', h * 0.063, [0, h], [w, h]);
    for (let i = 0; i < 80; i++)
      ink(c, rand() > 0.4 ? '#f6e2bc' : '#34212b', 2, [(i * w) / 79, h], [(i * w) / 79 + 1, h - 5 - rand() * 9]);
    stipple(c, w, h, 10400, 1.68);
  };
}
function eyespot(fore) {
  return (c, w, h) => {
    c.fillStyle = gradient(c, 0, 0, w, h, '#e88032', '#ffe188', '#fff5c6', '#fff6d0', '#ffce61');
    c.fillRect(0, 0, w, h);
    const x = w * (fore ? 0.568 : 0.381),
      y = h * (fore ? 0.461 : 0.56);
    for (let i = 0; i < 9; i++) {
      const u = (w * (i + 0.5)) / 9;
      ink(c, '#b6692a8f', 2.5, [0, h * 0.28], [u * 0.72, h * 0.39, u, h]);
    }
    ink(c, '#a64a28', 15, [0, h * 0.928], [w * 0.52, h * 0.88, w, h * 0.94]);
    ink(c, '#ee7540', 10, [0, h * 0.972], [w, h * 0.98]);
    ink(c, '#94442f', 8, [0, h * 0.03], [w, h * 0.03]);
    ink(c, '#ba6135', 4, [0, h * 0.108], [w * 0.51, h * 0.37, w, h * 0.087]);
    for (let j = 0; j < 6; j++)
      mark(c, '#a55333', w * (0.22 + 0.13 * j), h * (j % 2 ? 0.801 : 0.765), 6, 10, -0.66);
    for (const [r, col] of [
      [1.16, '#ffd058'],
      [1, '#713926'],
      [0.79, '#ffefbc'],
      [0.648, '#178993'],
      [0.43, '#0e404a'],
      [0.31, '#1a2424'],
    ])
      mark(c, col, x, y, r * w * 0.124, r * h * 0.214, 0.23);
    mark(c, '#fff9db', x - w * 0.018, y - h * 0.046, w * 0.019, h * 0.03);
    stipple(c, w, h, 8800, 1.37);
  };
}
function mothWing(a, parent, material, points, hind) {
  const wing = a.mesh(
    parent,
    skin(24, 9, (u, v) => {
      const [x, front, back] = sample(points, u);
      return [
        x,
        0.009 * sin(u * PI) + 0.0045 * sin(v * PI) - 0.004 * u * v - (hind ? 0.006 : 0),
        mix(front, back, v) - 0.002 * v * v * sin(u * 27),
      ];
    }),
    material,
  );
  return wing;
}
function straw(a, head) {
  // Unroll a tube along an arc of constant length. Its leading end stays
  // attached to the head through the whole drink.
  const n = 27,
    rings = 5;
  const tube = skin(n, rings, () => [0, 0, 0]);
  const obj = a.mesh(head, tube, 0x56352a, 0, -0.004, 0.009);
  obj.frustumCulled = false;
  const p = tube.attributes.position;
  let prior = -1;
  return (v) => {
    if (abs(prior - v) < 0.002) return;
    prior = v;
    const bend = 8.11 * (1 - v) + 0.008,
      r = 0.084 / bend;
    for (let i = 0; i <= n; i++) {
      const angle = (i / n) * bend,
        S = sin(angle),
        C = cos(angle);
      const radius = mix(0.00146, 0.00059, i / n);
      for (let j = 0; j <= rings; j++) {
        const k = i + j * (n + 1),
          z = sin((j / rings) * tau) * radius;
        p.setXYZ(k, cos((j / rings) * tau) * radius, -r * (1 - C) + C * z, S * r + S * z);
      }
    }
    p.needsUpdate = true;
    tube.computeVertexNormals();
  };
}
export function moth(a, g, pearl = false) {
  const chest = group(g),
    fur = group(chest);
  const color = pearl ? 0xa35223 : 0x594035,
    cream = pearl ? 0xffecb4 : 0xffe7b3;
  const jacket = a.paint(pearl ? 'sun fur' : 'hawk fur', (c, w, h) => {
    c.fillStyle = pearl ? '#a3511d' : '#47352d';
    c.fillRect(0, 0, w, h);
    for (const u of [0.12, 0.27, 0.41, 0.59, 0.73, 0.88]) {
      ink(c, pearl ? '#ffc551' : '#c0ac73', 18, [u * w, -1], [u * w, h]);
      ink(c, '#fff3b8', 9, [u * w, -1], [u * w, h]);
    }
    for (let j = 0; j < 6; j++) {
      const v = h * (0.11 + j * 0.076);
      ink(c, '#1a1724ae', 6, [0, v], [w * 0.5, v - 2, w, v]);
      for (const side of [-1, 1]) {
        mark(c, pearl ? '#f6ad56' : '#eb7896', (0.5 + side * 0.311) * w, v - 6, 25, 9);
        mark(c, '#251b21', (0.5 + side * 0.197) * w, v - 6, 16, 7);
        mark(c, '#f7ecbd', (0.5 + side * 0.169) * w, v - 4, 9, 5);
      }
    }
    stipple(c, w, h, 7200, 2.28);
  });
  a.body(
    fur,
    jacket,
    [
      [-0.061, 0, 0.0004, 0.0005],
      [-0.051, 0, 0.008, 0.0077],
      [-0.024, 0, 0.012, 0.011],
      [-0.011, 0.001, 0.014, 0.0125],
      [0.006, 0.002, 0.018, 0.016],
      [0.019, 0.002, 0.015, 0.014],
      [0.029, 0, 0.009, 0.008],
      [0.033, 0.001, 0.003, 0.003],
    ],
    20,
    20,
  );
  const tuft = noise(209);
  for (let j = 0; j < 52; j++) {
    const q = tuft() * tau,
      x = 0.016 * cos(q),
      y = 0.014 * sin(q),
      z = tuft() * 0.015 + 0.002;
    a.taper(
      fur,
      j % 7 === 0 ? cream : color,
      [x * 0.88, y * 0.89 + 0.001, z + 0.006],
      [x * 1.07, y * 1.13 + 0.001, z - 0.007],
      0.0027,
      0.0002,
      4,
    );
  }
  a.batch(fur);
  const head = group(chest, 0, 0.001, 0.029);
  a.ell(head, color, 0, 0.002, 0, 0.012, 0.011, 0.013);
  a.ell(head, cream, 0, -0.003, 0.006, 0.009, 0.006, 0.004);
  const limbs = group(chest);
  const wings = [];
  const fore = a.paint((pearl ? 'honey' : 'hawk') + ' row', pearl ? eyespot(true) : sphinx(true), 510, 328);
  const notch = pearl
    ? null
    : a.paint(
        'frayed edge',
        (c, w, h) => {
          sphinx(true)(c, w, h);
          c.globalCompositeOperation = 'destination-out';
          c.fillStyle = '#fff';
          c.beginPath();
          c.moveTo(w * 0.611, h + 2);
          c.lineTo(w * 0.701, h * 0.58);
          c.lineTo(w * 0.731, h * 0.801);
          c.lineTo(w * 0.756, h * 0.73);
          c.lineTo(w * 0.814, h + 2);
          c.closePath();
          c.fill();
          c.globalCompositeOperation = 'source-over';
        },
        510,
        328,
        { alphaTest: 0.441 },
      );
  const hind = a.paint((pearl ? 'honey' : 'hawk') + ' band', pearl ? eyespot(false) : sphinx(false), 410, 272);
  for (const s of [-1, 1]) {
    a.eye(head, s * 0.009, 0.002, 0.006, 0.0056, s, 0.84);
    a.pipe(
      head,
      color,
      0.00097,
      [
        [s * 0.004, 0.009, 0.009],
        [s * 0.011, 0.022, 0.025],
        [s * 0.024, 0.025, 0.044],
        [s * 0.027, 0.024, 0.046],
      ],
      10,
    );
    if (pearl) {
      for (let j = 0; j < 9; j++) {
        const u = j / 9;
        a.taper(
          head,
          cream,
          [s * (0.01 + 0.014 * u), 0.021 + 0.004 * u, 0.023 + 0.021 * u],
          [s * (0.018 + 0.014 * u), 0.015 + 0.009 * u, 0.024 + 0.021 * u],
          0.00097,
          0.00014,
          4,
        );
      }
    } else {
      a.taper(head, cream, [s * 0.019, 0.025, 0.037], [s * 0.027, 0.024, 0.046], 0.00118, 0.0004, 5);
    }
    for (let i = 0; i < 3; i++) {
      const z = 0.018 - 0.011 * i;
      a.pipe(
        limbs,
        color,
        0.001,
        [
          [s * 0.008, -0.008, z],
          [s * 0.016, -0.015, z + 0.006],
          [s * (0.021 + 0.003 * i), -0.023, z - 0.003],
          [s * 0.03, -0.025, z - 0.009],
        ],
        7,
      );
    }
    const side = group(chest, s * 0.007, 0.008, 0.004);
    side.scale.x = s;
    const hinge = group(side);
    const top = mothWing(
      a,
      hinge,
      fore,
      pearl
        ? [
            [0.001, 0.018, -0.009],
            [0.026, 0.041, -0.017],
            [0.051, 0.053, -0.018],
            [0.082, 0.062, -0.014],
            [0.107, 0.066, -0.003],
            [0.127, 0.071, 0.015],
            [0.134, 0.069, 0.041],
            [0.134, 0.066, 0.065],
          ]
        : [
            [0.001, 0.018, -0.012],
            [0.025, 0.028, -0.018],
            [0.058, 0.041, -0.022],
            [0.105, 0.057, -0.008],
            [0.125, 0.066, 0.027],
            [0.138, 0.071, 0.069],
          ],
      false,
    );
    const base = mothWing(
      a,
      hinge,
      hind,
      pearl
        ? [
            [0.001, 0.004, -0.017],
            [0.022, 0.008, -0.052],
            [0.043, 0.012, -0.065],
            [0.064, 0.013, -0.067],
            [0.083, 0.013, -0.074],
            [0.095, 0.009, -0.054],
            [0.104, 0.004, -0.033],
            [0.107, -0.002, -0.012],
          ]
        : [
            [0.001, 0.004, -0.009],
            [0.029, 0.009, -0.042],
            [0.049, 0.008, -0.055],
            [0.075, 0.002, -0.049],
            [0.087, -0.006, -0.019],
            [0.086, -0.007, -0.011],
          ],
      true,
    );
    wings.push({ hinge, base, top, s });
  }
  a.batch(limbs);
  a.batch(head);
  const sip = pearl ? null : straw(a, head);
  return (
    t,
    {
      land = 0,
      drink = 0,
      lean = 0,
      turn = 0,
      cry = 0,
      speed = 0,
      level = 0,
      nick = false,
      spread = 1,
      rest = 0,
      grip = 0,
    } = {},
  ) => {
    const beat = t * (pearl ? 16.32 : 43.2),
      wave = sin(beat);
    chest.rotation.x = pearl
      ? -0.68 - 0.49 * land + 0.085 * cos(2.7 * t)
      : -0.164 - 0.06 * sin(3 * t) + 0.13 * unit(speed);
    chest.rotation.z = 0.041 * sin(2.3 * t) + lean * 0.15;
    head.rotation.x = -chest.rotation.x + 0.074 * drink;
    head.rotation.y = turn + 0.11 * sin(3 * t);
    head.position.y = 0.001 + cry * 0.005;
    limbs.scale.y = 0.47 + 0.53 * max(land, grip);
    sip?.(drink);
    for (const { hinge, base, top, s } of wings) {
      if (!pearl) top.material = nick && s === 1 ? notch : fore;
      hinge.scale.set(0.117 + 0.883 * spread, 1, 0.28 + 0.72 * spread);
      const flex = pearl ? 0.43 + 0.51 * wave : 0.039 + 0.519 * level + (0.81 - 0.59 * level) * wave;
      hinge.rotation.z = mix(mix(flex, pearl ? 0.21 : 0.047, land), 0.164, rest) + 0.043 * sin(t * 2.4);
      hinge.rotation.x = -(1 - spread) * 0.831;
      hinge.rotation.y = (1 - spread) * 0.611;
      top.rotation.y = land * (pearl ? 0.116 : 1.32) + 0.084 * cos(beat) * (1 - land) * (1 - rest);
      top.rotation.x = -0.16 * cos(beat) * (1 - land) * (1 - rest);
      base.rotation.y = land * (pearl ? 0.11 : 0.84) - 0.052 * wave * (1 - land) * (1 - rest);
      base.rotation.z = -0.055 * (1 - land);
    }
  };
}

// A leafcutter carries a piece beneath her body. Her pollen brush is
// amber, under the abdomen, separate from the pale stripes on her back.
// https://ipm.ucanr.edu/home-and-landscape/leafcutting-bees/
export function bee(a, g) {
  const chest = group(g),
    fur = group(chest),
    head = group(chest, 0, 0, 0.022),
    wings = [];
  const down = a.paint(
    'felt',
    (c, w, h) => {
      const k = noise(100);
      c.fillStyle = gradient(c, 0, 0, 0, h, '#24232b', '#331d20', '#493638', '#15192a');
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const y = h * (0.12 + i * 0.112);
        ink(c, '#0b091a', 21, [0, y], [w * 0.5, y + 8, w, y]);
        ink(c, '#eed2aa', 11, [0, y + 3], [w * 0.5, y + 11, w, y + 3]);
      }
      for (let j = 0; j < 4600; j++) {
        const x = w * k(),
          y = h * k(),
          t = x / w;
        const color =
          (t < 0.195 || t > 0.805) && y < h * 0.56 ? '#eb7e1ed2' : y < h * 0.56 ? '#e6d7b74a' : '#efc1847a';
        ink(c, color, 1.34, [x, y], [x + (t > 0.5 ? -3 : 3), y + 5 + k() * 6]);
      }
    },
    256,
    294,
  );
  a.body(
    fur,
    down,
    [
      [-0.034, 0, 0.001, 0.001],
      [-0.026, -0.001, 0.009, 0.008],
      [-0.017, 0.0004, 0.011, 0.009],
      [-0.009, 0, 0.008, 0.0075],
      [-0.005, 0.002, 0.006, 0.006],
      [0.002, 0.002, 0.011, 0.011],
      [0.009, 0.003, 0.011, 0.011],
      [0.013, 0.001, 0.007, 0.008],
      [0.016, 0, 0.004, 0.003],
    ],
    16,
    20,
  );
  const fuzz = noise(925),
    dark = 0x251829;
  for (let i = 0; i < 100; i++) {
    const u = tau * fuzz(),
      x = 0.009 * cos(u),
      y = 0.009 * sin(u);
    const belly = i < 46,
      z = belly ? -0.023 + 0.012 * fuzz() : 0.002 + fuzz() * 0.01;
    if (!belly || y < -0.002) {
      a.taper(
        fur,
        belly ? 0xe58024 : fuzz() > 0.44 ? 0xbb8d5d : 0x935932,
        [x, y + 0.001, z],
        [x * 1.34, y * 1.31 + 0.001, z - 0.005],
        0.00113,
        0.00009,
        4,
      );
    }
  }
  a.ell(head, dark, 0, 0, 0, 0.011, 0.009, 0.008, 16);
  const mandibles = group(chest);
  const legs = group(chest);
  const glass = a.paint(
    'gauze',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, w, h, '#ad7744c0', '#fff2c273', '#cebbf3a2', '#70accd4b');
      c.fillRect(0, 0, w, h);
      for (const p of [
        [
          [0, 6],
          [w, 6],
        ],
        [
          [0, 0],
          [w * 0.52, h * 0.22, w, h * 0.53],
        ],
        [
          [0, 0],
          [w * 0.31, h * 0.55, w * 0.76, h],
        ],
        [
          [w * 0.24, 0],
          [w * 0.34, h * 0.5],
          [w * 0.25, h * 0.75],
          [w * 0.3, h],
        ],
        [
          [w * 0.6, 0],
          [w * 0.65, h * 0.26],
          [w * 0.52, h * 0.5],
          [w * 0.63, h],
        ],
        [
          [w * 0.65, h * 0.26],
          [w * 0.86, h * 0.4],
          [w * 0.79, h * 0.67],
          [w, h * 0.8],
        ],
        [
          [w * 0.52, h * 0.5],
          [w * 0.34, h * 0.5],
        ],
      ])
        ink(c, '#573524dc', 3, ...p);
    },
    278,
    123,
    { transparent: true, depthWrite: false, roughness: 0.42 },
  );
  for (const s of [-1, 1]) {
    a.eye(head, 0.0081 * s, 0.001, 0.0032, 0.0049, s, 0.88);
    a.pipe(
      head,
      dark,
      0.0007,
      [
        [0.003 * s, 0.005, 0.006],
        [0.005 * s, 0.011, 0.011],
        [0.012 * s, 0.016, 0.015],
        [0.013 * s, 0.016, 0.018],
      ],
      6,
    );
    a.taper(mandibles, dark, [s * 0.005, -0.003, 0.025], [s * 0.004, -0.011, 0.031], 0.0022, 0.0017);
    a.taper(mandibles, dark, [s * 0.004, -0.011, 0.031], [0, -0.013, 0.029], 0.0017, 0.00019);
    for (let j = 0; j < 3; j++) {
      const z = 0.011 - j * 0.012;
      a.pipe(
        legs,
        dark,
        0.00128,
        [
          [s * 0.004, -0.004, z],
          [s * 0.015, -0.006, z - 0.006],
          [s * 0.014, -0.012, z + 0.001],
          [s * 0.011, -0.016, z + 0.005],
          [s * 0.006, -0.017, z + 0.01],
        ],
        9,
      );
      a.taper(legs, 0x382734, [s * 0.011, -0.005, z], [s * 0.015, -0.009, z - 0.004], 0.0023, 0.002);
    }
    const hinge = group(chest, 0.008 * s, 0.007, 0.007);
    hinge.scale.x = s;
    const wing = group(hinge);
    for (let j = 0; j < 2; j++) {
      a.mesh(
        wing,
        skin(15, 4, (u, v) => {
          const r = 0.014 * (v - 0.5) * sqrt(sin(u * PI)) * (1 + u);
          return [
            u * (0.044 - 0.013 * j) + r * (0.2 + 0.51 * j),
            0.004 * sin(u * PI) - j * 0.003 - u * v * 0.003,
            -u * (0.006 + 0.023 * j) + r - 0.004 * j,
          ];
        }),
        glass,
      );
    }
    wings.push(wing);
  }
  for (const part of [legs, mandibles, fur, head]) a.batch(part);
  const leaf = a.paint(
    'leaf scrap',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, w, h, '#bcc847', '#7ea832', '#4f8f42', '#acd566');
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 6; k++) {
        const v = (k * h) / 6;
        ink(c, '#e7ee8a8e', 2, [0, v + 43], [w * 0.23, v + 3, w, v - 31]);
      }
      ink(c, '#eadd9d', 4, [w * 0.05, 0], [w * 0.78, h]);
      stipple(c, w, h, 1382, 1.29, 831);
    },
    124,
    178,
  );
  const disc = a.mesh(
    chest,
    skin(18, 10, (u, v) => {
      const x = 0.023 * (2 * v - 1) * pow(sin(u * PI), 0.47);
      return [x, 0.004 * cos(x * 85) - 0.017 + 0.001 * cos(u * 5 + x * 117), 0.03 - 0.065 * u];
    }),
    leaf,
  );
  return (t, { cargo = false, land = 0, turn = 0, speed = 0, drink = 0 } = {}) => {
    chest.rotation.x = -0.28 * (1 - speed) * (1 - land) + land * 0.07;
    disc.visible = !!cargo;
    head.rotation.y = 0.09 * cos(t * 15) + turn;
    head.rotation.x = drink * 0.4;
    mandibles.scale.x = 0.84 + drink * 0.28 * sin(42 * t);
    legs.rotation.z = cargo ? 0 : 0.05 * sin(11 * t);
    for (const wing of wings) {
      wing.rotation.y = mix(0.28 + 0.39 * cos(t * 62.3), 1.3, land);
      wing.rotation.z = 0.14 + (1 - land) * 0.61 * sin(t * 62.3);
      wing.rotation.x = 0.16 * cos(24 * t) * (1 - land);
    }
  };
}
