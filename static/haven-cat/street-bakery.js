// A recessed door between the two shop windows. Café tables and the
// window counter have separate upper and lower clearances for the rat.
import {
  box,
  cyl,
  flat,
  mat,
  rod,
  at,
  mesh,
  badge,
  serif,
  sans,
  placard,
  T,
  seed,
  turned,
} from './street-craft.js';
import { awning, railing } from './street-glass.js';
import { hip, rainpipe, bracketLamp } from './street-roofs.js';
const { PI } = Math;
export const cafeY = 0.081;
const base = cafeY;
export function cornerBakery(b) {
  const { fixed: g, iron, panes, hit, wall, light } = b;
  const sage = mat('stucco', 0x8ea99a),
    peach = mat('stucco', 0xebbd9d),
    paint = flat(0xfdebc9),
    fern = flat(0x435849);
  const yellow = mat('sail', 0xffb51c),
    ivory = mat('sail', 0xfff7d9);
  const brick = mat('brick', 0xd6b598);
  const w = -25,
    e = -13.28,
    n = 10,
    s = 19.61;
  const h = 3.732;
  const side = 1.723,
    breadth = side * Math.SQRT2;
  const doorX = e - side / 2,
    doorZ = s - side / 2;
  const face = at(doorX, 0, doorZ, PI / 4, g);
  // The terrazzo entrance meets the sidewalk under a small overhang.
  wall(w, n, e, s, 0.045, base - 0.045, mat('slate', 0xbcb6a8), 1.474);
  wall(w, n, w + 0.215, s, base, h, brick, 1.178);
  wall(w, n, e, n + 0.225, base, h, brick, 1.148);
  wall(w, n, e, s, h, 3.26, peach, 2.398);
  box(g, e - w, 0.164, s - n, paint, (e + w) * 0.5, h - 0.098, (n + s) * 0.5);
  for (const [v, t, d, m] of [
    [h - 0.093, 0.162, 0.213, fern],
    [h + 0.048, 0.091, 0.17, paint],
    [h + 0.126, 0.143, 0.055, sage],
    [6.584, 0.169, 0.071, sage],
    [6.718, 0.191, 0.115, mat('siding', 0xaa4331)],
    [6.887, 0.121, 0.221, paint],
  ]) {
    box(g, e - w + 2 * d, t, s - n + 2 * d, m, (e + w) / 2, v, (s + n) / 2, 1.453);
  }
  const amber = mat('cedar', 0x996444);
  const paper = placard(768, 351, (g, w, h) => {
    g.fillStyle = '#f9edc8';
    g.fillRect(0, 0, w, h);
    serif(g, 'Little', w / 2, 77, 107, w - 164, '#334332', 'bold italic');
    serif(g, 'KETTLE', w / 2, 196, 147, w - 106, '#253b33');
    sans(g, 'B R E A D     •     P A S T R Y', w / 2, 295, 32, w - 115, '#916138');
    for (const side of [-1, 1])
      for (let k = 0; k < 3; k++) {
        g.fillStyle = k < 1 ? '#416449' : '#91a157';
        g.beginPath();
        g.ellipse(w / 2 + side * (171 + k * 26), 82 + k * 3, 23, 8, side * (k % 2 ? 0.629 : -0.588), 0, PI * 2);
        g.fill();
      }
  });
  for (const d of [-1, 1]) {
    box(face, 0.262, h, 0.211, paint, d * (breadth * 0.5 - 0.076), 0, 0);
    box(face, 0.157, 2.604, 0.244, sage, d * 0.921, 0.093, -0.016);
    box(face, 0.097, 2.536, 0.164, amber, d * 0.844, 0.081, 0);
    const x = doorX + d * 0.642,
      z = doorZ - d * 0.642;
    hit(x - 0.151, z - 0.15, x + 0.151, z + 0.15, 2.668);
  }
  box(face, breadth, 1.132, 0.164, sage, 0, 2.62, -0.014);
  box(face, 1.892, 0.105, 0.294, fern, 0, 2.606, 0.042);
  badge(face, 0, 3.149, 0.071, 2.024, 0.912, paper);
  // The lintel occupies the actual angled span. Avoid a solid square
  // across the corner that would block a jump under it.
  for (let j = -4; j <= 4; j++) {
    const x = doorX + j * 0.181,
      z = doorZ - j * 0.181;
    hit(x - 0.143, z - 0.143, x + 0.143, z + 0.143, h, 2.608);
  }
  const gold = flat(0xffdb87, { emissive: 0xffb543, emissiveIntensity: 1.34 });
  cyl(face, 0.211, 0.164, 0.094, gold, 0, 2.497, -0.103);
  const glass = flat(0xb1d8de, { transparent: true, depthWrite: false, opacity: 0.097, roughness: 0.36 });
  const notice = [noticeBoard(true), noticeBoard(false)];
  function sideWall(x, z, len, angle) {
    const f = at(x, base, z, angle, g);
    const along = angle === 0;
    const frame = at(x, 0, z, angle, g);
    const projected = (u, d) => (along ? [x + u, z + d] : [x + d, z - u]);
    const fill = (lo, hi, depth, y, h) => {
      const v = projected(lo, -depth / 2),
        p = projected(hi, depth / 2);
      return hit(v[0], v[1], p[0], p[1], h + y, y);
    };
    for (let k = 0; k < 3; k++) {
      const wid = len / 3,
        u = -len * 0.5 + wid * (k + 0.5);
      box(f, wid - 0.05, 0.493, 0.218, brick, u, 0, 0);
      box(f, wid, 0.094, 0.331, fern, u, 0.453, 0);
      box(f, wid, 0.492, 0.216, sage, u, 3.178, 0);
      for (const sign of [-1, 1]) {
        const px = u + sign * (wid / 2 - 0.086);
        box(f, 0.206, 3.372, 0.234, sage, px, 0, 0);
        box(f, 0.053, 3.333, 0.252, paint, px - sign * 0.09, 0, 0);
      }
      const pane = at(u, 0.516, 0, 0, f);
      box(pane, wid - 0.187, 2.704, 0.023, glass, 0, 0, 0).castShadow = false;
      for (let j = 1; j <= 2; j++) box(pane, 0.042, 1.945, 0.117, paint, wid * (j / 3 - 0.5), 0, 0);
      for (let j = 1; j < 9; j++)
        box(pane, 0.034, 0.804, 0.091, paint, (wid - 0.244) * (j / 9 - 0.5), 1.864, 0.013);
      for (const q of [1.862, 2.411, 2.658]) box(pane, wid, 0.053, 0.1, paint, 0, q, 0);
      box(pane, wid - 0.128, 0.067, 0.221, fern, 0, 1.822, 0);
      if (k !== 0 || !along) awning(f, u, 2.959, 0.063, wid - 0.213, 1.162, yellow, ivory, 0.142);
      else awning(f, u, 2.976, 0.064, wid - 0.213, 0.776, yellow, ivory, 0.163);
      const high = panes.casement(frame, u, 4.283, 1.319, 1.983, k + 3, paint, 'tall');
      // Tall French panes with a narrow Juliet balcony.
      box(high, 1.734, 0.073, 0.476, sage, 0, -0.15, 0.219);
      railing(high, -0.844, 0.844, -0.153, 0.449, 1.014, iron);
      for (const v of [-0.831, 0.831]) rod(high, [v, 0.867, 0], [v, 0.867, 0.454], 0.019, iron);
      if ((k === 2 && along) || (k === 0 && !along)) {
        badge(f, u - 0.045, 1.133, 0.042, wid - 0.309, 1.073, notice[Number(along)]);
      }
    }
    fill(-len / 2, len / 2, 0.242, 0, h);
    const q = projected(-len / 2, 1.229),
      p = projected(len / 2, 0.071);
    if (along) b.ramp(q[0], p[1], p[0], q[1], 3.066, 2.471);
    else b.ramp(p[0], p[1], q[0], q[1], 3.066, 2.471, true);
  }
  const sx = (w + e - side) / 2,
    sz = (n + s - side) / 2;
  sideWall(sx, s - 0.084, e - side - w, 0);
  sideWall(e - 0.086, sz, s - side - n, PI / 2);
  // Back windows overlook the orchard and the swing.
  const trees = at((w + e) / 2, 0, n, PI, g);
  for (let i = -1; i < 2; i++) {
    panes.casement(trees, i * 3.32, 4.181, 1.72, 1.842, i + 8, paint, 'double');
    panes.casement(trees, i * 3.32, 0.926, 2.051, 1.647, i + 3, paint, 'triple');
  }
  hip(b, w - 0.266, n - 0.24, e + 0.266, s + 0.238, 7.007, 1.725, 3.067, mat('shingle', 0xac583d), 1.49);
  rainpipe(b, -24.7, 19.762, 6.592);
  box(g, 0.718, 1.921, 0.663, brick, -21.72, 7.422, 15.273);
  box(g, 0.841, 0.133, 0.803, fern, -21.72, 9.334, 15.273);
  counter(b);
  for (let i = 0; i < 3; i++) {
    const x = -22.673 + i * 3.632;
    b.put('pendant', x, 2.78, 15.7, 0.92);
    light(x, 2.68, 15.7, 0xffd492, 6.71, 7.74, 'bakery');
  }
  for (const x of [-21.81, -17.81]) {
    bracketLamp(b, x, 2.383, 10.258);
    light(x, 2.531, 10.906, 0xffd08a, 3.81, 6.261, 'bakery');
  }
  fittings(b);
  cafeTrestle(b, -15.971, 16.314, 1);
  cafeTrestle(b, -18.873, 18.185, 1);
  b.put('bistro', -15.031, base, 12.926, 0.919, 0);
  b.hit(-15.54, 12.049, -14.447, 13.777, 0.844, 0.088);
  b.pot(-14.183, base, 10.893, 0.927, 'houseplant');
  b.pot(-23.985, base, 18.762, 0.964, 'fern');
  cafeTrestle(b, -19.619, 20.996, 1);
  cafeTrestle(b, -12.147, 13.574, 0);
}
function cafeTrestle(b, x, z, along) {
  const y = base;
  const turn = along ? PI * 0.5 : 0;
  const g = at(x, y, z, turn, b.fixed);
  const leaf = flat(0xffdd73),
    white = flat(0xf3efd7),
    oak = mat('oak', 0xb18d70);
  const steel = b.iron;
  for (const s of [-1, 1]) {
    const f = at(0, 0, s * 0.736, s > 0 ? PI : 0, g),
      t = s > 0 ? white : leaf;
    for (const a of [-1, 1]) {
      rod(f, [a * 0.21, 0, -0.226], [a * 0.186, 0.797, -0.18], 0.019, t);
      rod(f, [a * 0.21, 0, 0.207], [a * 0.18, 0.459, 0.177], 0.021, t);
      rod(f, [a * 0.19, 0.134, 0.193], [a * 0.191, 0.134, -0.211], 0.015, t);
    }
    for (const v of [0.552, 0.714]) box(f, 0.402, 0.132, 0.04, t, 0, v, -0.184);
    for (let j = -1; j <= 1; j++) box(f, 0.437, 0.038, 0.126, t, 0, 0.426, j * 0.131);
    const a = x + (along ? s * 0.736 : 0),
      d = z + (along ? 0 : s * 0.736);
    b.hit(a - 0.23, d - 0.229, a + 0.23, d + 0.229, 0.552, y);
    b.hit(
      a + (along ? s * 0.187 : 0) - (along ? 0.038 : 0.211),
      d + (along ? 0 : s * 0.187) - (along ? 0.211 : 0.038),
      a + (along ? s * 0.187 : 0) + (along ? 0.038 : 0.211),
      d + (along ? 0 : s * 0.187) + (along ? 0.211 : 0.038),
      0.92,
      0.53,
    );
    b.spot(a, y, d, 0.76, 0.766);
  }
  cyl(g, 0.435, 0.435, 0.049, oak, 0, 0.717, 0, 24);
  cyl(g, 0.06, 0.061, 0.672, steel, 0, 0.051, 0);
  cyl(g, 0.184, 0.312, 0.081, steel, 0, 0.007, 0, 15);
  b.round(x, z, 0.435, y + 0.717, 0.052);
  b.round(x, z, 0.082, y, 0.72);
  b.spot(x, y, z, 1.247, 1.387);
  b.put('tea', x, y + 0.766, z, 0.421, 0.21 + turn, { fit: 'w' });
}
function noticeBoard(back) {
  const pages = seed(back ? 287 : 139);
  const board = placard(784, 320, (g, w, h) => {
    const names = [
      'PLANT SALE',
      'TUESDAYS',
      'PAINT',
      'LOST',
      'THURSDAY',
      'LATE NIGHT',
      'ORANGES',
      'BREAD CLUB',
      'SING',
      'HOUSE',
      'POETRY',
      'FOUND',
    ];
    for (let k = 0; k < 2; k++)
      for (let j = 0; j < 6; j++) {
        if (k === 0 && (j === 3 || (back && j === 1) || (!back && j === 0))) continue;
        const x = (w * (j + 0.5)) / 6 + (pages() - 0.5) * 18,
          y = (h * (k + 0.5)) / 2 + (pages() - 0.5) * 24;
        const l = back ? j + k * 6 : (11 - j - k * 6 + 4) % 12;
        g.save();
        g.translate(x, y);
        g.rotate(0.243 * (pages() - 0.5));
        g.scale(0.688 + 0.323 * pages(), 0.681 + 0.389 * pages());
        g.fillStyle = ['#ce664e', '#e2d89f', '#417b79', '#ece9de', '#846b5d', '#ded5bd'][l % 6];
        g.fillRect(-61, -74, 122, 148);
        const color = [0, 2, 4].includes(l % 6) ? '#f9e6c2' : '#3f4340';
        serif(g, names[l], 0, -46, 21, 102, color);
        g.strokeStyle = color;
        if (l % 3 === 0) {
          g.beginPath();
          g.arc(0, 0, 28, 0, 2 * PI);
          g.stroke();
          sans(g, ['SAT', '9 PM', '3 FOR 1', '8 AM'][l / 3], 0, 0, 21, 50, color);
        } else if (l % 3 === 1) {
          g.beginPath();
          g.moveTo(-23, 11);
          g.lineTo(-28, -22);
          g.lineTo(-7, -11);
          g.lineTo(7, -11);
          g.lineTo(28, -22);
          g.lineTo(23, 11);
          g.quadraticCurveTo(0, 36, -23, 11);
          g.fill();
          g.fillStyle = ['#42301e', '#d2af8c'][Number(l % 6 === 4)];
          for (const a of [-1, 1]) {
            g.beginPath();
            g.ellipse(a * 10, 4, 6, 4, -a * 0.4, 0, PI * 2);
            g.fill();
          }
        } else {
          for (let i = 0; i < 9; i++) {
            g.save();
            g.rotate((i * PI * 2) / 9);
            g.beginPath();
            g.ellipse(0, 19, 5, 13, 0, 0, PI * 2);
            g.fill();
            g.restore();
          }
        }
        for (let i = 0; i < 4; i++) {
          g.fillStyle = color;
          g.fillRect(-43, 42 + i * 5, 59 + 27 * pages(), 2);
        }
        g.fillStyle = '#faf0cc';
        g.fillRect(-24, -77, 48, 12);
        g.restore();
      }
  });
  board.alphaTest = 0.34;
  return board;
}
function counter(b) {
  const { fixed: g } = b,
    oak = mat('oak', 0xbe8962),
    tile = mat('concrete', 0xffdfbd),
    green = mat('siding', 0x376767);
  // The serving case is built in layers so even a rat sees bread under glass.
  for (const [x, z, w, d] of [
    [-22.249, 14.843, 1.064, 6.246],
    [-20.507, 11.998, 4.351, 0.679],
  ]) {
    b.wall(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.091, 0.879, green);
    b.wall(x - w / 2 - 0.046, z - d / 2 - 0.037, x + w / 2 + 0.046, z + d / 2 + 0.037, 0.97, 0.089, tile);
    box(g, w + 0.103, 0.026, d + 0.089, oak, x, 1.013, z);
    box(g, w + 0.021, 0.08, d + 0.024, oak, x, 0.109, z);
  }
  b.parcel(-19.128, 1.059, 12.124, 0.378, 0.194, 0.349, 4);
  b.put('mug', -22.145, 1.059, 12.924, 0.124);
  b.put('kettle', -22.349, 1.059, 12.589, 0.31, 0.397);
  const front = at(-22.249, 1.059, 15.506, PI * 0.5, g);
  const m = flat(0xb7dfd5, { transparent: true, depthWrite: false, opacity: 0.152, roughness: 0.29 });
  for (const s of [-1, 1])
    for (const d of [-1, 1]) box(front, 0.029, 0.673, 0.029, b.gold, s * 1.397, 0, d * 0.392);
  box(front, 2.817, 0.644, 0.016, m, 0, 0, 0.4).castShadow = false;
  for (const y of [0.018, 0.35, 0.653]) box(front, 2.85, 0.033, 0.812, y === 0.653 ? tile : oak, 0, y, 0);
  b.hit(-22.654, 14.085, -21.834, 16.921, 1.745, 1.054);
  for (let j = 0; j < 6; j++)
    for (let k = 0; k < 2; k++) {
      const x = (j - 2.5) * 0.444,
        y = 0.063 + k * 0.332;
      const dough = flat(j % 3 === 2 ? 0xe7a655 : j % 3 === 1 ? 0xad5628 : 0xd68140, { roughness: 0.906 });
      for (let i = 0; i < 2; i++) {
        const z = (i - 0.5) * 0.382;
        if ((j + k) % 3 === 1) {
          cyl(front, 0.148, 0.113, 0.062, dough, x, y, z, 16);
          cyl(front, 0.13, 0.135, 0.021, flat(0xffdfac), x, y + 0.062, z, 16);
          for (let a = 0; a < 7; a++) {
            const half = (a * PI) / 3.5;
            const berry = mesh(
              front,
              new T.SphereGeometry(0.035, 7, 4),
              flat(a % 2 ? 0xa92622 : 0x611025),
              x + Math.cos(half) * 0.081,
              y + 0.09,
              z + Math.sin(half) * 0.081,
            );
            berry.scale.y = 0.802;
          }
          continue;
        }
        const crust = mesh(front, new T.SphereGeometry(0.158, 12, 7), dough, x, y + 0.079, z);
        crust.scale.set(1.236, 0.664, 0.897);
        for (let l = -1; l <= 1; l++) {
          const score = mesh(
            front,
            new T.SphereGeometry(0.052, 8, 6),
            flat(0xffce7e),
            x + l * 0.08,
            y + 0.165 - 0.015 * l * l,
            z,
          );
          score.scale.set(0.217, 0.272, 1.27);
          score.rotation.y = 0.294;
        }
      }
    }
  const menu = placard(768, 430, (g, w, h) => {
    g.fillStyle = '#242e29';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#debb88';
    g.lineWidth = 7;
    g.strokeRect(8, 8, w - 16, h - 16);
    serif(g, 'This morning', w * 0.5, 68, 59, 635, '#f3dfb2', 'italic bold');
    for (const [i, s] of [
      'Orange marmalade on toast',
      'Fig & walnut loaf',
      'Apricot bun with cream',
      'The very last éclair',
    ].entries()) {
      serif(g, s, w * 0.5, 155 + i * 69, 41, 598, '#feedd3');
    }
  });
  badge(g, -19.739, 1.941, 10.25, 2.586, 1.446, menu);
  b.put('book', -20.827, 1.05, 11.957, 0.255, 0.326, { fit: 'w' });
  b.put('tea', -18.997, 1.05, 11.967, 0.559, 0.176, { fit: 'w' });
  b.pot(-23.991, 0.081, 11.121, 0.612, 'aloe');
}
function fittings(b) {
  const { fixed: g, iron, gold } = b;
  const w = mat('oak', 0xb9916c),
    ink = flat(0x315749),
    milk = flat(0xffe8ba);
  // A narrow shelf above the cash drawer. Honey, orange jam, plum preserve.
  const food = [0xd89528, 0xe36e23, 0x8d2940, 0xc75628, 0xe07b23].map((c) =>
    flat(c, { metalness: 0.22, roughness: 0.277 }),
  );
  for (let k = 0; k < 3; k++) {
    const y = 0.936 + 0.427 * k;
    const x = -24.581;
    b.wall(-24.87, 12.148, -24.336, 17.214, y, 0.074, w, 1.32);
    for (let i = 0; i < 21; i++) {
      if ((i * 15 + k * 7) % 19 < 4) continue;
      const z = 12.37 + 0.226 * i,
        h = 0.17 + 0.043 * ((Math.trunc(i / 7) + k) % 4);
      const t = at(x, y + 0.074, z, PI / 2, g);
      turned(
        t,
        0,
        0,
        0,
        [
          [0, 0],
          [0.071, 0],
          [0.084, 0.021],
          [0.088, h - 0.063],
          [0.071, h - 0.034],
          [0.072, h],
          [0, h],
        ],
        food[(Math.trunc(i / 5) + k) % 5],
      );
      cyl(t, 0.09, 0.09, h * 0.362, milk, 0, h * 0.244, 0);
      cyl(t, 0.077, 0.075, 0.03, gold, 0, h - 0.037, 0);
      box(t, 0.033, 0.041, 0.009, ink, 0, h * 0.341, 0.086);
    }
  }
  for (const z of [12.392, 15.153, 16.932]) b.wall(-24.82, z - 0.063, -24.709, z + 0.063, 0.4, 1.49, w);
  const dial = at(-15.596, 2.218, 10.265, 0, g);
  rod(dial, [0, 0, -0.075], [0, 0, 0.069], 0.388, ink);
  const hours = placard(316, 316, (g, w, h) => {
    g.fillStyle = '#fdf7de';
    g.beginPath();
    g.arc(w / 2, h / 2, w / 2, 0, 2 * PI);
    g.fill();
    for (let n = 1; n <= 12; n++) {
      const a = (n * PI) / 6;
      serif(g, '' + n, w / 2 + 121 * Math.sin(a), h / 2 - 122 * Math.cos(a), 36, 52, '#284639');
    }
  });
  hours.alphaTest = 0.4;
  badge(dial, 0, 0, 0.076, 0.752, 0.752, hours);
  rod(dial, [0, 0, 0.082], [0.07, 0.208, 0.082], 0.01, iron);
  rod(dial, [0, 0, 0.101], [0.146, -0.015, 0.101], 0.015, ink);
  mesh(dial, new T.SphereGeometry(0.026, 9, 6), gold, 0, 0, 0.105);
  // The worn end of the café. The outside stalls kept the original marble tables.
  const z = 14.666;
  const t = at(-18.169, 0.081, z, 0.163, g);
  cyl(t, 0.393, 0.391, 0.037, mat('concrete', 0xf4f2dc), 0, 0.739, 0, 20);
  cyl(t, 0.39, 0.37, 0.026, gold, 0, 0.716, 0, 20);
  cyl(t, 0.053, 0.073, 0.672, iron, 0, 0.054, 0, 14);
  cyl(t, 0.146, 0.286, 0.072, iron, 0, 0.002, 0, 18);
  b.round(-18.169, z, 0.394, 0.797, 0.06);
  b.round(-18.169, z, 0.089, 0.081, 0.717);
  b.put('vase', -18.144, 0.857, z, 0.347, 1.074);
  b.spot(-18.169, 0.082, z, 1.162, 1.113);
  const stool = at(-18.887, 0.081, 14.371, -0.155, g);
  for (const a of [-1, 1])
    for (const d of [-1, 1]) {
      rod(stool, [a * 0.164, 0, d * 0.167], [a * 0.123, 0.445, d * 0.126], 0.024, w, true);
      rod(stool, [a * 0.127, 0.134, d * 0.125], [-a * 0.129, 0.134, d * 0.125], 0.012, ink);
    }
  cyl(stool, 0.23, 0.235, 0.053, w, 0, 0.408, 0, 16);
  b.round(-18.887, 14.371, 0.217, 0.078, 0.464);
  b.spot(-18.887, 0.081, 14.371, 0.717, 0.719);
  const bench = at(-17.529, 0.082, 10.604, 0, g);
  for (const d of [-1, 1]) box(bench, 0.562, 0.398, 0.582, w, d * 0.296, 0, 0);
  b.hit(-18.113, 10.279, -16.943, 10.921, 0.58, 0.081);
  const seat = mesh(bench, new T.SphereGeometry(0.315, 14, 10), mat('plaid', 0xc77753), 0, 0.416, 0);
  seat.scale.set(1.865, 0.382, 0.988);
  b.put('book', -17.977, 0.615, 10.613, 0.266, -0.417, { fit: 'w' });
  b.spot(-17.514, 0.084, 10.649, 1.998, 1.347);
  // The loaves at the register are bagged, with an apron over the counter.
  const roll = at(-22.223, 1.057, 17.466, 0.271, g);
  turned(
    roll,
    0,
    0,
    0,
    [
      [0, 0],
      [0.148, 0],
      [0.216, 0.289],
      [0.211, 0.313],
      [0.194, 0.319],
      [0.131, 0.036],
      [0, 0.036],
    ],
    mat('cane', 0xc48e5c),
    14,
  );
  for (let k = 0; k < 6; k++) {
    const a = (PI * k) / 3;
    const loaf = mesh(
      roll,
      new T.SphereGeometry(0.073, 9, 8),
      flat(k % 2 ? 0xbe692b : 0xfbba68),
      Math.sin(a) * 0.126,
      0.299,
      Math.cos(a) * 0.126,
    );
    loaf.rotation.z = -Math.sin(a) * 0.24;
    loaf.rotation.x = Math.cos(a) * 0.226;
    loaf.scale.y = 3.824;
  }
}
