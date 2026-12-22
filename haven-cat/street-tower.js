// The Lanterns. Three shops share a base with six storeys of apartments.
// The top flat has real walls, French doors and an open west window.
import { at, mat, flat, box, cyl, badge, rod, seed, placard, serif, T } from './street-craft.js';
import { levels, flatFloor } from './street-chart.js';
import { awning, railing, lettering } from './street-glass.js';
const { PI } = Math;
const west = 5,
  east = 23,
  north = 2,
  south = 18.62;
export const base = levels[0];
const top = 21.043;
const cream = () => mat('stucco', 0xffebbf);
const plaster = () => mat('stucco', 0xe2b983);
const lead = () => mat('siding', 0x45645f);
const tile = () => mat('stucco', 0x476f69);
const painted = () => flat(0xffedcd);
export function tower(b) {
  const { fixed: g, wall, iron, panes } = b;
  const bisque = cream(),
    honey = plaster(),
    trim = tile(),
    sand = painted(),
    celadon = lead();
  const terra = mat('stucco', 0xa64930);
  // Each shop has two exterior faces and a stockroom.
  wall(west, north, east, 10.28, base, levels[1] - 0.261, mat('brick', 0xdba77f), 1.45);
  wall(west, north, east, south, levels[1] - 0.18, flatFloor - levels[1] + 0.133, honey, 3.74);
  // Storefronts and cornice. Carved end blocks break the long verticals.
  for (const [y, h, p, m] of [
    [3.38, 0.132, 0.124, trim],
    [3.51, 0.145, 0.187, bisque],
    [3.639, 0.223, 0.261, bisque],
    [3.841, 0.076, 0.303, trim],
    [15.113, 0.118, 0.126, bisque],
    [18.02, 0.078, 0.107, bisque],
    [20.73, 0.21, 0.139, bisque],
    [20.907, 0.134, 0.223, trim],
    [21.02, 0.11, 0.325, bisque],
    [21.11, 0.216, 0.426, celadon],
    [21.31, 0.061, 0.436, terra],
  ]) {
    box(g, 18 + p * 2, h, p + 0.04, m, 14, y, south + p / 2 - 0.017, 1.4);
    box(g, 18 + p * 2, h, p + 0.04, m, 14, y, north - p / 2 + 0.017, 1.4);
    for (const s of [-1, 1]) box(g, p + 0.04, h, south - north, m, 14 + s * (8.989 + p / 2), y, 10.31, 1.4);
  }
  wall(west, north, east, south, top - 0.151, 0.219, mat('asphalt'), 1.384);
  for (const x of [5.3, 8.494, 19.507, 22.7]) {
    for (const z of [2, 18.62]) {
      const d = z > 10 ? 1 : -1;
      box(g, 0.431, 16.963, 0.123, bisque, x, 3.878, z + 0.055 * d, 0.738);
      box(g, 0.066, 16.201, 0.047, trim, x, 4.1, z + 0.127 * d, 0.5);
      for (const y of [3.785, 20.54]) {
        box(g, 0.583, 0.177, 0.26, trim, x, y, z + 0.067 * d);
        box(g, 0.505, 0.077, 0.237, terra, x, y + 0.178, z + 0.094 * d);
      }
    }
  }
  // Height and sill sizes deliberately vary by orientation. End bays
  // have projecting windows and decorative spandrels.
  const rng = seed(853);
  for (const [angle, x, z, count, space] of [
    [0, 14, south, 5, 3.59],
    [PI, 14, north, 5, 3.59],
    [-PI / 2, west, 10.31, 5, 3.28],
    [PI / 2, east, 10.31, 5, 3.28],
  ]) {
    const f = at(x, 0, z, angle, g);
    const side = angle !== 0 && angle !== PI;
    for (let i = 0; i < count; i++) {
      const u = space * (i - 2);
      const bay = !side && (i === 0 || i === count - 1);
      if (bay) {
        box(f, 2.302, 16.704, 0.27, bisque, u, 3.997, 0.119, 1.31);
        for (const v of [4.27, 9.965, 15.695, 20.143]) {
          box(f, 2.364, 0.119, 0.327, sand, u, v - 0.212, 0.147);
          box(f, 2.271, 0.227, 0.059, trim, u, v - 0.412, 0.277);
          box(f, 0.209, 0.209, 0.078, terra, u, v - 0.391, 0.307).rotation.z = PI / 4;
        }
        if (!angle) {
          b.hit(u + x - 1.14, z, u + x + 1.14, z + 0.281, 20.701, 3.997);
        }
      }
      for (let l = 1; l <= 5; l++) {
        const h = levels[l];
        const kind = !bay && i % 2 === 1 ? 'tall' : side ? 'double' : 'triple';
        const pane = panes.casement(
          at(0, 0, bay ? 0.261 : 0, 0, f),
          u,
          h + (kind === 'tall' ? 0.34 : 0.61),
          bay ? 1.949 : side ? 1.36 : 1.722,
          kind === 'tall' ? 2.124 : 1.696,
          Math.floor(rng() * 12),
          sand,
          kind,
        );
        if (angle === -PI / 2 && i % 2 === 1) {
          box(pane, 1.939, 0.081, 0.365, trim, 0, -0.197, 0.196);
          railing(pane, -0.884, 0.884, -0.147, 0.351, 0.856, iron, true);
          for (const s of [-1, 1]) rod(pane, [s * 0.873, 0.707, 0.362], [s * 0.873, 0.707, 0], 0.02, iron, true);
        }
        if (l === 5 && side && angle < 0 && i % 2 === 0) {
          awning(pane, 0, 1.947, 0.127, 1.88, 0.689, flat(0x3e786d), flat(0xe8d8aa));
        }
      }
    }
  }
  // Flat envelope and service opening at the east lift.
  const y = flatFloor,
    h = top - y;
  const panel = (x, z, u, v, start = 0, tall = h) => wall(x, z, u, v, y + start, tall, honey, 1.98);
  const sideWindow = (x1, z1, x2, z2, sill, lintel) => {
    panel(x1, z1, x2, z2, 0, sill);
    panel(x1, z1, x2, z2, lintel, h - lintel);
  };
  // Tall sash frames have two real faces. From May’s desk the Berkeley
  // hills lie under the bottom light, and the roof of the shop under that.
  const glass = flat(0xbcdfeb, {
    roughness: 0.51,
    transparent: true,
    opacity: 0.099,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const sash = (x, z, angle, w, sill = 0.702, lintel = 2.344) => {
    const f = at(x, y, z, angle, g);
    const north = angle === PI || angle === 0;
    const part = (l, h) => {
      const a = (north ? w : 0.199) / 2,
        b = (north ? 0.199 : w) / 2;
      panel(x - a, z - b, x + a, z + b, l, h - l);
    };
    part(0, sill);
    part(lintel, h);
    const dx = (north ? w : 0.029) / 2,
      dz = (north ? 0.029 : w) / 2;
    hitGlass(x, z, dx, dz, y + sill, y + lintel);
    for (const s of [-1, 1]) {
      box(f, 0.118, lintel - sill + 0.171, 0.299, sand, s * w * 0.5, sill - 0.052, 0);
      box(f, w + 0.277, 0.088, 0.378, sand, 0, s === 1 ? lintel : sill - 0.078, 0);
      box(f, w + 0.368, 0.032, 0.415, trim, 0, s === 1 ? lintel + 0.081 : sill - 0.117, 0);
      box(f, 0.051, lintel - sill, 0.071, sand, s * w * 0.167, sill, 0);
    }
    box(f, w - 0.069, lintel - sill, 0.024, glass, 0, sill, 0).castShadow = false;
    box(f, w, 0.067, 0.127, sand, 0, sill + 0.738, 0);
    box(f, w, 0.042, 0.076, sand, 0, lintel - 0.288, 0);
  };
  const hitGlass = (x, z, a, c, lo, hi) => b.hit(x - a, z - c, x + a, z + c, hi, lo);
  function series(x, z, lo, hi, angle, centres) {
    const side = Math.abs(Math.sin(angle)) > 0.5;
    const fill = (a, c) => (side ? panel(x - 0.097, a, x + 0.097, c) : panel(a, z - 0.097, c, z + 0.097));
    for (const [p, w] of centres) {
      fill(lo, p - w * 0.5);
      sash(side ? x : p, side ? p : z, angle, w);
      lo = p + w * 0.5;
    }
    fill(lo, hi);
  }
  series(0, 2.091, 5, 23, PI, [
    [10.4, 1.699],
    [14, 1.678],
    [17.599, 1.696],
  ]);
  for (const x of [6.82, 21.186])
    panes.casement(at(x, y, 1.731, PI, g), 0, 0.616, 1.963, 1.709, 6, sand, 'triple');
  series(5.098, 0, 2.174, 10.596, -PI / 2, [
    [3.75, 1.45],
    [7.03, 1.45],
  ]);
  sideWindow(5, 10.595, 5.198, 12.47, 0.744, 2.433);
  series(5.098, 0, 12.47, 18.62, -PI / 2, [
    [14.223, 1.45],
    [16.834, 1.45],
  ]);
  series(22.902, 0, 2.176, 11.09, PI / 2, [
    [3.75, 1.46],
    [7.04, 1.463],
  ]);
  panel(22.803, 11.09, 23, 12.89, 2.311, h - 2.311);
  series(22.902, 0, 12.89, south, PI / 2, [
    [14.22, 1.45],
    [16.84, 1.45],
  ]);
  panel(5.196, 18.444, 8.847, south);
  panel(8.847, 18.444, 10.411, south, 2.246, h - 2.246);
  panel(10.411, 18.444, 13.194, south);
  sideWindow(13.194, 18.444, 14.933, south, 0.688, 2.402);
  series(0, 18.532, 14.933, 22.809, 0, [[17.606, 1.971]]);
  const southFace = at(14, y, 18.62, 0, g);
  for (const x of [6.82, 21.185])
    panes.casement(
      at(0, 0, x > 20 || x < 8 ? 0.26 : 0, 0, southFace),
      x - 14,
      0.61,
      1.976,
      1.743,
      1,
      sand,
      'triple',
    );
  const westFace = at(5, y, 10.311, -PI / 2, g);
  function open(frame, u, w, sill, hi, depth, doors = false) {
    const cut = at(u, 0, 0, 0, frame);
    for (const s of [-1, 1]) {
      const v = (w / 2 + 0.043) * s;
      box(cut, 0.116, hi - sill + 0.154, depth + 0.163, sand, v, sill - 0.073, -depth / 2);
      box(cut, 0.054, hi - sill + 0.24, 0.091, trim, v + s * 0.073, sill - 0.084, 0.043);
    }
    for (const v of [sill - 0.089, hi]) box(cut, w + 0.396, 0.095, depth + 0.351, sand, 0, v, -depth / 2 + 0.011);
    box(cut, w + 0.455, 0.071, 0.14, trim, 0, hi + 0.074, 0.105);
    // A hinge at the reveal, with the glazing swung against the inside wall.
    for (const s of [-1, 1]) {
      const leaf = at(s * (w / 2 + 0.038), sill, -depth - 0.039, -s * PI * 0.969, cut);
      const ww = w * 0.496,
        hh = hi - sill;
      for (const u of [0, -s * ww]) box(leaf, 0.056, hh, 0.057, trim, u, 0, 0);
      for (const v of [0, hh * 0.379, hh * 0.734, hh - 0.073])
        box(leaf, ww, 0.067, 0.058, trim, (-s * ww) / 2, v, 0);
      box(
        leaf,
        ww * 0.973,
        hh - 0.07,
        0.014,
        flat(0x8fbcbf, { transparent: true, opacity: 0.23, depthWrite: false }),
        (-s * ww) / 2,
        0.014,
        0,
      ).castShadow = false;
      if (doors) box(leaf, ww, 0.583, 0.062, trim, (-s * ww) / 2, 0, 0);
    }
  }
  open(southFace, 0.062, 1.737, 0.688, 2.398, 0.18);
  open(southFace, -4.371, 1.564, 0, 2.237, 0.18, true);
  open(westFace, 1.221, 1.87, 0.744, 2.43, 0.198);
  open(at(23, y, 11.99, PI / 2, g), 0, 1.8, 0, 2.311, 0.197, true);
  for (const [x, z, h, v] of [
    [14.062, 18.65, 0.688, 0],
    [4.978, 11.53, 0.744, 1],
  ]) {
    const depth = 0.263,
      w = 1.098;
    b.hit(
      x - (v ? depth : w),
      z - (v ? w : depth),
      x + (v ? depth : w),
      z + (v ? w : depth),
      y + h + 0.008,
      y + h - 0.12,
    );
  }
  // A broad parapet, fluted coping blocks, chimney stacks and quiet
  // rows of claret roof tiles frame the views from the opposite side.
  for (const x of [5.13, 22.87]) {
    for (const z of [2.25, 18.32]) {
      box(g, 0.92, 1.254, 0.839, bisque, x, 20.45, z);
      for (const [v, w] of [
        [21.49, 1.069],
        [21.652, 0.918],
        [21.763, 0.699],
      ])
        box(g, w, 0.134, w, terra, x, v, z);
    }
  }
  for (const [x, z] of [
    [8, 7],
    [19.316, 10.72],
    [6.83, 14.29],
  ]) {
    box(g, 1.243, 1.196, 0.817, mat('brick'), x, 21.055, z, 1.724);
    box(g, 1.373, 0.188, 0.936, cream(), x, 22.218, z);
    for (const s of [-1, 1]) cyl(g, 0.194, 0.226, 0.323, mat('stucco', 0xc06545), x + s * 0.301, 22.349, z, 12);
  }
  shops(b);
}
function shops(b) {
  const { fixed: g, wall, iron, panes } = b;
  const trim = lead(),
    sand = painted(),
    baseboard = tile();
  const footer = mat('brick', 0xb68057);
  // Bookshop with its front doors thrown back, and an angled bank of
  // street-facing display windows below the apartments.
  const y = base;
  wall(5, 10.283, 23, 18.62, -0.089, y + 0.089, mat('parquet', 0xc09260), 1.621);
  wall(22.803, 10.285, 23, 18.62, y, 3.316, mat('brick', 0xab8061), 1.949);
  const blue = mat('sail', 0x30676c),
    ivory = mat('sail', 0xffeac0);
  const motif = lettering('ODD VOLUMES', '#194245', '#f1d788', 'B O O K S   &   B R O A D S I D E S');
  const shopGlass = flat(0xb8dce3, { transparent: true, opacity: 0.096, depthWrite: false, roughness: 0.46 });
  function front(g, cx, cz, w, rot, window = true) {
    const f = at(cx, y, cz, rot, g);
    const length = w - 0.121;
    const height = window ? 2.11 : 2.33;
    const left = window ? 0.557 : 0;
    const a = rot === 0;
    const block = (u, d, v, t) =>
      b.hit(cx - (a ? u : d), cz - (a ? d : u), cx + (a ? u : d), cz + (a ? d : u), v + t, v);
    for (const s of [-1, 1]) {
      box(f, 0.149, 3.342, 0.22, trim, s * (w / 2 - 0.038), 0, 0.002);
      box(f, 0.18, 0.27, 0.264, baseboard, s * (w / 2 - 0.038), 0, 0.001);
    }
    box(f, w + 0.013, 3.331 - left - height, 0.184, trim, 0, left + height, 0.006);
    block(w / 2, 0.106, y + left + height, 3.329 - left - height);
    if (window) {
      box(f, w, 0.532, 0.193, footer, 0, 0, 0.011, 1.082);
      box(f, w, 0.123, 0.341, baseboard, 0, 0.469, 0.041);
      const n = Math.max(2, Math.round(w / 1.204));
      for (let i = 0; i <= n; i++) {
        const x = (i / n - 0.5) * length;
        box(f, 0.042, 2.154, 0.12, sand, x, 0.559, 0.041);
        if (i === n) continue;
        for (const v of [2.209, 2.593]) box(f, length / n, 0.04, 0.141, sand, x + (length / n) * 0.5, v, 0.034);
        for (let j = 1; j < 4; j++) box(f, 0.024, 0.362, 0.06, sand, x + (length / n) * (j / 4), 2.24, 0.061);
      }
      box(f, w - 0.068, 2.069, 0.024, shopGlass, 0, 0.57, 0.019).castShadow = false;
      block(w * 0.5, 0.103, 0, 2.701);
      awning(f, 0, 2.918, 0.116, w - 0.075, 1.053, blue, ivory);
      if (a) b.ramp(cx - w / 2, cz + 0.116, cx + w / 2, cz + 1.168, 3.028, 2.481);
    } else {
      for (const s of [-1, 1]) {
        const di = s * (w / 2 - 0.038);
        b.hit(
          cx + (a ? di : 0) - 0.088,
          cz + (a ? 0 : di) - 0.088,
          cx + (a ? di : 0) + 0.088,
          cz + (a ? 0 : di) + 0.088,
          2.41,
          0,
        );
      }
      box(f, length, 0.361, 0.09, baseboard, 0, 2.363, 0.158);
      badge(f, 0, 2.547, 0.209, length * 0.923, 0.315, motif);
    }
    return f;
  }
  for (const [x, w, open] of [
    [7.74, 5.48],
    [11.493, 2.026, true],
    [15.023, 5.03],
    [20.269, 5.462],
  ])
    front(g, x, 18.525, w, 0, !open);
  front(g, 5.096, 12.324, 4.09, -PI / 2);
  front(g, 5.096, 15.319, 1.9, -PI / 2, false);
  front(g, 5.096, 17.446, 2.354, -PI / 2);
  const westface = at(5, 0, 6.145, -PI / 2, g);
  for (const x of [-1.9, 1.905]) {
    panes.casement(westface, x, 0.753, 2.687, 1.744, 6, painted(), 'triple');
    awning(westface, x, 2.773, 0.102, 3.434, 0.92, mat('linen', 0xbc6e48), ivory);
  }
  const shop = lettering('KITE & KEY', '#83392c', '#fceab7', 'R E P A I R S   ·   H A R D W A R E');
  badge(westface, 0.013, 3.096, 0.105, 3.052, 0.549, shop);
  const crown = at(4.966, 0, 10.269, -PI / 2, g);
  rod(crown, [0, 3.245, 0], [0, 3.245, 1.731], 0.028, iron, true);
  rod(crown, [0, 3.194, 1.479], [0, 2.819, 0.047], 0.027, iron);
  for (const z of [0.628, 1.348]) rod(crown, [0, 3.253, z], [0, 2.933, z], 0.016, b.gold);
  box(crown, 0.12, 0.889, 1.325, trim, 0, 2.078, 0.986);
  for (const s of [-1, 1])
    badge(
      crown,
      s * 0.065,
      2.518,
      0.98,
      1.261,
      0.836,
      lettering('ODD|VOLUMES', '#16585b', '#fbe8b9', 'B O O K S', true),
      s * PI * 0.5,
    );
  frontPier(b);
}
function frontPier(b) {
  const f = at(14, 0, south, 0, b.fixed);
  const plaque = placard(1024, 176, (g, w, h) => {
    g.fillStyle = '#16352f';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e2b567';
    g.lineWidth = 4;
    g.strokeRect(11, 11, w - 22, h - 22);
    serif(g, 'THE  LANTERNS', w / 2, h * 0.503, 121, w * 0.81, '#ffe3a3');
    for (const x of [62, w - 62]) {
      g.save();
      g.translate(x, h * 0.51);
      g.rotate(PI / 4);
      g.fillStyle = '#e8ab49';
      g.fillRect(-13, -13, 26, 26);
      g.restore();
    }
  });
  badge(f, -0.193, 3.176, 0.104, 4.288, 0.572, plaque);
}
