// Keep some of the stock face out at a height where the rat can read it.
// Each strip of spines also has real depth, with gaps and leaning volumes.
import { T, at, flat, mat, box, cyl, mesh, badge, rod, placard, serif, sans, seed } from './street-craft.js';
import { lettering } from './street-glass.js';
import { bracketLamp } from './street-roofs.js';
const { PI, sin, cos } = Math;
const colours = [
  '#ac4132',
  '#c58433',
  '#3d5c48',
  '#384a5a',
  '#d7bd83',
  '#75352d',
  '#362c27',
  '#40283b',
  '#27635f',
  '#622629',
  '#456272',
  '#9b7955',
];
const y = 0.081;
const gold = '#f8d588';
const books = [
  ['On Small|Errors', 'ruler', 'J.  K E L L Y'],
  ['The Last|Platform', 'train', 'M I R A   S A N D'],
  ['The Cat|Who Waited', 'cat', 'M.  A L D E R'],
  ['Nine|Remedies', 'plant', 'D R   F E N W I C K'],
  ['Rooms by|the Month', 'roof', 'F.  L A N E'],
  ['The Fox &|His Tail', 'sun', 'A N O N.'],
  ['Birds of|the Bay', 'birds', 'T.  Y E A R'],
  ['A Good|Conductor', 'notes', 'F.  B R O O K S'],
];
function makeJacket([name, image, author], n) {
  return placard(244, 325, (g, w, h) => {
    const f = (n * 5) % colours.length,
      c = f === 4 || f === 1 ? '#2f1b16' : gold;
    g.fillStyle = colours[f];
    g.fillRect(0, 0, w, h);
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.strokeRect(19, 11, w - 30, h - 22);
    for (const [i, s] of name.split('|').entries()) serif(g, s, w * 0.525, 49 + i * 47, 46, w - 48, c);
    sans(g, author, w * 0.52, h - 36, 16, w - 52, c);
    g.translate(124, 194);
    g.fillStyle = c;
    if (image === 'cat') {
      g.beginPath();
      g.moveTo(-43, 2);
      g.lineTo(-50, -45);
      g.lineTo(-15, -28);
      g.quadraticCurveTo(0, -33, 15, -28);
      g.lineTo(50, -45);
      g.lineTo(43, 2);
      g.quadraticCurveTo(41, 39, 0, 39);
      g.quadraticCurveTo(-41, 39, -43, 2);
      g.fill();
      g.fillStyle = colours[f];
      for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(s * 18, 3, 9, 4, -s * 0.56, 0, PI * 2);
        g.fill();
      }
      g.beginPath();
      g.moveTo(-5, 13);
      g.lineTo(5, 13);
      g.lineTo(0, 17);
      g.fill();
    } else if (image === 'plant') {
      for (let i = -1; i <= 1; i++) {
        g.save();
        g.translate(0, 56);
        g.rotate(0.59 * i);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -102);
        g.stroke();
        for (let j = 0; j < 6; j++) {
          g.beginPath();
          g.ellipse((j % 2 ? 1 : -1) * 9, -28 - j * 13, 16, 4, j % 2 ? -0.57 : 0.57, 0, 2 * PI);
          g.fill();
        }
        g.restore();
      }
    } else if (image === 'ruler') {
      for (let i = -3; i <= 3; i++)
        for (let j = -2; j <= 2; j++) {
          g.beginPath();
          g.arc(i * 20 + 4 * sin(j), j * 19 + 5 * cos(i * j), 5.64, 0, 2 * PI);
          g.stroke();
        }
    } else if (image === 'birds') {
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.moveTo(cos(i * 2) * 51 - 18, i * 14 - 46);
        g.lineTo(cos(i * 2) * 51, i * 14 - 37);
        g.lineTo(cos(i * 2) * 51 + 18, i * 14 - 49);
        g.stroke();
      }
    } else if (image === 'notes') {
      for (let i = -2; i <= 2; i++) {
        g.fillRect(-71, i * 16, 144, 2);
        g.beginPath();
        g.ellipse(i * 31, i * 14 * (i % 2 ? 1 : -1), 11, 6, -0.54, 0, 2 * PI);
        g.fill();
        g.fillRect(i * 31 + 8, i * 14 * (i % 2 ? 1 : -1) - 39, 3, 41);
      }
    } else if (image === 'roof' || image === 'train') {
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, -14);
        g.lineTo(s * 66, 59);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(-47, -7);
      g.lineTo(0, -44);
      g.lineTo(47, -7);
      g.closePath();
      g.stroke();
      g.fillRect(-26, -6, 52, 26);
      g.fillStyle = colours[f];
      for (let j = -1; j <= 1; j++) g.fillRect(j * 16 - 5, 0, 10, 12);
    } else {
      g.beginPath();
      g.arc(0, 0, 33, 0, 2 * PI);
      g.fill();
      for (let j = 0; j < 14; j++) {
        g.rotate(PI / 7);
        g.fillRect(-3, 41, 6, 17);
      }
    }
  });
}
export function bookBinder(b) {
  const rng = seed(758);
  const stock = books.map(makeJacket);
  const leather = colours.map((c) => flat(parseInt(c.slice(1), 16)));
  const paper = mat('linen', 0xf7e2b3);
  const oak = mat('oak', 0xc48c69),
    charcoal = mat('cedar', 0x69483a);
  const spines = Array.from({ length: 13 }, (_, j) =>
    placard(512, 137, (g, w, h) => {
      const n = 14 + (j % 9);
      g.fillStyle = '#352f25';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const x = (w * i) / n,
          dx = w / n - 1.2;
        const p = Math.floor(rng() * colours.length);
        g.fillStyle = colours[p];
        g.fillRect(x, 0, dx, h);
        g.fillStyle = '#0c171736';
        g.fillRect(x, 0, 4, h);
        g.fillStyle = gold;
        if (i % 2) g.fillRect(x + dx * 0.12, 22, 0.77 * dx, 14);
        for (let k = 0; k < 6; k++) g.fillRect(x + dx * 0.24, 41 + k * 4, dx * 0.508 * rng(), 1.31);
        for (const z of [9, 17, 109, 126]) g.fillRect(x, z, dx, 1.81);
        g.beginPath();
        g.arc(x + dx * 0.5, 91, 2 + 2 * rng(), 0, 2 * PI);
        g.fill();
      }
    }),
  );
  const show = (g, x, y, z, i, scale = 1, phi = 0) => {
    const f = at(x, y, z, phi, g);
    f.scale.setScalar(scale);
    box(f, 0.172, 0.239, 0.041, paper, 0, 0.006, 0, 0.32);
    for (const d of [-1, 1]) box(f, 0.181, 0.25, 0.005, leather[(i * 5) % 12], 0, 0, d * 0.024);
    badge(f, 0, 0.125, 0.027, 0.181, 0.246, stock[i % 8]);
    box(f, 0.009, 0.25, 0.052, leather[(i * 5) % 12], -0.088, 0, 0);
    return f;
  };
  function stack(x, h, z, n, dir = 0) {
    const u = at(x, h, z, dir, b.fixed);
    for (let j = 0; j < n; j++) {
      const a = show(u, 0, 0.026 + 0.056 * j, 0.126, Math.floor(rng() * 8), 1, (rng() - 0.5) * 0.19);
      a.rotation.order = 'YXZ';
      a.rotation.x = -PI / 2;
    }
    b.hit(x - 0.112, z - 0.122, x + 0.112, z + 0.129, h + n * 0.056, h);
    return u;
  }
  function shelf(x, z, n = 5, yaw = 0, height = y, width = 1.449, both = false) {
    const f = at(x, height, z, yaw, b.fixed);
    const thick = both ? 0.561 : 0.38;
    const h = n * 0.398 + 0.207;
    const horizontal = Math.abs(cos(yaw)) > 0.5;
    const w = (horizontal ? width : thick) / 2,
      d = (horizontal ? thick : width) / 2;
    b.hit(x - w, z - d, x + w, z + d, height + h, height);
    box(f, width, h - 0.017, both ? 0.026 : 0.04, charcoal, 0, 0, both ? 0 : -0.158);
    for (const side of [-1, 1]) box(f, 0.066, h, thick, oak, side * (width - 0.045) * 0.5, 0, 0);
    box(f, width, 0.132, thick, charcoal, 0, 0, 0);
    for (let j = 0; j <= n; j++) {
      const q = 0.133 + j * 0.398;
      box(f, width + 0.026, 0.052, thick + 0.048, j === n ? charcoal : oak, 0, q, 0);
      if (j === n) break;
      for (const s of both ? [1, -1] : [1]) {
        const p = at(0, q + 0.054, (thick / 2 - 0.112) * s, s === 1 ? 0 : PI, f);
        const len = width - 0.116;
        let u = (rng() - 0.5) * 0.166;
        if (rng() < 0.209) {
          // Dust jacket between shelves.
          show(p, u, 0, 0.03, Math.floor(rng() * 8), 1.21, 0.08);
          for (const sign of [-1, 1]) row(p, sign < 0 ? -len * 0.5 : u + 0.151, sign < 0 ? u - 0.147 : len * 0.5);
        } else {
          row(p, -len * 0.5, u - 0.042);
          row(p, u + 0.041, len * 0.5);
          box(p, 0.058, 0.294, 0.192, leather[Math.floor(rng() * 12)], u, 0, 0.01).rotation.z = 0.056;
        }
      }
    }
    b.spot(x, height, z, 2 * w + 0.689, 2 * d + 0.687);
    return f;
  }
  function row(f, left, right) {
    const h = 0.241 + 0.094 * rng(),
      z = 0.074 + rng() * 0.037;
    const fore = spines[Math.floor(13 * rng())];
    const width = right - left,
      c = (left + right) * 0.5;
    box(f, width, h, 0.215, paper, c, 0, z - 0.111, 0.563);
    badge(f, c, h * 0.5, z, width, h, fore);
  }
  b.shelf = shelf;
  b.stack = stack;
  b.jacket = show;
}
function bankLamp(b, x, y, z, room = 'bookshop') {
  const { fixed: g, gold } = b;
  const p = at(x, y, z, 0, g);
  cyl(p, 0.108, 0.118, 0.026, gold, 0, 0, 0, 18);
  cyl(p, 0.052, 0.089, 0.046, gold, 0, 0.022, 0);
  cyl(p, 0.012, 0.012, 0.24, gold, 0, 0.057, 0);
  for (const s of [-1, 1]) {
    rod(p, [0, 0.247, 0], [s * 0.161, 0.27, 0], 0.007, gold);
    rod(p, [s * 0.161, 0.27, 0], [s * 0.161, 0.373, 0.022], 0.007, gold);
  }
  rod(p, [-0.166, 0.379, 0.025], [0.166, 0.379, 0.025], 0.017, gold);
  const shade = flat(0x287654, { emissive: 0x1c7146, emissiveIntensity: 0.413, roughness: 0.385 });
  const bulb = flat(0xffe4ab, { emissive: 0xffb45c, emissiveIntensity: 1.851 });
  const glass = mesh(p, new T.SphereGeometry(0.108, 14, 8), shade, 0, 0.36, 0.03);
  glass.scale.set(1.48, 0.773, 0.851);
  const glow = mesh(p, new T.SphereGeometry(0.089, 12, 6), bulb, 0, 0.305, 0.04);
  glow.scale.set(1.41, 0.363, 0.881);
  rod(p, [0.078, 0.309, 0.019], [0.078, 0.168, 0.019], 0.0026, gold);
  mesh(p, new T.SphereGeometry(0.01, 6, 4), gold, 0.078, 0.159, 0.019);
  b.round(x, z, 0.102, y, 0.433);
  b.light(x, y + 0.231, z + 0.087, 0xffc374, 0.459, 2.184, room);
}
export { bankLamp };
function carpet(b) {
  const w = 416,
    h = 772;
  const rug = placard(w, h, (g, w, h) => {
    g.fillStyle = '#773b28';
    g.fillRect(0, 0, w, h);
    for (const [k, c] of [
      [4, '#db9b65'],
      [9, '#c27346'],
      [14, '#253d46'],
      [22, '#e8bc8a'],
      [46, '#ae6546'],
      [58, '#dab275'],
      [64, '#b87c58'],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = 4;
      g.strokeRect(k, k, w - k - k, h - k - k);
    }
    function diamond(x, y, n, s) {
      g.save();
      g.translate(x, y);
      g.rotate(0.7854);
      for (const [k, c] of [
        [1, '#e2b161'],
        [0.897, '#193636'],
        [0.793, '#325357'],
        [0.767, s],
        [0.629, '#953d38'],
        [0.546, '#742525'],
        [0.471, '#dca262'],
        [0.363, '#345050'],
        [0.173, '#ddbd7a'],
      ]) {
        const u = k * n;
        g.fillStyle = c;
        g.fillRect(-u, -u, u * 2, u * 2);
      }
      g.restore();
    }
    for (let j = 0; j < 3; j++) diamond(w * 0.5, 173 + j * 211, 72, j % 2 ? '#e8bd89' : '#d67642');
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 21; j++) diamond(33 + i * 350, 34 + j * 35.1, 9, '#e4c184');
      for (let j = 0; j < 11; j++) diamond(33 + j * 35.1, 34 + i * 704, 9, '#c2794a');
      for (let j = 0; j < 5; j++) diamond(103 + i * 209, 174 + j * 104, 16, '#f8dda7');
    }
  });
  badge(b.fixed, 11.774, y + 0.006, 15.232, 2.52, 4.696, rug).rotation.x = -PI / 2;
}
function displays(b) {
  const { fixed: g, shelf, jacket, iron, gold, stack } = b;
  const linen = mat('linen', 0x689883),
    paper = mat('sail', 0xffd391),
    oak = mat('oak', 0xe0ab64);
  // Tiered window displays.
  for (const [k, [x, len]] of [
    [7.791, 4.423],
    [14.99, 4.293],
    [20.197, 4.349],
  ].entries()) {
    const z = 17.929;
    b.wall(x - len / 2, z - 0.313, x + len / 2, z + 0.319, 0.611, 0.094, oak);
    for (let i = -1; i <= 1; i++) {
      const u = x + i * len * 0.451;
      b.wall(u - 0.048, z - 0.301, u + 0.048, z + 0.291, y, 0.543, iron);
    }
    box(g, len - 0.041, 0.159, 0.134, linen, x, 0.704, z - 0.143);
    for (let j = -5; j <= 5; j++) {
      const u = x + j * 0.0793 * len;
      if ((k + 1 + j) % 5 === 0) stack(u, 0.705, z + 0.071, 4 + ((j + 6) % 4), 0);
      else jacket(g, u, 0.706, z + 0.094, (15 + k * 4 + j) % 8, 1.421, 0.251 * sin(k * 4 + j)).rotation.x = -0.18;
    }
    // The proprietor has put a note in the window.
    if (k === 1) continue;
    const ad = lettering(k ? 'OPEN ALL DAY' : 'SOLD · EXCHANGED', '#423929', '#f1d598');
    box(g, 1.817, 0.462, 0.034, oak, x, 1.664, 18.449);
    badge(g, x, 1.887, 18.473, 1.76, 0.445, ad);
    for (const s of [-1, 1]) rod(g, [x + s * 0.622, 2.119, 18.451], [x + s * 0.622, 2.802, 18.451], 0.006, gold);
  }
  // Front worktable, register, wheel of postcards.
  const d = 13.615;
  b.wall(6.694, d - 0.438, 9.759, d + 0.437, y, 0.822, mat('oak', 0x80533c));
  b.wall(6.633, d - 0.479, 9.832, d + 0.469, 0.903, 0.092, oak);
  for (let i = 0; i < 4; i++) {
    const x = 7.086 + 0.737 * i;
    box(g, 0.693, 0.706, 0.018, mat('cedar', 0xc2985a), x, 0.158, d + 0.44, 0.611);
    box(g, 0.616, 0.61, 0.024, mat('cedar', 0x897252), x, 0.212, d + 0.441, 0.65);
  }
  bankLamp(b, 6.926, 0.995, 13.788);
  b.daily(7.415, 0.995, 13.629, 1, -0.1, 0);
  b.put('book', 7.874, 0.995, 13.717, 0.341, 0.41, { fit: 'w' });
  const till = at(8.764, 0.995, 13.567, 0.017, g);
  box(till, 0.435, 0.097, 0.376, iron, 0, 0, 0);
  box(till, 0.417, 0.225, 0.245, flat(0x375f53), 0, 0.096, 0.046);
  box(till, 0.416, 0.105, 0.241, iron, 0, 0.312, 0.046);
  box(till, 0.371, 0.07, 0.011, flat(0xcbb689), 0, 0.331, 0.17);
  for (let j = 0; j < 3; j++)
    for (let i = -3; i <= 3; i++)
      cyl(till, 0.014, 0.014, 0.028, gold, i * 0.047, 0.114 + 0.02 * j, -0.14 + 0.034 * j);
  for (let i = 0; i < 5; i++) box(till, 0.028, 0.061, 0.023, iron, (i - 2) * 0.052, 0.335, 0.169);
  b.hit(8.557, 13.353, 8.973, 13.755, 1.412, 0.995);
  b.stack(9.46, 0.995, 13.701, 5, -0.203);
  b.seat('swivel', 8.316, y, 12.549, 0.992, 0.341);
  // The lower brow of a book trough is deliberately within jumping distance.
  b.wall(5.774, 16.368, 7.152, 16.952, y, 0.332, mat('cedar'));
  for (const s of [-1, 1]) {
    box(g, 1.393, 0.249, 0.052, oak, 6.46, 0.249, 16.661 + s * 0.248);
    box(g, 0.071, 0.244, 0.518, oak, 6.46 + s * 0.672, 0.264, 16.661);
  }
  for (let i = -2; i <= 2; i++) jacket(g, 6.463 + i * 0.258, 0.392, 16.618, 3 + i, 1.107, PI).rotation.x = -0.17;
  // Paper tags and leather-bound volumes on a low circular table.
  cyl(g, 0.701, 0.691, 0.086, oak, 16.773, 0.695, 16.187, 32);
  cyl(g, 0.092, 0.12, 0.635, b.wood, 16.773, 0.095, 16.187, 16);
  cyl(g, 0.23, 0.42, 0.092, b.wood, 16.773, 0.086, 16.187, 16);
  b.round(16.773, 16.187, 0.701, 0.695, 0.086);
  b.round(16.773, 16.187, 0.112, 0.081, 0.642);
  for (let j = 0; j < 6; j++)
    stack(
      16.773 + 0.438 * Math.sin((PI * j) / 3),
      0.781,
      16.187 + 0.435 * cos((PI * j) / 3),
      2 + (j % 4),
      (j * PI) / 3,
    );
  bankLamp(b, 16.773, 0.781, 16.187);
  b.parcel(6.235, y, 13.376, 0.691, 0.314, 0.538, 7);
}
export function bookshop(b) {
  bookBinder(b);
  const { fixed: g, shelf, panes, gold } = b;
  // Back wall. A hand-painted transom and top shelf overlook a cat walk.
  const headings = [
    'GARDENING',
    'TRAVEL',
    'NATURAL HISTORY',
    'MUSIC',
    'MECHANICS',
    'MATHEMATICS',
    'LETTERS',
    'FICTION',
  ];
  b.wall(5.266, 10.298, 22.608, 10.907, 2.652, 0.088, mat('oak', 0xb18d68));
  for (let j = 0; j < 8; j++) {
    const x = 6.389 + j * 2.164;
    shelf(x, 10.555, 6, 0, y, 2.124);
    badge(g, x, 2.968, 10.358, 1.734, 0.434, lettering(headings[j], '#25453d', '#f4d996'));
    if (j % 2 === 0) bracketLamp(b, x + 1.101, 2.888, 10.382);
  }
  // Cross-aisles remain wide enough to turn in without taking the camera
  // through the bookcases. A lower shelf sits between the two high ones.
  for (const [j, x] of [13.613, 16.637, 19.635].entries()) {
    for (const d of [-1, 1]) shelf(x, 13.473 + d * 0.6, j === 1 ? 3 : 5, Math.PI / 2, y, 1.146, true);
    if (j === 1) b.pot(x, 1.481, 13.284, 0.543, 'houseplant');
  }
  for (const z of [11.454, 13.264, 15.113, 16.991]) shelf(22.535, z, 6, -PI / 2, y, 1.813);
  b.pot(5.719, y, 11.301, 1.439, 'houseplant');
  b.pot(21.771, y, 11.689, 0.822, 'caladium');
  b.pot(10.171, y, 17.439, 0.529, 'fern');
  b.seat('armchair', 8.568, y, 16.996, 0.972, PI - 0.318);
  b.seat('armchair', 20.594, y, 16.653, 1.03, -2.367);
  carpet(b);
  displays(b);
  const pine = mat('cedar', 0xc48252),
    plaster = mat('stucco', 0xd5c4ab);
  for (const x of [6.48, 11.662, 16.668, 21.217]) {
    box(g, 0.16, 0.124, 8.12, pine, x, 3.232, 14.372);
    for (const z of [12.041, 16.199]) {
      b.put('pendant', x, 2.457, z, 0.783);
      b.light(x, 2.336, z, 0xffd9a1, 4.372, 6.278, 'bookshop');
    }
  }
  box(g, 17.829, 0.042, 8.284, plaster, 13.891, 3.341, 14.412);
  b.daily(18.054, 0.083, 11.315, 1, -0.187, 2);
}
