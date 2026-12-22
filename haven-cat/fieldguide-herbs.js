// Habitat models. A flower has a real opening the visitors can approach,
// leaves retain the negative space taken out of them, and the thin paper
// of a shed pupa or seed husk can be studied from either side.
import { THREE as T } from './engine.js';
import { group, skin, noise, unit, tau, mix, ink, mark, gradient, stipple } from './fieldguide-studio.js';
const { sin, cos, PI, pow, abs, max, round } = Math;
function paintLeaf(kind) {
  return (c, w, h) => {
    const dry = kind === 'old',
      cut = kind === 'disc' || kind === 'first' || kind === 'chewed';
    const sage = kind === 'sage',
      bud = kind === 'primrose';
    const tone = dry
      ? ['#784126', '#d28b35', '#ad5021', '#603518']
      : sage
        ? ['#346235', '#4a854b', '#5d9841', '#2e633a']
        : bud
          ? ['#567e2e', '#88a34a', '#506e2e', '#466431']
          : ['#1b492b', '#527c22', '#428838', '#1b4a20'];
    c.fillStyle = gradient(c, 0, h * 0.35, w, h * 0.69, ...tone);
    c.fillRect(0, 0, w, h);
    for (let s of [-1, 1]) {
      c.save();
      c.translate(w * 0.5, 0);
      c.scale(s, 1);
      for (let j = 0; j < 8; j++) {
        const t = (j * h) / 8;
        const line = [
          [0, t],
          [w * 0.15, t + 6, w * 0.28, t + 46, w * 0.52, t + 61],
        ];
        ink(c, '#2118125c', 6, ...line);
        ink(c, '#fee89d70', 3.1, ...line);
        for (let k = 0; k < 4; k++) {
          const a = w * (0.11 + 0.093 * k),
            b = t + 64 * ((a / w) * 2);
          ink(c, '#eeeeba52', 1.5, [a, b], [a + 18, b + 2, a + 44, b + 3]);
        }
      }
      c.restore();
    }
    ink(c, '#0b110e6b', 12, [w * 0.5 - 3, 0], [w * 0.5 - 3, h]);
    ink(c, dry ? '#ffe383' : '#d0d879', 5, [w * 0.5, 0], [w * 0.5, h]);
    stipple(c, w, h, 6802, 1.5, 951);
    if (cut) {
      c.globalCompositeOperation = 'destination-out';
      const random = noise(941);
      if (kind === 'disc' || kind === 'first') {
        if (kind === 'disc') mark(c, 'black', w * 0.047, h * 0.552, w * 0.266, h * 0.155, 0.044);
        mark(c, 'black', w * 0.947, h * 0.303, w * 0.219, h * 0.137, -0.083);
        mark(c, 'black', w * 0.968, h * 0.77, w * 0.203, h * 0.123, 0.063);
      } else {
        for (let j = 0; j < 3; j++) {
          const sign = j === 1 ? 1 : 0,
            side = sign ? 1 : -1;
          const x = sign * w - side * (j === 2 ? 0.176 : 0.23) * w,
            y = h * (0.134 + 0.267 * j);
          c.beginPath();
          c.moveTo(x + side * w, y);
          for (let i = 0; i < 82; i++) {
            const t = (0.26 * i) / 82;
            c.lineTo(x + side * (-w * 0.16 * pow(sin(t * 12.2), 0.5) + w * 0.12 * random()), y + h * t);
          }
          c.lineTo(x + side * w, y + h * 0.258);
          c.closePath();
          c.fill();
        }
      }
      c.globalCompositeOperation = 'source-over';
    }
  };
}
function leaf(a, g, kind, x, y, z, bearing, pitch, w, len, detail = false) {
  const m = a.paint(kind + ' vein', paintLeaf(kind), 248, 372, { alphaTest: 0.4 });
  const holder = group(g, x, y, z);
  holder.rotation.set(pitch, bearing, 0, 'YXZ');
  const obj = a.mesh(
    holder,
    skin(detail ? 10 : 4, detail ? 24 : 9, (u, v) => {
      const s = 2 * u - 1;
      const width = w * pow(max(0, sin(PI * pow(v, 0.92))), 0.726) * (1.15 - 0.29 * v);
      const bevel =
        (kind === 'sage' || kind === 'disc' || kind === 'first' || kind === 'rose' || kind === 'chewed') &&
        abs(s) > 0.91
          ? 0.972 + 0.049 * cos(PI * v * (detail ? 24 : 9))
          : 1;
      return [
        s * width * bevel + 0.03 * w * sin(v * 6),
        0.17 * width +
          0.097 * len * sin(PI * v) +
          0.32 * width * s * s +
          0.036 * s * len * sin(6.2 * v) -
          0.108 * len * v * v,
        len * v + 0.037 * width * sin(2 * PI * u),
      ];
    }),
    m,
  );
  return obj;
}
function sepal(a, g, ink, x, y, z, dy, dz, len) {
  const b = [x, y, z],
    d = [x, y + dy, z + dz];
  a.taper(g, ink, b, d, len, len * 0.41, 6);
}
function salvia(a, g) {
  const flower = a.paint(
    'fire',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, 0, h, '#7b1b36', '#c6153e', '#f82831', '#ff5340', '#ef082c');
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 11; j++) {
        const t = (w * j) / 10;
        ink(c, '#7000316b', 2.3, [t, 0], [t, h * 0.75, t + 2, h]);
      }
      ink(c, '#ff9b70', 8, [0, h], [w, h]);
      stipple(c, w, h, 2100, 1.54);
    },
    174,
    178,
  );
  function spike(root, n, ring) {
    a.pipe(
      root,
      0x77802e,
      0.0052,
      [
        [0, 0, 0],
        [0, 0.188, -0.017],
        [0.006, 0.45, 0.003],
        [0.003, 0.588, 0],
        [0, 0.671, -0.018],
      ],
      13,
    );
    for (let i = 0; i < 6; i++) {
      for (const s of [-1, 1]) {
        leaf(
          a,
          root,
          'sage',
          0.001,
          0.037 + 0.057 * i,
          -0.012 + 0.0016 * i,
          s * PI * 0.5 + i * 1.43,
          -0.24 - 0.17 * cos(i * 3.4 + s * 0.65),
          0.048 - 0.004 * i,
          0.163 - 0.011 * i,
        );
      }
    }
    for (let j = 0; j < n; j++) {
      const u = j / n;
      const floret = group(root, 0.003, 0.368 + u * 0.26, 0.009 - 0.024 * u * u);
      const lead = j === ring;
      floret.rotation.y = lead ? 0 : (j - ring) * 2.4 + 0.15 * sin(j);
      floret.rotation.x = lead ? -0.22 : -0.29 - u * 0.55;
      floret.scale.setScalar(lead ? 1.22 : 0.964 - 0.43 * u);
      sepal(a, floret, 0x8d1c2d, 0, 0, 0, 0, 0.034, 0.011);
      // Tubular corolla opens into an overhanging hood and a lip.
      a.body(
        floret,
        flower,
        [
          [0.016, 0, 0.006, 0.005],
          [0.032, 0, 0.009, 0.007],
          [0.059, 0.002, 0.009, 0.008],
          [0.071, 0, 0.011, 0.01],
          [0.082, 0.003, 0.012, 0.011],
        ],
        9,
        6,
      );
      a.ell(floret, 0x751624, 0, 0, 0.082, 0.0093, 0.007, 0.002, 7);
      for (const s of [-1, 1]) {
        a.mesh(
          floret,
          skin(6, 5, (u, v) => {
            const spread = 0.0114 * (s < 0 ? 1 + 0.86 * v : 1);
            const b = (2 * u - 1) * spread;
            return [
              b,
              0.002 + s * (0.009 - 0.0048 * pow(abs(b / spread), 2) + 0.006 * sin(3 * v)) - 0.015 * v * v,
              0.075 + 0.029 * v - 0.56 * abs(b) + 0.0018 * sin(u * 12),
            ];
          }),
          flower,
        );
      }
      if (j % 2 === 1 || lead) {
        a.taper(floret, 0xffed99, [0, 0.009, 0.081], [0, 0.008, 0.112], 0.0011, 0.00072, 4);
        a.ell(floret, 0xf3cc58, 0, 0.008, 0.112, 0.00197, 0.0015, 0.0029, 6);
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = sin(i * 4.703) * 0.007;
      a.ell(
        root,
        i < 4 ? 0xa11739 : 0xc52535,
        x,
        0.626 + 0.009 * i,
        -0.012 + cos(i) * 0.005,
        0.006,
        0.017,
        0.006,
        7,
      );
    }
  }
  const stems = group(g);
  stems.name = 'spikes';
  spike(stems, 13, 8);
  for (const s of [-1, 1]) {
    const side = group(stems, s * 0.03, 0.001, -0.028);
    side.rotation.z = -s * 0.32;
    side.rotation.y = s * 0.48;
    side.scale.setScalar(s > 0 ? 0.739 : 0.61);
    spike(side, 8, 5);
  }
  a.batch(stems);
  a.shadow(g, 0.55, 0.45);
}
function primrose(a, g) {
  const plant = group(g);
  const tone = a.paint(
    'butter',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, 0, h, '#ed8322', '#ffd452', '#fcf1a1', '#fffee0');
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 16; j++) {
        const x = (j * w) / 15;
        ink(c, j % 3 ? '#d98b2554' : '#fffceca1', 2.19, [w * 0.5, 0], [w * 0.6, h * 0.5, x, h]);
      }
      ink(c, '#ffce6f', 6, [0, h], [w, h]);
      stipple(c, w, h, 2471, 1.24, 825);
    },
    224,
    190,
  );
  function blossom(x, height, z, dx, dz, k) {
    const stem = (u) => [x * (u + 0.076 * sin(u * PI)), height * u, z * u];
    a.pipe(
      plant,
      0x778436,
      0.006,
      Array.from({ length: 6 }, (_, i) => stem(i / 5)),
      10,
    );
    for (let j = 0; j < 8; j++) {
      const h = 0.053 + height * 0.084 * j;
      leaf(
        a,
        plant,
        'primrose',
        ...stem(h / height),
        j * 2.47 + k * 2,
        -0.43 - 0.3 * sin(j),
        0.025 - 0.001 * j,
        0.177 - 0.009 * j,
      );
    }
    for (let j = 0; j < 3; j++) {
      const t = j * 2.5;
      const b = [x + 0.034 * cos(t), height - 0.011 + j * 0.008, z + 0.032 * sin(t)];
      a.taper(plant, 0x738243, stem(1 - 0.074 / height), b, 0.004, 0.002);
      a.ell(plant, j === 2 ? 0xd59e3c : 0x949735, ...b, 0.0076, 0.021, 0.009, 8).rotation.z = cos(t) * 0.36;
    }
    const crown = group(g, x, height, z),
      heart = group(crown);
    crown.name = 'crown' + k;
    crown.rotation.x = dx;
    crown.rotation.z = dz;
    crown.scale.setScalar(k === 0 ? 1.21 : 0.84);
    for (let j = 0; j < 4; j++) {
      const hinge = group(crown);
      hinge.rotation.y = j * PI * 0.5;
      const petal = a.mesh(
        hinge,
        skin(12, 10, (u, v) => {
          const x = 2 * u - 1,
            r = 0.048 * pow(1 - (v - 0.7) ** 2 * 2, 0.49) * (0.55 + 0.45 * v);
          return [
            x * r,
            0.024 * (v * v + x * x * 0.61) + 0.0024 * sin(u * 19) + 0.006 * sin(v * 3.73),
            0.063 * v - 0.021 * x * x * v + 0.01 * sin(abs(x) * 3) * v,
          ];
        }),
        tone,
      );
      petal.name = 'petal' + j;
      const bract = group(heart);
      bract.rotation.y = j * PI * 0.5 + 0.46;
      sepal(a, bract, 0x88913f, 0, -0.011, 0, 0.016, 0.041, 0.0061);
    }
    a.ell(heart, 0xffcc3c, 0, 0.009, 0, 0.019, 0.013, 0.019, 12);
    for (let j = 0; j < 8; j++) {
      const x = 0.017 * cos((j * PI) / 4),
        z = 0.017 * sin((j * PI) / 4);
      a.taper(heart, 0xffec8e, [x * 0.74, 0.008, z * 0.74], [x, 0.038, z], 0.0017, 0.0012, 5);
      a.ell(heart, 0xf9aa24, x, 0.039, z, 0.0041, 0.002, 0.002, 6).rotation.y = (j * PI) / 4;
    }
    a.taper(heart, 0xffefb6, [0, 0.009, 0], [0, 0.057, 0], 0.00261, 0.0018);
    for (let j = 0; j < 4; j++)
      a.ell(heart, 0xf9dc71, 0, 0.055, 0, 0.009, 0.003, 0.002, 6).rotation.y = (j * PI) / 2;
    a.batch(heart);
  }
  blossom(0.008, 0.422, 0.009, 0.66, 0, 0);
  blossom(-0.12, 0.319, -0.072, 0.32, 0.69, 1);
  blossom(0.136, 0.264, -0.022, 0.35, -0.84, 2);
  for (let i = 0; i < 13; i++) {
    const t = i * 2.378;
    const start = leaf(
      a,
      plant,
      'primrose',
      0,
      0.028 + 0.002 * i,
      0,
      t,
      -0.022 - 0.27 * cos(i * 0.48),
      0.033,
      0.205,
    );
    if (i % 2) start.parent.rotation.x = -0.36;
  }
  a.batch(plant);
  a.shadow(g, 0.64, 0.47);
}
function rose(a, g) {
  const bush = group(g);
  bush.name = 'branches';
  const scarlet = a.paint(
    'damask',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, w * 0.18, h, '#6c122c', '#a11639', '#d71339', '#fd3f50');
      c.fillRect(0, 0, w, h);
      ink(c, '#ffb1a4', 13, [0, h], [w, h]);
      stipple(c, w, h, 2702, 1.24, 149);
    },
    95,
    116,
  );
  function bloom(x, y, z, r, roll) {
    const stem = group(bush);
    a.pipe(
      stem,
      0x47702a,
      0.0051,
      [
        [0, 0, 0],
        [x * 0.5, y * 0.5, z * 0.5],
        [x, y, z],
      ],
      8,
    );
    const bud = group(stem, x, y, z);
    bud.scale.setScalar(r);
    bud.rotation.z = roll;
    bud.rotation.x = 0.41;
    for (let i = 0; i < 16; i++) {
      const u = i / 16;
      const side = group(bud);
      side.rotation.y = i * 2.43;
      a.mesh(
        side,
        skin(8, 5, (p, q) => {
          const f = 2 * p - 1;
          const width = 0.044 * (1 - u * 0.64) * pow(0.22 + q, 0.64);
          return [
            f * width,
            q * (0.065 + 0.015 * u) - 0.032 - 0.026 * q * f * f - 0.026 * pow(q, 4) * (1 - u),
            0.007 + (0.068 - 0.061 * u) * (0.036 + q * 0.69 + 0.31 * q ** 4) - f * f * 0.024 * (1 - u),
          ];
        }),
        scarlet,
      );
    }
    for (let i = 0; i < 4; i++) {
      const t = i * 1.52;
      a.taper(bud, 0x527332, [0, -0.043, 0], [0.044 * sin(t), -0.019, 0.044 * cos(t)], 0.009, 0.00011);
    }
    for (let j = 0; j < 7; j++) {
      const v = 0.22 + 0.083 * j;
      leaf(a, stem, 'rose', x * v, y * v, z * v, j * 2.41 + x * 31, -0.09 - 0.21 * sin(j * 2.48), 0.036, 0.086);
    }
  }
  bloom(0.118, 0.48, -0.055, 0.88, -0.47);
  bloom(-0.125, 0.31, 0.04, 0.75, 0.92);
  bloom(-0.047, 0.434, -0.077, 0.55, 0.22);
  a.pipe(
    bush,
    0x3d6324,
    0.0051,
    [
      [0, 0.017, 0],
      [0.018, 0.117, 0.043],
      [0.006, 0.175, 0.093],
    ],
    8,
  );
  for (const s of [-1, 1]) leaf(a, bush, 'rose', 0.006, 0.166, 0.088, s * 1.11, -0.22, 0.043, 0.113);
  for (const kind of ['rose', 'disc', 'first', 'chewed']) {
    const holder = group(g, 0.006, 0.175, 0.093);
    leaf(a, holder, kind, 0, 0, 0, 0, -0.08, 0.075, 0.207, true);
    holder.name = 'sample ' + kind;
  }
  a.batch(bush);
  a.shadow(g, 0.61, 0.57);
}
function reeds(a, g) {
  const crop = group(g);
  const random = noise(108);
  for (let i = 0; i < 13; i++) {
    const centre = i === 0;
    const r = centre ? 0.019 : 0.009 + 0.006 * random(),
      h = centre ? 0.19 : 0.158 + 0.22 * random();
    const x = centre ? 0 : 0.18 * (random() - 0.5),
      z = centre ? 0.021 : -0.01 - 0.08 * random();
    const shoot = group(crop, x, 0, z);
    shoot.rotation.z = centre ? 0.038 : random() * 0.64 - 0.32;
    shoot.rotation.x = centre ? 0.431 : random() * 0.39 - 0.29;
    const brown = [0xab783b, 0xd69547, 0xa86b39, 0xc29b62][i % 4];
    a.taper(shoot, brown, [0, 0, 0], [0, h - 0.003, 0], r, r * 1.03, 10);
    a.mesh(shoot, new T.TorusGeometry(r * 0.86, r * 0.185, 5, 12).rotateX(PI / 2), 0xf5d597, 0, h, 0);
    a.ell(shoot, 0x301920, 0, h - 0.002, 0, r * 0.824, 0.0016, r * 0.824, 10);
    a.taper(shoot, 0xce9960, [0, h * 0.47, 0], [0, h * 0.52, 0], r * 1.22, r * 1.21, 9);
    if (i % 2) {
      const blade = leaf(a, shoot, 'old', 0, h * 0.51, 0, i * 2.341, -0.5, 0.014, 0.145);
      blade.rotation.z = 0.27;
    }
  }
  for (let i = 0; i < 9; i++)
    leaf(a, crop, 'primrose', 0, 0.016, 0, i * 2.44, -0.12 - 0.79 * random(), 0.011, 0.238);
  a.batch(crop);
  a.shadow(g, 0.47, 0.42);
  const seal = group(g, -0.008, 0.174, 0.099);
  seal.rotation.x = 0.43;
  for (let i = 0; i < 3; i++) {
    a.ell(seal, i === 1 ? 0x557d27 : 0x8da531, (i - 1) * 0.003, 0.002 * i, 0, 0.016, 0.002, 0.013, 12).rotation.y =
      i * 0.85;
  }
  a.batch(seal);
  const seam = group(g, -0.008, 0.173, 0.1);
  seam.rotation.x = 0.43;
  a.mesh(seam, new T.TorusGeometry(0.0114, 0.00241, 5, 13).rotateX(PI / 2), 0x8faa39, 0, 0.003, 0);
  seal.name = 'seal';
  seam.name = 'seam';
}
// Repeated garden plants use one shared set of buffers, including the
// opening petals and the edges of damaged leaves. Each stem still has
// its own animation state, joints and occupancy.
function animate(g, kind) {
  const limb = (key) => g.getObjectByName(key);
  if (kind === 'salvia') {
    const stems = limb('spikes');
    return (t, { drink = 0 } = {}) => {
      stems.rotation.x = 0.004 * sin(t * 2.1) + 0.009 * drink;
      stems.rotation.z = 0.004 * cos(t * 1.4);
    };
  }
  if (kind === 'primrose') {
    const flowers = [0, 1, 2].map((k) => {
      const crown = limb('crown' + k);
      return { crown, k, petals: [0, 1, 2, 3].map((i) => crown.getObjectByName('petal' + i)) };
    });
    return (t, { open = 1, drink = 0 } = {}) => {
      for (const { crown, petals, k } of flowers) {
        const f = unit(open * 1.17 - k * 0.076);
        crown.rotation.y = 0.079 * cos(t * 2.61 + k) + 0.071 * drink;
        for (let j = 0; j < 4; j++)
          petals[j].rotation.x = mix(-1.19, 0.062, f) + 0.038 * cos(t * 1.72 + j + 2 * k);
      }
    };
  }
  if (kind === 'rose') {
    const bush = limb('branches'),
      samples = {};
    for (const key of ['rose', 'disc', 'first', 'chewed']) samples[key] = limb('sample ' + key);
    return (t, { damage = 'disc' } = {}) => {
      for (const [kind, twig] of Object.entries(samples)) {
        twig.visible = kind === damage;
        twig.rotation.x = 0.026 * sin(3.4 * t);
      }
      bush.rotation.z = 0.013 * cos(1.62 * t);
    };
  }
  if (kind === 'reeds') {
    const seal = limb('seal'),
      seam = limb('seam');
    return (t, { sealed = false, lined = false } = {}) => {
      seal.visible = !!sealed;
      seam.visible = !!lined;
    };
  }
}
export function specimen(a, g, kind, templates) {
  if (!templates || kind === 'case' || kind === 'seed') {
    const motion = build(a, g, kind);
    return motion ?? animate(g, kind);
  }
  let template = templates.get(kind);
  if (!template) {
    template = group();
    build(a, template, kind);
    templates.set(kind, template);
  }
  const plant = template.clone();
  g.add(plant);
  return animate(plant, kind);
}
function build(a, g, kind) {
  switch (kind) {
    case 'salvia':
      return salvia(a, g);
    case 'primrose':
      return primrose(a, g);
    case 'rose':
      return rose(a, g);
    case 'reeds':
      return reeds(a, g);
    default:
      return remains(a, g, kind);
  }
}

