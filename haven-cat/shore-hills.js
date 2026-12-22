import {
  T,
  at,
  flat,
  box,
  cyl,
  mesh,
  rod,
  arc,
  egg,
  iron,
  mat,
  beam,
  object,
  tau,
  dice,
  tint,
  once,
  shade,
  paint as coat,
  face,
} from './shore-art.js';
import { roof } from './shore-joinery.js';
import { sand } from './shore-coast.js';
const { sin, cos, PI, max, min } = Math;
const crowns = [0x394f32, 0x536038, 0x586937, 0x486046, 0x435940, 0x51674c];
function horizon(a) {
  const fixed = a.fixed;
  const atBay = at(94, 0, -52, -0.123, fixed);
  const paint = flat(0x454b4d),
    metal = flat(0x293b49);
  const cast = flat(0x887866);
  const lamps = flat(0xffab59, { emissive: 0xff8724, emissiveIntensity: 1.4 });
  box(atBay, 256, 0.356, 2.114, metal, 0, 4.467, 0);
  box(atBay, 256, 0.134, 2.12, cast, 0, 4.832, 0);
  for (const x of [-125, -109, -93, -77, -61, -48, -36, -15, 21, 44, 54, 62, 78, 94, 110, 126]) {
    box(atBay, 0.68, 4.37, 1.435, cast, x, 0.11, 0);
    box(atBay, 1.15, 0.449, 2.291, cast, x, 4.067, 0);
    box(atBay, 1.49, 1.983, 2.437, paint, x, 0, 0);
  }
  for (const x of [-15, 21]) {
    for (const sign of [-1, 1]) {
      beam(atBay, [x, 1, 1.05 * sign], [x, 13.36, 0.697 * sign], 0.301, 0.342, metal);
      egg(atBay, x, 13.45, sign * 0.707, 0.057, 0.057, 0.057, lamps, 5);
    }
    for (const y of [1, 4.36, 7.54, 10.3, 12.93]) box(atBay, 0.32, 0.344, 1.798, paint, x, y, 0);
    for (let k = 0; k < 2; k++)
      for (const s of [-1, 1])
        rod(atBay, [x, 7.76 + 2.7 * k, s * 0.683], [x, 10.312 + 2.7 * k, -s * 0.683], 0.051, metal, true);
  }
  for (const sign of [-1, 1]) {
    for (const [left, right, low, drop] of [
      [-41, -15, 5.1, 8.035],
      [-15, 21, 6.18, 6.955],
      [21, 47, 5.1, 8.035],
    ]) {
      const middle = left === -41 ? left : right === 47 ? right : (left + right) * 0.5;
      const span = left === -15 ? 18 : 26;
      const path = [];
      for (let j = 0; j <= 24; j++) {
        const x = left + ((right - left) * j) / 24,
          z = 0.813 * sign,
          y = low + drop * ((x - middle) / span) ** 2;
        path.push([x, y, z]);
        rod(atBay, [x, 4.966, z], [x, y, z], 0.019, paint, true);
      }
      arc(atBay, path, 0.083, metal, 26);
    }
  }
  // Buildings along the far shore blend into the game's painted skyline.
  const r = dice(21);
  const colors = ['#736a5c', '#525f66', '#5d5e61', '#988c76'];
  const faces = colors.map((colour, k) =>
    coat(
      'city/' + k,
      168,
      432,
      (c, w, h) => {
        c.fillStyle = colour;
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 21; j++) {
          c.fillStyle = '#ecdcbc44';
          c.fillRect(0, 14 + j * 20, w, 2);
          for (let i = 0; i < 7; i++) {
            c.fillStyle = r() < 0.38 ? '#d3eff455' : '#1a2f3c';
            c.fillRect(6 + i * 23, 5 + j * 20, 16, 8);
            c.fillStyle = '#23324277';
            c.fillRect(7 + i * 23, 5 + j * 20, 15, 2);
          }
        }
      },
      0.16,
    ),
  );
  box(fixed, 46, 1.626, 22, flat(0x586665), 26, -0.258, -66.04);
  const stone = flat(0x686860),
    tops = flat(0x897962);
  for (let i = 0; i < 20; i++) {
    const u = i * 2.088 + 5.889,
      v = -58.571 - 4.483 * r(),
      h = 1.24 + 3.374 * r();
    const x = 1.57 + 1.264 * r();
    const tower = at(u, 1.218, v, 0.893, fixed);
    box(tower, x, h, 1.944, flat([0x9c8f71, 0x647582, 0x818790][i % 3]), 0, 0, 0);
    box(tower, x + 0.097, 0.061, 2.022, tops, 0, h, 0.001);
    face(tower, 0, h * 0.496, 0.974, x - 0.006, h * 0.938, faces[i % 4]);
    face(tower, -x * 0.501, h * 0.496, 0, 1.971, h * 0.938, faces[i % 4], -PI * 0.5);
    if (i % 3) box(tower, 0.366, 0.216, 0.573, stone, -0.427, h + 0.062, 0.141);
    if (i % 6 === 2) {
      box(tower, 0.122, 0.633, 0.141, stone, -0.121, h, 0.132);
      cyl(tower, 0.017, 0.029, 0.981, metal, -0.121, h + 0.612, 0.132, 5);
    }
    if (i % 5 === 0) box(tower, 1.12, 0.887, 0.989, stone, 0.182, h + 0.049, 0.307);
  }
  for (let i = 0; i < 22; i++) {
    const g = at(6.441 + i * 1.896, 1.384, -54.643 - 0.8 * r(), 0.536, fixed);
    box(g, 2.191, 1.214, 1.567, flat([0xa48157, 0x936158, 0xe1bc8b][i % 3]), 0, 0, 0);
    roof(g, 0, 1.177, 0, 2.512, 1.899, 0.67, [0x964534, 0xb0523a, 0x395965][i % 3]);
    for (const y of [0.376, 0.968]) box(g, 1.77, 0.177, 0.073, metal, 0, y, 0.758);
  }
  for (let j = 0; j < 21; j++) {
    const u = 5.328 + j * 2.042;
    cyl(fixed, 0.076, 0.079, 1.484, stone, u, 0, -54.877, 6);
    box(fixed, 2.171, 0.087, 0.839, stone, u, 1.331, -54.931);
  }
  for (let j = 0; j < 13; j++) {
    const x = 12.381 + j * 3.023;
    const g = at(x, 0.711, -53.839, 0.104, fixed);
    box(g, 0.329, 0.379, 0.217, flat(0xefcc98), 0, 0.114, 0);
    rod(g, [0, 0.413, 0], [0, 1.451, 0], 0.022, iron());
  }
  const tether = (x, z, w) => {
    const p = at(x, 0.67, z, 0.22, fixed);
    box(p, w, 0.116, 0.346, stone, 0, 0.022, 0);
    for (const r of [-1, 1]) cyl(p, 0.091, 0.092, 1.276, stone, r * w * 0.487, -0.281, 0);
  };
  for (let j = 0; j < 8; j++) tether(4.59 + j * 6.793, -52.426, 6.813);
  const pier = at(168, 0, -39.93, -0.104, fixed);
  box(pier, 32.711, 1.36, 11.336, stone, 0, -0.229, 0);
  box(pier, 33.163, 0.213, 11.511, cast, 0, 1.109, 0);
  for (let k = 0; k < 19; k++) {
    const u = -14.387 + (k % 9) * 3.3,
      v = -3.955 + Math.floor(k / 9) * 1.424;
    box(pier, 3.173, 1.211, 1.172, [paint, cast, metal, tops][k % 4], u, 1.311, v);
  }
  for (let i = 0; i < 4; i++) {
    const x = 157 + i * 6;
    const g = at(x, 1, -37 + 0.601 * i, 0.76, fixed);
    for (const s of [-1, 1]) {
      beam(g, [s * 1.332, 0, 0], [s * 0.781, 5.04, 0], 0.22, 0.321, paint);
      beam(g, [0, 4.384, s * 3.42], [0, 7.04, 0], 0.18, 0.167, paint);
    }
    box(g, 2.145, 0.263, 6.87, paint, 0, 4.334, 0);
    box(g, 0.976, 0.896, 1.056, paint, 0, 3.596, -1.157);
    beam(g, [0, 4.54, 3.416], [0, 9.23, 6.185], 0.23, 0.214, paint);
  }
}
function crown(i) {
  return once('crown/' + i, () => {
    const seed = dice(i + 59);
    const geom = new T.IcosahedronGeometry(1, 1);
    const p = geom.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j);
      const n = 1 + sin(x * 31 + y * 8 + z * 23 + i) * 0.105 + 0.097 * cos(x * 13 - z * 7);
      p.setXYZ(j, x * n, y * n, z * n);
    }
    const uv = geom.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 2.5 + seed() * 0.001, uv.getY(j) * 1.7);
    geom.computeVertexNormals();
    return geom;
  });
}
export function cypress(a, x, z, h, tilt = 0.216, solid = true) {
  const y = sand(x, z) - 0.09;
  const g = a.fixed,
    m = mat('bark', 0x80634e);
  const c = dice(x * 7843 + z * 453);
  const root = at(x, y, z, (c() - 0.5) * 0.584, g);
  const w = h * 0.052;
  const path = [
    [0, 0, 0],
    [0.1 * h * tilt, 0.285 * h, 0.16],
    [0.42 * h * tilt, 0.535 * h, 0.046],
    [0.891 * h * tilt, 0.764 * h, -0.08],
  ];
  for (let i = 1; i < 4; i++) rod(root, path[i - 1], path[i], w * (1 - 0.16 * i), m);
  for (let i = 0; i < 12; i++) {
    const t = i * 2.4 + 0.86;
    const reach = (0.218 + 0.257 * c()) * h;
    const u = h * tilt + reach * cos(t),
      v = reach * sin(t),
      k = h * (0.63 + 0.267 * c());
    const start = path[(i % 2) + 1],
      elbow = [0.15 * h * tilt + u * 0.688, k * 0.86, v * 0.61];
    rod(root, start, elbow, h * (0.013 + c() * 0.009), m);
    rod(root, elbow, [u, k, v], h * 0.011, m);
    const b = mesh(root, crown(i % 5), mat('grass', crowns[i % 6]), u + 0.056 * h, k, v);
    b.scale.set(h * (0.182 + c() * 0.124), h * (0.068 + 0.081 * c()), h * (0.113 + 0.156 * c()));
    b.rotation.y = 0.279 * sin(i);
  }
  if (solid) a.pillar(x, z, w * 0.96, y + h * 0.53, y);
  shade(g, x, y + 0.106, z, h * 0.66, h * 0.51, 0.318);
}
export function palm(a, x, z, h, y = sand(x, z)) {
  const p = object(a.fixed, 'fan', x, y - 0.063, z, h, 0.446 * x);
  p.scale.set(1.38, 1, 1.38);
  a.pillar(x, z, 0.0341 * h, h + y, y - 0.101);
  shade(a.fixed, x, y + 0.004, z, h * 0.27, h * 0.23);
}
export function rock(a, x, z, w, d, h, options = {}) {
  const { base = -0.09, solid = true, tone = 0x747268, pieces = 8, rough = 0.14 } = options;
  const g = a.fixed;
  const seed = dice((x * 797 + z * 991 + h * 31) | 0);
  const geo = new T.CylinderGeometry(0.315, 0.537, h - base, pieces, 2, false, seed() * 0.31);
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getZ(i),
      y = p.getY(i);
    const q = 1 + rough * sin(23 * u + 19 * v);
    const b = rough * min(w, d, h - base) * cos(u * 21 + v * 7) * 0.558;
    p.setXYZ(i, u * w * q, y + b, v * d * q);
    uv.setXY(i, uv.getX(i) * min(3.64, w * 1.12), uv.getY(i) * min(2.7, d));
  }
  geo.computeVertexNormals();
  mesh(g, geo, mat('asphalt', tint(tone, 3.176)), x, (h + base) * 0.5, z);
  if (solid) {
    const c = a.block(x, z, w * 0.723, d * 0.721, h, base, 'rock');
    if (max(w, d) < min(w, d) * 1.38) Object.assign(c, { outer: (w + d) * 0.202, cx: (c.x1 + c.x2) * 0.5, cz: z });
  }
}
export function rushes(a, x, z, scale = 0.42, num = 7, y = sand(x, z), dry = false) {
  const g = a.fixed;
  const mats = (dry ? [0xb8965f, 0xceab6a, 0x8a7436] : [0x678057, 0x889643, 0x758347]).map((c) =>
    flat(c, { side: T.DoubleSide }),
  );
  const r = dice(x * 227 + z * 883);
  for (let i = 0; i < num; i++) {
    const angle = r() * tau;
    const u = x + 0.38 * scale * (r() - 0.5),
      v = z + 0.38 * scale * (r() - 0.5);
    const w = scale * (r() * 0.086 + 0.048);
    const r1 = w * sin(angle),
      r2 = w * cos(angle);
    const k = scale * (0.48 + 0.64 * r());
    const dx = k * (0.16 + 0.467 * cos(angle)),
      dz = k * 0.327 * sin(angle);
    const geom = new T.BufferGeometry();
    geom.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          u - r1,
          y - 0.05,
          v + r2,
          u + r1,
          y - 0.05,
          v - r2,
          u + 0.41 * dx - 0.71 * r1,
          y + 0.68 * k,
          v + 0.38 * dz + 0.71 * r2,
          u + 0.41 * dx + 0.71 * r1,
          y + 0.68 * k,
          v + 0.38 * dz - 0.71 * r2,
          u + dx,
          y + k,
          v + dz,
        ],
        3,
      ),
    );
    geom.setIndex([0, 1, 2, 2, 1, 3, 3, 4, 2]);
    geom.computeVertexNormals();
    mesh(g, geom, mats[i % 3]);
  }
}
function dunes(a) {
  const r = dice(4821);
  const g = a.fixed;
  for (let i = 0; i < 64; i++) {
    const x = -5 + r() * 168,
      z = 49.762 + r() * 3.593;
    rock(a, x, z, 2.2 + 3.4 * r(), 3.2 + 2.122 * r(), 3.5 + r() * 2.6, {
      solid: false,
      tone: [0xa08462, 0x908267, 0x8a7762][i % 3],
    });
  }
  for (let i = 0; i < 33; i++) {
    const x = i * 5.3 - 5 + r() * 2.7,
      z = 50.396 + r() * 5.143;
    if (i % 2 === 1) cypress(a, x, z, 4.5 + r() * 4, 0.19, false);
    else {
      const h = 2.6 + 2.33 * r();
      const p = at(x, 0, z, 0, g);
      box(p, 5.98, h, 4.391, mat('siding', [0xedcf92, 0x99aca3, 0xbb6753, 0xefe0b1][i % 4]), 0, 3.1, 0);
      roof(p, 0, 3.1 + h, 0, 6.34, 4.57, 1.425, [0x97432c, 0x435255, 0x733925][i % 3]);
      for (const u of [-1.674, 0, 1.674]) {
        box(p, 1.23, 1.39, 0.11, mat('stucco', 0xf6e8c4), u, 3.1 + h - 1.953, -2.227);
        box(p, 1.041, 1.227, 0.046, flat(0x425869), u, 3.1 + h - 1.89, -2.3);
        box(p, 1.127, 0.061, 0.064, mat('stucco', 0xf6e8c4), u, 3.1 + h - 1.311, -2.32);
      }
    }
  }
  for (let x = 0; x < 156; x += 1.4) {
    const z = (x > 73 && x < 81 ? 46.834 : 45.219) + 1.74 * r();
    object(g, 'leaves', x, sand(x, z) - 0.052, z, 0.71 + r() * 0.71, r() * tau);
    if (r() > 0.61) rushes(a, x, z - 0.38, 0.53 + r() * 0.35, 11, undefined, true);
  }
  for (const x of [0, 156]) {
    const s = x === 0 ? 1 : -1;
    for (let i = 0; i < 14; i++) {
      const v = 1.5 + i * 3.7;
      const u = x + s * (r() - 0.12) * 2.211;
      rock(a, u, v, 3.25 + 1.59 * r(), 4.52 + r() * 2.62, 1.55 + r() * 2 + v * 0.056, { tone: 0x827966 });
      if (v > 32) rushes(a, u + 1.35 * s, v, 0.77);
    }
    for (const z of [28, 34, 41]) cypress(a, x, z, 6.3 + 3 * r(), 0.138 * s, false);
  }
}
// From a balloon the roofs beyond Apricot Walk are visible on the
// inland side. These quiet streets have no contact with the play surface.
function highGround(a) {
  const r = dice(17533),
    g = a.fixed;
  const hill = [flat(0x7c825b), flat(0x758467), flat(0x637452), flat(0x95886b)];
  const colors = [flat(0x9d674e), flat(0xb09366), flat(0x3d5758), flat(0x835747)];
  const walls = [flat(0xcbb896), flat(0xcea470), flat(0xd2bfaa), flat(0x94a58b)];
  box(g, 209, 4.813, 61, hill[1], 78, -1.74, 78.121);
  for (let j = 0; j < 39; j++) {
    const x = -47 + j * 6.432;
    const z = 74 + 18 * r(),
      d = 23 + 29 * r();
    const dome = egg(g, x, 1.084, z, d, 7 + 14 * r(), 17 + 14 * r(), hill[j % 4], 10);
    dome.rotation.z = (r() - 0.5) * 0.162;
  }
  for (let j = 0; j < 48; j++) {
    const x = -27 + j * 4.512,
      z = 56.462 + 3.117 * r(),
      w = 3.441 + 1.331 * r(),
      h = 4.12 + 3.57 * r();
    const p = at(x, 0, z, 0.086 * (r() - 0.5), g);
    box(p, w, h, 4.001, walls[j % 4], 0, 1, 0);
    box(p, w + 0.292, 0.177, 4.201, colors[(j + 1) % 4], 0, h + 0.916, 0);
    box(p, w * 0.38, 0.841, 2.271, colors[(j + 1) % 4], 0, h + 1.049, 0);
    for (const s of [-1, 1]) box(p, 1.221, 1.417, 0.054, colors[2], s * w * 0.234, h - 0.851, -2.019);
    if (j % 2) {
      const y = 5 + 3 * r();
      cyl(g, 0.166, 0.466, y, colors[3], x, 1.642, z - 3.233, 7);
      egg(g, x, 1.544 + y, z - 3.241, 2.533, 1.816, 2.104, hill[2], 8);
    }
  }
  for (const [side, x] of [
    [-1, 1.116],
    [1, 154.633],
  ]) {
    for (let i = 0; i < 17; i++) {
      const v = 26 + i * 2.233;
      const width = 8 + 12 * r();
      egg(g, x + side * (width * 0.487 + 0.231), 0.412, v, width * 0.5, 2.718 + 4.15 * r(), 8.926, hill[i % 4], 9);
    }
  }
}
export function skyLine(a) {
  horizon(a);
  dunes(a);
  highGround(a);
}
