// The Alder children's old classroom. Every fixture is sized for a sloping
// ceiling, including the strings of paper stars and lamps along the ridge.
import { THREE as T, box, mat, cyl, flat, prop, solid, canvasTex } from './engine.js';
import { at, mesh, rod, arc, turned, cushion } from './details.js';
import { shadow } from './events/stage.js';
import { passage } from './linen.js';
import { atticHeight, atticFloor as floor } from './garret.js';

const { PI, sin, cos } = Math;
function palette() {
  return {
    timber: mat('cedar', 0x845e3b),
    red: mat('wool', 0x9d3142),
    green: mat('wool', 0x44827f),
    blue: mat('siding', 0x79a6a5),
    dark: flat(0x263033, { metalness: 0.36, roughness: 0.56 }),
    gold: flat(0xe5ae66, { metalness: 0.37, roughness: 0.52 }),
    rope: mat('cane', 0xe9d09f),
    paper: mat('linen', 0xffe2ac, { side: T.DoubleSide }),
    linen: mat('linen', 0xe8d297),
    filament: flat(0xffe3b8, { emissive: 0xffcb80, emissiveIntensity: 1.693 }),
  };
}
function mural(c, w, h) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0e2f42');
  sky.addColorStop(0.6, '#2d6673');
  sky.addColorStop(1, '#e79150');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const dot = (x, y, r, color) => {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * PI);
    c.fillStyle = color;
    c.fill();
  };
  for (let i = 0; i < 358; i++) {
    const x = w * ((i * 0.3531751) % 1),
      y = 0.67 * h * (0.5 + 0.492 * sin(35.71 * i + 0.3));
    dot(x, y, (i % 7) * 0.467 + 0.26, '#f3dbab');
    if (i % 11 === 2) {
      c.fillRect(x - 0.44, y - 9, 1, 18);
      c.fillRect(x - 5, y - 0.66, 11, 1.3);
    }
  }
  const peach = '#ffde92';
  for (let i = -3; i <= 3; i++) {
    const x = w * 0.5 + i * 124,
      y = 89 + 7 * i * i;
    dot(x, y, 35.8, peach);
    if (i) dot(x + Math.sign(i) * (68 - 17 * Math.abs(i)), y, 34, '#183b4b');
  }
  for (let k = 0; k < 4; k++) {
    c.fillStyle = ['#697d78', '#395b60', '#19454e', '#122f37'][k];
    c.beginPath();
    c.moveTo(0, h + 1);
    for (let x = 0; x <= w + 8; x += 4)
      c.lineTo(
        x,
        h * 0.71 + k * 37 + 46 * cos(x * 0.013 + k * 1.32) + 17 * cos(0.037 * x + k * 3) + 3 * sin(x * 0.377),
      );
    c.lineTo(w, h + 1);
    c.fill();
  }
  const house = (x, y, w) => {
    c.fillStyle = '#071e28';
    c.fillRect(x - w / 2, y, w, 200);
    c.beginPath();
    c.moveTo(x - 0.6 * w, y + 1);
    c.lineTo(x, y - w * 0.46);
    c.lineTo(x + 0.6 * w, y + 1);
    c.closePath();
    c.fill();
    c.fillStyle = peach;
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) c.fillRect(x + s * w * 0.261 - 4.5, y + 12 + k * 23, 9, 14);
  };
  for (let i = 0; i < 18; i++) house(83 * i, 319 + 26 * sin(i * 32), 101 + 25 * cos(i));
  c.fillStyle = '#091a1f';
  c.fillRect(694, 214, 42, 171);
  c.beginPath();
  c.moveTo(691, 215);
  c.lineTo(715, 144);
  c.lineTo(739, 215);
  c.fill();
  for (let j = 0; j < 3; j++) {
    c.fillStyle = peach;
    c.fillRect(699 + 12 * j, 221, 6, 16);
  }
  dot(715, 259, 14, peach);
  c.strokeStyle = '#e5b568';
  c.lineWidth = 6;
  c.strokeRect(10, 10, w - 20, h - 20);
}
function star(parent, x, y, z, r, m, n = 5) {
  const geo = new T.Shape();
  for (let i = 0; i < n * 2; i++) {
    const dx = sin((i * PI) / n) * r * (i % 2 ? 0.44 : 1),
      dy = cos((i * PI) / n) * r * (i % 2 ? 0.44 : 1);
    if (!i) geo.moveTo(dx, dy);
    else geo.lineTo(dx, dy);
  }
  geo.closePath();
  return mesh(parent, new T.ShapeGeometry(geo), m, x, y, z);
}
function timbering(g) {
  const { timber, gold, rope, blue } = palette();
  const peg = flat(0x684539);
  // Purlins on either side of the dormer. The plaster finishes above
  // the storage dado, leaving the lower roof boards exposed.
  for (const z of [1.178, 12.431]) {
    const inside = z > 6 ? -1 : 1;
    const h = atticHeight(6, z) - floor;
    const { x, r } = passage;
    for (const [a, b] of z < 2
      ? [
          [1.312, x - r],
          [x + r, 10.924],
        ]
      : [[1.312, 10.924]]) {
      box(g, b - a, h - 0.07, 0.016, blue, (a + b) * 0.5, floor + 0.039, z, 1.28);
      for (let u = a + 0.085; u < b; u += 0.45)
        box(g, 0.035, h - 0.065, 0.019, timber, u, floor + 0.038, z + inside * 0.01);
      for (const y of [floor + 0.079, floor + 0.139, floor + h - 0.087])
        box(g, b - a, 0.039, 0.06, timber, (a + b) * 0.5, y, z + inside * 0.027);
    }
  }
  for (const x of [2.998, 4.994, 6.843, 8.419, 10.426]) {
    const y = atticHeight(x, 6.75) - 0.109;
    for (const z of [1.15, 12.462]) {
      const bottom = atticHeight(x, z) - 0.096;
      rod(g, [x, bottom, z], [x, y, 6.75], 0.055, timber, true);
      rod(g, [x, 8.072, (z + 6.75) * 0.5], [x, y - 0.121, 6.75], 0.024, rope, true);
      if (z < 2 || (x !== 8.419 && x !== 10.426)) {
        box(g, 0.119, bottom - floor, 0.125, timber, x, floor, z);
        box(g, 0.135, 0.047, 0.135, gold, x, bottom - 0.179, z);
        rod(g, [x, bottom - 0.36, z], [x, bottom + 0.124, z < 6 ? z + 0.523 : z - 0.523], 0.031, timber, true);
      }
    }
    rod(g, [x, 8.313, 5.5], [x, 8.313, 8.006], 0.058, timber, true);
    cyl(g, 0.097, 0.077, 0.076, peg, x, 8.241, 6.75, 8);
  }
  for (const z of [2.363, 4.726, 6.751, 8.392, 10.421]) {
    const y = atticHeight(6, z) - 0.174;
    rod(g, [2.644, y, z], [z < 8.6 ? 10.967 : 8.452, y, z], 0.043, timber, true);
  }
  const picture = flat(0xffffff, {
    map: canvasTex(1280, 384, mural),
    emissive: 0x19221c,
    emissiveIntensity: 0.331,
  });
  const frame = at(8.625, 6.777, 12.338, PI, g);
  box(frame, 2.249, 0.716, 0.041, timber, 0, -0.358, 0);
  box(frame, 2.203, 0.678, 0.034, gold, 0, -0.339, 0.012);
  mesh(frame, new T.PlaneGeometry(2.164, 0.641), picture, 0, 0, 0.031);
  const blueCard = mat('sail', 0x6687b0, { side: T.DoubleSide }),
    goldCard = mat('sail', 0xfcbd59, { side: T.DoubleSide });
  for (let i = 0; i < 2; i++) {
    const x = 3.433 + i * 4.587,
      z = 5.895 - i * 1.036;
    const a = [x - 0.977, 8.463, z + 0.18],
      mid = [x, 8.114, z - 0.156],
      b = [x + 1.363, 8.47, z - 0.426];
    arc(g, [a, mid, b], 0.006, rope, 16);
    for (let j = 0; j < 7; j++) {
      const t = (j + 0.45) / 7,
        y = 8.426 - 0.344 * sin(t * PI),
        u = a[0] + (b[0] - a[0]) * t,
        v = a[2] + (b[2] - a[2]) * t;
      const length = 0.044 + 0.131 * (0.5 + 0.5 * cos(j * 2.198));
      rod(g, [u, y, v], [u, y - length, v], 0.0038, gold);
      const s = star(
        g,
        u,
        y - length - 0.06,
        v,
        j % 2 ? 0.086 : 0.116,
        j % 3 ? goldCard : blueCard,
        j === 2 ? 8 : 5,
      );
      s.rotation.set(0.014, j * 0.579, j * 0.873);
    }
  }
}
function cot(g, x, z) {
  const { timber, green, red, gold, linen } = palette();
  const b = at(x, floor, z, 0, g);
  const quilt = mat('plaid', 0xc66340);
  box(b, 1.53, 0.094, 2.201, timber, 0, 0.219, 0, 0.77);
  for (let i of [-1, 1]) {
    box(b, 1.548, 0.308, 0.078, timber, 0, 0.085, i * 1.07, 0.68);
    for (let s of [-1, 1]) {
      box(b, 0.085, 0.521, 0.075, timber, 0.733 * s, 0, i * 1.074);
      cyl(b, 0.059, 0.065, 0.057, gold, 0.733 * s, 0.494, i * 1.074);
    }
  }
  cushion(b, 0, 0.362, 0, 1.422, 0.211, 1.998, linen, 0.103);
  cushion(b, 0, 0.473, -0.315, 1.468, 0.161, 1.309, quilt, 0.074);
  cushion(b, 0, 0.52, 0.267, 1.476, 0.067, 0.166, red, 0.021);
  cushion(b, -0.27, 0.523, 0.729, 0.723, 0.202, 0.435, linen, 0.087).rotation.y = -0.173;
  cushion(b, 0.317, 0.531, 0.618, 0.534, 0.183, 0.379, green, 0.08).rotation.y = 0.29;
  solid(x - 0.741, z - 1.096, x + 0.741, z + 1.094, floor + 0.553, floor + 0.217);
  for (let i of [-1, 1])
    solid(x - 0.772, z + 1.07 * i - 0.046, x + 0.772, z + 1.07 * i + 0.046, floor + 0.411, floor);
}
function carpet(g, x, z, r) {
  const cloth = canvasTex(768, 768, (c, w, h) => {
    c.translate(w / 2, h / 2);
    const gold = '#c08b56',
      blue = '#1c373c',
      red = '#913e2c';
    const disk = (x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
    };
    const polygon = (k, r, r1, col) => {
      c.beginPath();
      c.fillStyle = col;
      for (let j = 0; j < 2 * k; j++) {
        const d = j % 2 ? r : r1;
        c.lineTo(d * sin((j * PI) / k), d * cos((j * PI) / k));
      }
      c.closePath();
      c.fill();
    };
    for (const [r, col] of [
      [391, blue],
      [367, gold],
      [361, red],
      [354, gold],
      [350, blue],
      [308, gold],
      [303, red],
      [280, gold],
      [275, blue],
    ])
      disk(0, 0, r, col);
    for (let k = 0; k < 72; k++) {
      c.rotate(PI / 36);
      c.save();
      c.translate(0, 329);
      polygon(4, 8, k % 2 === 0 ? 17 : 11, k % 2 ? gold : '#e1d9b6');
      c.restore();
      disk(0, 291, 4.6, '#efb967');
    }
    for (const [r, col] of [
      [266, gold],
      [253, red],
      [223, gold],
      [212, '#26605e'],
      [187, blue],
    ])
      polygon(12, 0.674 * r, r, col);
    disk(0, 0, 109, red);
    disk(0, 0, 106, gold);
    disk(0, 0, 101, blue);
    polygon(8, 51, 93, gold);
    disk(0, 0, 37, red);
    for (let j = 0; j < 450; j++) {
      const a = 2 * PI * ((j * 0.9349) % 1),
        d = Math.sqrt(0.003 + ((0.2991 * j) % 1)) * 370;
      disk(d * cos(a), d * sin(a), 1.8, '#e3c37b55');
    }
    c.globalAlpha = 0.14;
    c.drawImage(c.canvas, 1, 1);
    for (let j = -384; j < 384; j += 3) {
      c.fillStyle = '#141007';
      c.fillRect(-384, j, 768, 1);
      c.fillRect(j, -384, 1, 768);
    }
  });
  cyl(g, r, r - 0.002, 0.006, flat(0x683b28), x, floor, z, 64);
  const c = solid(x - r, z - r, x + r, z + r, floor + 0.0069, floor);
  c.outer = r;
  c.cx = x;
  c.cz = z;
  const plane = mesh(
    g,
    new T.CircleGeometry(r, 72),
    new T.MeshStandardMaterial({ map: cloth }),
    x,
    floor + 0.0069,
    z,
  );
  plane.rotation.x = -PI / 2;
}
function primer(b) {
  const { red, paper, dark, gold } = palette();
  const book = at(-0.157, 0.298, 0.067, -0.115, b);
  for (const s of [1, -1]) {
    const page = at(s * 0.089, 0, 0, 0, book);
    page.rotation.z = s * 0.098;
    box(page, 0.18, 0.012, 0.235, red, 0, 0, 0);
    box(page, 0.171, 0.026, 0.221, paper, 0, 0.01, 0);
    for (let i = 0; i < 9; i++) {
      if (s > 0 && i > 2 && i < 7) continue;
      box(page, i % 3 ? 0.112 : 0.089, 0.001, 0.0047, dark, 0, 0.036, 0.077 - 0.019 * i);
    }
    if (s > 0)
      for (let i = 0; i < 5; i++) cyl(page, 0.017, 0.017, 0.001, gold, sin(i) * 0.033, 0.036, cos(i) * 0.026, 10);
  }
}
function blankets(g) {
  const { paper, timber, green, red, linen } = palette();
  cot(g, 2.443, 10.695);
  carpet(g, 5.821, 6.309, 1.818);
  for (const [i, x, z] of [
    [0, 4.741, 5.944],
    [1, 6.762, 4.867],
    [2, 6.406, 7.593],
  ]) {
    const b = at(x, floor, z, i * 0.451, g);
    cushion(b, 0, 0.067, 0, 0.663, 0.144, 0.468, i === 0 ? green : i === 1 ? red : linen, 0.069);
    for (const s of [-1, 1]) cyl(b, 0.021, 0.026, 0.017, paper, s * 0.163, 0.125, 0, 10);
    solid(x - 0.324, z - 0.241, x + 0.324, z + 0.243, floor + 0.128, floor);
  }
  const bench = at(2.566, floor, 7.211, PI / 2, g);
  box(bench, 1.53, 0.069, 0.633, timber, 0, 0.223, 0);
  for (const s of [-1, 1]) {
    box(bench, 0.061, 0.233, 0.583, timber, s * 0.694, 0, 0);
    const base = (z) => solid(2.26, 7.211 + z - 0.029, 2.874, 7.211 + z + 0.029, floor + 0.232, floor);
    base(s * 0.694);
  }
  solid(2.258, 6.432, 2.886, 7.987, floor + 0.292, floor + 0.221);
  primer(bench);
  prop(g, 'mug', 2.529, 6.892, { size: 0.116, y: floor + 0.296 });
}
// The glass lantern has an actual slot in the front, a chimney, twin
// plano-convex lenses and a white sheet hung from the eastern wall.
function lantern(g) {
  const { gold, timber, dark, paper, red } = palette();
  const screen = at(10.794, 6.459, 6.523, -PI / 2, g);
  for (const s of [-1, 1]) {
    box(screen, 0.128, 1.815, 0.146, timber, 1.428 * s, -0.219, 0);
    solid(10.699, 6.523 + 1.428 * s - 0.071, 10.893, 6.523 + 1.428 * s + 0.071, 8.125, floor);
  }
  for (let y of [0.014, 1.374]) {
    rod(screen, [-1.566, y, 0], [1.566, y, 0], 0.041, gold);
    box(screen, 2.795, 0.117, 0.062, red, 0, y - 0.058, -0.064);
  }
  for (const x of [-1.348, 1.348]) box(screen, 0.121, 1.429, 0.074, red, x, -0.021, 0);
  box(screen, 2.647, 1.31, 0.064, paper, 0, 0.049, -0.013, 1.72);
  solid(10.752, 5.166, 10.873, 7.877, 7.844, 6.467);
  const p = at(8.279, floor, 6.522, PI / 2, g);
  for (const x of [-0.255, 0.255]) {
    for (const z of [-0.21, 0.21]) box(p, 0.066, 0.481, 0.065, timber, x, 0, z);
  }
  box(p, 0.675, 0.073, 0.565, timber, 0, 0.428, 0, 0.888);
  solid(7.994, 6.176, 8.561, 6.868, floor + 0.501, floor);
  box(p, 0.338, 0.348, 0.448, dark, 0, 0.511, -0.04);
  for (let h of [0.521, 0.819]) box(p, 0.363, 0.042, 0.452, gold, 0, h, -0.04);
  for (const x of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(p, 0.015, 0.169, 0.013, gold, x * 0.169, 0.616, -0.162 + i * 0.043);
    box(p, 0.051, 0.335, 0.022, gold, x * 0.175, 0.479, 0.129);
  }
  box(p, 0.724, 0.243, 0.025, timber, 0, 0.577, 0.217);
  for (const x of [-0.321, 0.32]) box(p, 0.058, 0.214, 0.044, gold, x, 0.59, 0.212);
  for (const [a, z, r, m] of [
    [0.19, 0.33, 0.089, dark],
    [0.24, 0.41, 0.081, gold],
    [0.408, 0.46, 0.091, dark],
    [0.456, 0.473, 0.086, gold],
    [0.474, 0.479, 0.074, flat(0x397d87, { roughness: 0.146, metalness: 0.37 })],
  ]) {
    const m1 = cyl(p, r, r, z - a, m, 0, 0.691 - (z - a) / 2, (a + z) * 0.5, 20);
    m1.rotation.x = PI / 2;
  }
  turned(
    p,
    0,
    0.852,
    -0.109,
    [
      [0.113, 0],
      [0.084, 0.041],
      [0.081, 0.194],
      [0.106, 0.211],
      [0.109, 0.244],
      [0, 0.246],
    ],
    dark,
    14,
  );
  solid(8.007, 6.334, 8.49, 6.696, floor + 0.864, floor + 0.49);
  solid(8.087, 6.426, 8.274, 6.609, floor + 1.113, floor + 0.844);
  solid(8.46, 6.41, 8.769, 6.627, floor + 0.789, floor + 0.593);
}
function records(g) {
  const { red, paper, gold, dark, rope, green, timber } = palette();
  const boxFile = (x, z, h, angle) => {
    const b = at(x, floor, z, angle, g);
    box(b, 0.819, h, 0.579, timber, 0, 0, 0, 1.175);
    for (const y of [h - 0.102, 0.046]) box(b, 0.836, 0.072, 0.591, rope, 0, y, 0);
    for (const i of [1, -1]) {
      box(b, 0.043, h + 0.009, 0.614, dark, i * 0.246, 0, 0);
      box(b, 0.051, 0.048, 0.025, gold, i * 0.245, h - 0.086, 0.312);
    }
    box(b, 0.208, 0.14, 0.029, paper, 0, h * 0.4, 0.301);
    solid(x - 0.421, z - 0.315, x + 0.421, z + 0.315, floor + h + 0.009, floor);
  };
  boxFile(5.765, 1.793, 0.582, 0.056);
  boxFile(6.76, 1.815, 0.371, -0.126);
  boxFile(3.729, 11.921, 0.338, 0.002);
  const stored = prop(g, 'bookcase', 1.689, 5.144, { size: 1.192, rot: 1, y: floor });
  const far = prop(g, 'bookcase', 10.601, 3.468, { size: 1.361, rot: 3, y: floor });
  for (const book of [stored, far])
    book.traverse((o) => {
      if (o.material && o.material.name === 'Wood2') o.receiveShadow = true;
    });
  prop(g, 'chair', 6.011, 2.784, { size: 0.816, rot: 3, y: floor, yaw: -0.167 });
  prop(g, 'desk', 8.624, 1.662, { size: 0.774, y: floor });
  prop(g, 'kettle', 8.951, 1.557, { size: 0.246, y: floor + 0.774 });
  prop(g, 'clock', 8.277, 1.579, { size: 0.225, y: floor + 0.774 });
  prop(g, 'reading', 2.731, 2.301, { size: 0.693, y: floor, rot: 1 });
  prop(g, 'houseplant', 1.832, 8.51, { size: 0.781, y: floor });
  const station = at(4, floor, 4.516, 0, g);
  for (const z of [-0.007, 0.022]) {
    box(station, 0.916, 0.116, 0.084, timber, 0, 0.78, z);
    for (const x of [-0.37, -0.106, 0.271]) rod(station, [x, 0.831, z], [x, 0.849, 0.118], 0.015, gold);
  }
  const strap = at(-0.07, 0.859, 0.078, 0, station);
  strap.rotation.z = 0.141;
  box(strap, 0.197, 0.449, 0.027, red, 0, -0.461, 0.05);
  for (const i of [0, 1, 2]) box(strap, 0.206, 0.015, 0.033, gold, 0, -0.441 + i * 0.028, 0.055);
  const card = box(station, 0.351, 0.28, 0.04, green, 0.21, 1.037, 0.004);
  card.rotation.z = -0.072;
}
export function oldClass(g) {
  const { gold, filament, dark, rope } = palette();
  timbering(g);
  blankets(g);
  lantern(g);
  records(g);
  traces(g);
  notices(g);
  const lamps = [
    [3.735, 7.75, 7.108, 0xffca80, 8.42],
    [6.483, 7.927, 10.275, 0xffbf78, 9.11],
    [8.686, 7.86, 4.516, 0xffc384, 11.43],
    [4.273, 7.132, 2.544, 0xff9b65, 5.64],
  ];
  for (const [x, y, z] of lamps) {
    rod(g, [x, atticHeight(x, z) - 0.019, z], [x, y, z], 0.012, rope);
    cyl(g, 0.089, 0.221, 0.132, dark, x, y + 0.02, z, 16);
    cyl(g, 0.214, 0.224, 0.031, gold, x, y + 0.006, z, 16);
    mesh(g, new T.SphereGeometry(0.117, 12, 8), filament, x, y - 0.024, z);
  }
  return (root, W) => {
    const pool = lamps.map(([x, y, z, c]) => {
      const source = new T.PointLight(c, 0, 6.32, 1.65);
      source.userData.garret = true;
      source.position.set(x, y - 0.134, z);
      W.sources.push(source);
      return source;
    });
    return (dt, t, on) => {
      for (let i = 0; i < pool.length; i++) pool[i].intensity = on ? lamps[i][4] : 0;
    };
  };
}
function traces(g) {
  const group = at(0, 0, 0, 0, g);
  let shared;
  const put = (x, z, w, d) => {
    const mark = shadow(group, w, d);
    shared ??= mark.material;
    mark.material = shared;
    mark.position.set(x, floor + 0.0086, z);
  };
  for (const [x, z, w, d] of [
    [2.39, 10.695, 3.16, 4.5],
    [2.56, 7.242, 1.255, 2.69],
    [1.88, 8.51, 0.859, 0.823],
    [8.26, 6.52, 1.5, 1.73],
    [3.9, 4, 2.723, 2.726],
    [6.044, 2.776, 1.342, 1.727],
    [2.703, 2.183, 2.238, 1.807],
    [8.662, 1.678, 2.678, 1.422],
    [5.861, 1.66, 2.819, 1.22],
    [9.618, 9.9, 3.331, 6.065],
    [10.61, 3.522, 1.723, 2.685],
    [1.662, 5.136, 1.246, 2.552],
    [4.74, 5.948, 1.098, 0.872],
    [6.751, 4.868, 1.2, 0.958],
    [6.391, 7.607, 1.044, 0.899],
    [3.711, 11.897, 1.395, 1.001],
  ])
    put(x, z, w, d);
  for (let i = 0; i < 10; i++) for (const x of [1.373, 10.913]) put(x, 1.724 + i * 1.12, 0.618, 2.105);
  for (let i = 0; i < 9; i++) for (const z of [1.19, 12.432]) put(1.748 + i * 1.113, z, 2.045, 0.603);
}
function notices(g) {
  const { green, rope, timber, gold, paper, linen } = palette();
  const board = canvasTex(896, 416, (c, w, h) => {
    c.fillStyle = '#193b39';
    c.fillRect(0, 0, w, h);
    const ink = '#eeeece';
    for (let j = 0; j < 920; j++) {
      c.fillStyle = j % 3 ? '#dddeb30d' : '#16312d33';
      c.fillRect((j * 56.831) % w, (j * 45.711) % h, 19 + 23 * sin(j * 0.241), 3);
    }
    c.translate(18, 46);
    c.rotate(-0.019);
    c.font = 'italic 46px Georgia';
    c.fillStyle = ink;
    c.fillText('Can a shadow keep a secret?', 22, 39);
    c.fillStyle = '#e5c170';
    c.fillRect(25, 61, 552, 2.5);
    const line = (x, y, u, v, col = ink) => {
      c.strokeStyle = col;
      c.lineWidth = 2.73;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    };
    const fire = '#ffcf77';
    c.beginPath();
    c.arc(143, 214, 44, 0, PI * 2);
    c.fillStyle = fire;
    c.fill();
    for (let j = 0; j < 12; j++) {
      const t = (j * PI) / 6;
      line(143 + 54 * cos(t), 214 + 54 * sin(t), 143 + 76 * cos(t), 214 + 76 * sin(t), fire);
    }
    for (let i = 0; i < 4; i++) {
      line(231, 168 + 31 * i, 652, 301 - i * 58);
    }
    c.fillStyle = '#79c9ba';
    c.fillRect(433, 87, 13, 123);
    c.fillRect(433, 247, 13, 84);
    line(661, 100, 661, 329, fire);
    c.font = 'italic 37px Georgia';
    c.fillStyle = ink;
    c.fillText('?', 684, 221);
    c.fillText('M + K', 731, 354);
  });
  const blackboard = at(1.42, 7.037, 7.186, PI / 2, g);
  box(blackboard, 2.215, 1.088, 0.088, timber, 0, -0.544, 0);
  mesh(
    blackboard,
    new T.PlaneGeometry(2.123, 0.983),
    flat(0xffffff, { map: board, emissiveMap: board, emissive: 0xc6ffe2, emissiveIntensity: 0.164 }),
    0,
    0,
    0.048,
  );
  for (const i of [-1, 1]) cyl(blackboard, 0.034, 0.038, 0.06, gold, i * 0.996, -0.524, 0.063);
  const banner = at(5.834, 6.798, 12.364, PI, g);
  box(banner, 1.372, 0.292, 0.044, green, 0, -0.147, 0);
  for (let i = 0; i < 6; i++) {
    const p = at(i * 0.202 - 0.512, 0.095, 0.047, -0.02, banner);
    p.rotation.z = 0.073 * cos(i * 3.736);
    box(p, 0.159, 0.224, 0.014, i % 2 ? linen : paper, 0, -0.349, 0);
    box(p, 0.032, 0.074, 0.02, timber, 0, -0.172, 0.019);
    star(p, 0, -0.233, 0.01, 0.052, gold, 6 - (i % 2));
  }
  const drape = at(3.184, 7.339, 11.84, -0.315, g);
  arc(
    drape,
    [
      [-0.28, 0.067, 0],
      [-0.15, 0.253, 0.117],
      [0, 0.517, 0.034],
    ],
    0.009,
    rope,
  );
  const blue = flat(0x366b76, { side: T.DoubleSide, metalness: 0.211 });
  star(drape, -0.282, -0.061, 0.004, 0.164, blue, 8);
  star(drape, -0.28, -0.061, 0.027, 0.095, gold, 8);
  box(g, 0.139, 0.374, 0.097, timber, 10.102, 6.244, 8.311);
}