function bark(a, g) {
  const rind = a.paint(
    'bark',
    (c, w, h) => {
      const rand = noise(577);
      c.fillStyle = gradient(c, 0, 0, w, h, '#9d663d', '#714627', '#976039', '#58382b');
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 72; i++) {
        const x = rand() * w,
          y = rand() * h,
          r = 1 + rand() * 6;
        const path = [
          [x, y - 122],
          [x + 17, y - 28, x - 8, y + 19, x + 6, y + 122],
        ];
        ink(c, '#4b261e6e', r * 2.73, ...path);
        ink(c, '#e4ad6f54', r, ...path);
        if (i % 4 === 0) mark(c, '#a3b16889', x, y, 7, 12, 0.4);
      }
      stipple(c, w, h, 7112, 1.88, 686);
    },
    274,
    386,
  );
  const chunk = group(g);
  a.mesh(
    chunk,
    skin(16, 19, (u, v) => {
      const t = u * 2.694 - 1.347;
      const z = v * 0.48 + 0.015 * cos(19 * u) + 0.012 * sin(35 * u);
      const r = 0.148 + 0.009 * sin(z * 17) + 0.005 * sin(48 * u + 4 * v);
      return [sin(t) * r, cos(t) * r * 0.61 - 0.015, z - 0.24];
    }),
    rind,
  );
  for (const edge of [0, 1]) {
    a.mesh(
      chunk,
      skin(16, 3, (u, v) => {
        const t = u * 2.694 - 1.347;
        const z = edge * 0.48 + 0.015 * cos(19 * u) + 0.012 * sin(35 * u);
        const r = 0.148 + 0.009 * sin(z * 17) + 0.005 * sin(48 * u + 4 * edge) - 0.018 * v;
        return [sin(t) * r, cos(t) * r * 0.61 - 0.015, z - 0.24];
      }),
      0xcc8950,
    );
  }
  for (let j = 0; j < 7; j++) {
    const f = j / 7;
    a.taper(chunk, 0x7d492d, [0.11, 0.034, 0.02 * f], [0.154, 0.074, -0.087 + 0.073 * f], 0.021, 0.0032);
  }
  a.batch(chunk);
  a.shadow(g, 0.46, 0.724, 0.79);
}
function stone(a, g) {
  const rand = noise(417);
  const stone = a.paint(
    'sandstone',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, w, h, '#7f6148', '#ac855b', '#c19563', '#976b54');
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 310; i++) {
        const x = w * rand(),
          y = h * rand();
        mark(c, i % 2 ? '#fdc98145' : '#35212739', x, y, 1 + rand() * 4, 1 + rand() * 3);
        if (i % 11 === 0) ink(c, '#3822264c', 2, [x, y], [x + 8, y + 11, x + 35, y + 18], [x + 71, y + 24]);
      }
      stipple(c, w, h, 8232, 2.11, 857);
    },
    280,
    263,
  );
  const layers = [
    [-0.006, 0.94],
    [0.017, 1],
    [0.053, 0.94],
    [0.057, 0.74],
    [0.057, 0.004],
  ];
  const geometry = skin(18, 4, (u, v) => {
    const angle = u * tau,
      [h, k] = layers[round(v * 4)];
    const d = k * (1 + 0.13 * cos(angle * 5) + 0.04 * sin(angle * 7));
    return [0.341 * cos(angle) * d, h, 0.271 * sin(angle) * d];
  });
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++)
    geometry.attributes.uv.setXY(i, 0.5 + p.getX(i) * 1.214, 0.5 + p.getZ(i) * 1.34);
  a.mesh(g, geometry, stone);
  a.shadow(g, 1.052, 0.861, 0.84);
}
function shell(a, g, seed) {
  const tone = a.paint(
    'walnut',
    (c, w, h) => {
      c.fillStyle = gradient(c, 0, 0, 0, h, '#70401e', '#b4622d', '#923c1e', '#48261b');
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 7; j++) {
        const y = h * (0.112 + 0.071 * j);
        ink(c, '#54201f', 8, [0, y], [w * 0.5, y + 7, w, y]);
        ink(c, '#e29956', 3, [0, y + 5], [w * 0.5, y + 12, w, y + 5]);
      }
      for (let j = 0; j < 7; j++)
        ink(c, '#3d1f1b9a', 3, [j * w * 0.18, h], [w * 0.4, h * 0.79, w * 0.47, h * 0.51]);
      stipple(c, w, h, 6071, 1.42, 742);
    },
    174,
    308,
    { roughness: 0.51 },
  );
  const rind = group(g, 0, 0.018, 0),
    lower = group(rind),
    valves = [];
  if (seed) {
    for (let j = 0; j < 4; j++) {
      const valve = group(rind);
      const span = 0.011;
      valve.rotation.z = (tau * j) / 4;
      a.mesh(
        valve,
        skin(8, 12, (u, v) => {
          const x = 2 * u - 1;
          return [
            x * span * pow(sin(PI * v), 0.35),
            0.015 - 0.008 * x * x + 0.017 * v * v - 0.008 * pow(1 - v, 3),
            0.148 * v - 0.081,
          ];
        }),
        0x996338,
      );
      a.pipe(
        valve,
        0xe6ab62,
        0.00134,
        [
          [0, 0.012, -0.073],
          [0, 0.014, -0.05],
          [0, 0.021, 0.012],
          [0, 0.031, 0.065],
        ],
        8,
      );
    }
    for (let j = 0; j < 18; j++) {
      const x = 0.052 * sin(8.1 * j),
        z = 0.039 * sin(j * 23.3) + 0.091;
      a.ell(lower, 0x281a14, x, -0.015, z, 0.0039, 0.0023, 0.0029, 6);
    }
    a.batch(rind);
    return;
  }
  a.body(
    lower,
    tone,
    [
      [-0.064, 0.002, 0.001, 0.001],
      [-0.054, 0.001, 0.009, 0.008],
      [-0.035, 0, 0.016, 0.017],
      [-0.026, 0, 0.017, 0.017],
      [-0.011, 0, 0.019, 0.018],
      [-0.005, 0, 0.019, 0.018],
      [0.006, 0, 0.019, 0.018],
      [0.009, 0, 0.019, 0.018],
    ],
    16,
    16,
  );
  a.ell(lower, 0x40231c, 0, 0, 0.008, 0.017, 0.016, 0.002, 12);
  for (const s of [-1, 1]) {
    a.pipe(
      lower,
      0xb37843,
      0.00091,
      [
        [0.002 * s, 0.012, 0.009],
        [0.012 * s, 0.005, 0.01],
        [0.008 * s, -0.011, 0.01],
        [0, -0.013, 0.009],
      ],
      8,
    );
    for (let j = 0; j < 3; j++) {
      const y = 0.007 - j * 0.005;
      a.pipe(
        lower,
        0x925533,
        0.00074,
        [
          [s * 0.001, y, 0.011],
          [s * 0.005, y + 0.002, 0.011],
          [s * 0.009, y - 0.001, 0.011],
        ],
        4,
        4,
      );
    }
  }
  a.batch(lower);
  for (const s of [-1, 1]) {
    const side = group(rind, s * 0.018, 0, 0.008);
    valves.push({ side, s });
    a.mesh(
      side,
      skin(10, 8, (u, v) => {
        const p = (u - 0.5) * PI,
          d = pow(max(0, 1 - v ** 3), 0.572);
        return [s * (cos(p) * 0.019 * d - 0.018), 0.018 * sin(p) * d, 0.046 * v + 0.002 * sin(17 * u)];
      }),
      tone,
    );
    a.pipe(
      side,
      0xd49c62,
      0.00141,
      [
        [-s * 0.017, 0.018, 0],
        [-s * 0.017, 0.016, 0.021],
        [-s * 0.017, 0.009, 0.038],
        [-s * 0.017, 0, 0.045],
        [-s * 0.017, -0.009, 0.038],
        [-s * 0.017, -0.016, 0.021],
        [-s * 0.017, -0.018, 0],
      ],
      10,
    );
  }
  return (t, { open = 1 } = {}) => {
    for (const { side, s } of valves) side.rotation.y = s * 0.75 * open;
    rind.rotation.z = 0.031 * open * (1 - open) * sin(33 * t);
  };
}
function remains(a, g, kind) {
  if (kind === 'bark') return bark(a, g);
  if (kind === 'stone') return stone(a, g);
  if (kind === 'seed' || kind === 'case') return shell(a, g, kind === 'seed');
  const random = noise(kind === 'litter' ? 125 : 654);
  const patch = group(g);
  if (kind === 'prints' || kind === 'forecast') {
    const pad = kind === 'forecast';
    const shade = pad ? 0xe8b869 : 0x57402d;
    for (let i = 0; i < (pad ? 1 : 4); i++) {
      const toe = group(patch, sin(i * 3.74) * 0.131, 0.002, (i - 1.5) * (pad ? 0 : 0.127));
      if (pad) {
        a.ell(toe, shade, 0, 0, 0, 0.041, 0.0014, 0.031, 11);
        for (const s of [-1, 1]) {
          a.ell(toe, shade, s * 0.028, 0, -0.014, 0.022, 0.0016, 0.024, 9);
          for (let k = 0; k < 2; k++)
            a.ell(toe, shade, s * (0.018 + 0.032 * k), 0, 0.064 - 0.022 * k, 0.014, 0.0017, 0.021, 9);
        }
      } else {
        toe.rotation.y = sin(i * 4.12) * 0.72;
        a.ell(toe, shade, 0, 0, 0, 0.017, 0.0012, 0.0098, 9);
        for (let j = 0; j < 5; j++) {
          const dir = (j - 2) / 2.2,
            d = 0.046 - 0.007 * abs(j - 2);
          a.taper(toe, shade, [0, 0, 0], [sin(dir) * d, 0, cos(dir) * d], 0.0047, 0.0011, 5);
        }
      }
    }
    a.batch(patch);
    return;
  }
  if (kind === 'perch') {
    a.pipe(
      patch,
      0x80512d,
      0.0117,
      [
        [0, 0, 0.161],
        [0.003, 0.104, 0.168],
        [0.005, 0.244, 0.17],
        [0, 0.387, 0.169],
        [0.044, 0.474, 0.148],
      ],
      11,
      8,
    );
    a.pipe(
      patch,
      0x8f6039,
      0.0061,
      [
        [0, 0.136, 0.161],
        [-0.063, 0.204, 0.222],
        [-0.117, 0.23, 0.223],
      ],
      7,
    );
    a.pipe(
      patch,
      0x673d27,
      0.0062,
      [
        [0, 0.387, 0.169],
        [-0.01, 0.472, 0.171],
        [-0.033, 0.506, 0.152],
      ],
      7,
    );
    for (let i = 0; i < 17; i++) {
      const y = 0.034 + 0.02 * i;
      a.taper(
        patch,
        i % 2 ? 0x864625 : 0xb4804e,
        [0.003, y, 0.169],
        [0.019 * cos(7 * i), y + 0.005, 0.169 + 0.019 * sin(7 * i)],
        0.0054,
        0.00063,
        5,
      );
    }
    a.batch(patch);
    return;
  }
  if (kind === 'blanket') {
    const m = a.paint('old vein', paintLeaf('old'), 248, 372, { alphaTest: 0.4 });
    a.mesh(
      patch,
      skin(14, 19, (u, v) => {
        const s = 2 * u - 1;
        const r = 0.174 * pow(sin(PI * v), 0.31);
        return [
          r * s,
          0.021 + 0.069 * cos(s * PI * 0.5) * sin(PI * v) + 0.004 * cos(u * 14 + v * 31),
          0.655 * (v - 0.5) + 0.009 * sin(31 * u),
        ];
      }),
      m,
    );
    a.pipe(
      patch,
      0xab633b,
      0.0049,
      [
        [0, 0.011, -0.391],
        [0, 0.027, -0.311],
        [0, 0.092, 0],
        [0, 0.023, 0.325],
      ],
      12,
      5,
    );
    a.batch(patch);
    a.shadow(g, 0.443, 0.722, 0.68);
    return;
  }
  if (kind === 'eggs') {
    for (let i = 0; i < 3; i++) {
      const k = group(patch, 0.014 * i, -0.001 * sin(3 * i), 0.008 * cos(3.54 * i));
      a.ell(k, 0xcedc79, 0, 0, 0, 0.0064, 0.0063, 0.0064, 17);
      a.ell(k, 0xe2f6b1, 0.0017, -0.0031, 0.0046, 0.00139, 0.0016, 0.0011, 8);
      a.ell(k, 0xa49d4e, 0, -0.0057, 0, 0.00194, 0.0012, 0.00194, 6);
    }
    a.batch(patch);
    return;
  }
  if (kind === 'frass') {
    for (let j = 0; j < 10; j++) {
      const shape = a.ell(
        patch,
        j % 2 ? 0x52521e : 0x41321a,
        random() * 0.073 - 0.036,
        0.005,
        (random() - 0.5) * 0.124,
        0.0051,
        0.0048,
        0.0082,
        6,
      );
      shape.rotation.y = 5.12 * random();
    }
    a.batch(patch);
    return;
  }
  if (kind === 'dust') {
    for (let j = 0; j < 61; j++) {
      const u = (random() - 0.5) * 0.148,
        v = (random() - 0.5) * 0.118;
      const color = [0xf5e1a7, 0xd6af6b, 0x93603a, 0xeb7481, 0xd04451][Math.floor(random() * 5)];
      const scale = 0.002 + 0.004 * random();
      a.ell(patch, color, u, 0.0016 + random() * 0.001, v, scale, 0.00178, scale * 0.64, 5).rotation.y =
        random() * 6;
    }
    a.batch(patch);
    return;
  }
  if (kind === 'green') {
    for (let j = 0; j < 4; j++) {
      leaf(
        a,
        patch,
        'primrose',
        0.052 * sin(j * 4),
        0.015,
        -j * 0.039,
        j * 4.18,
        -0.6 - 0.44 * sin(j * 2.41),
        0.041,
        0.29,
      );
    }
  } else {
    const loose = kind === 'loose';
    a.ell(patch, 0x69462b, 0, -0.011, 0, 0.231, 0.028, 0.213, 14);
    for (let j = 0; j < 71; j++) {
      const t = j * 2.73,
        k = pow(j / 71, 0.44);
      const r = 0.007 + 0.022 * random();
      const x = 0.27 * sin(t) * k,
        z = 0.22 * cos(t) * k;
      const rock = a.ell(
        patch,
        [0x553522, 0x845b37, 0x956f48, 0xaa7242, 0x724225][j % 5],
        x,
        0.009 + 0.004 * sin(j * 12),
        z,
        r * 0.87,
        r * 0.45,
        r,
        5,
      );
      rock.rotation.y = t * 1.54;
      rock.rotation.z = 0.46 * cos(j);
    }
    for (let i = 0; i < (loose ? 5 : 15); i++) {
      const t = 2.23 * i,
        r = 0.112 + random() * 0.128;
      leaf(
        a,
        patch,
        'old',
        r * sin(t),
        0.016 + random() * 0.013,
        r * cos(t),
        t - 1.9 + random() * 1.54,
        -0.093 - 0.16 * random(),
        0.036,
        0.108 + 0.086 * random(),
      );
      if (i % 4 === 0)
        a.taper(
          patch,
          0x6e4525,
          [0.237 * sin(t), 0.023, 0.231 * cos(t)],
          [0.267 * sin(t + 1), 0.021, 0.254 * cos(t + 1)],
          0.005,
          0.0026,
        );
    }
    a.shadow(g, 0.76, 0.67, 0.82);
    if (kind === 'hole') a.ell(patch, 0x2d1912, 0, 0.024, 0, 0.046, 0.003, 0.061, 12);
  }
  a.batch(patch);
}
