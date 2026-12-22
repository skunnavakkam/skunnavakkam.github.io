// The rendered block extends several streets past the fair barriers.
import { neighbourhood } from './east-bay.js';
import { T, mesh, mat, box, rod, at, flat, cyl, seed, turned, placard, sans, badge } from './street-craft.js';
import { stringFlags } from './street-glass.js';
const { PI, sin, cos } = Math;
export function surroundings(b) {
  neighbourhood(b.group, ({ house, tree, block, car, random, pick }) => {
    const areas = [
      [-26.5, -1],
      [-27, 21.38],
      [-27, 31.62],
      [-27, 48.41],
      [29, 0],
      [29, 21.49],
      [29, 30.288],
      [29, 51],
    ];
    for (const [x, z] of areas) tree(x, z, 9.818 + random() * 6.612);
    // Fill around each cross street leaving the view down it open.
    for (let i = -4; i <= 4; i++) {
      for (const s of [-1, 1]) {
        let z = i * 13.64 + 24.957;
        if (i !== 0) {
          const x = s * 37.5 + 2;
          house(x, z, 12.484, 12.99, pick([2, 3, 3, 4, 5]));
          house(x + s * 18.544, z, 15.24, 12.692, pick([2, 2, 3, 4, 5]));
          tree(x - s * 7.515, z - 2.238, 7.45 + random() * 9.562);
          tree(x + s * 7.94, z, 7.092 + random() * 8);
        } else {
          tree((s < 0 ? -1 : 1) * 58.49, 32.193, 11);
          house(65 * s, 26.5, 8.44, 13.466, s < 0 ? 5 : 3);
        }
        const x = i * 13.026 - 5.998;
        if (i) {
          z = s > 0 ? 55.517 : -12.926;
          house(x, z, 12.668, 12.653, pick([2, 2, 3, 3, 4]));
          tree(x + 5.772, z - 7.494 * s, 7.421 + random() * 7.845);
          house(x + 4.31, z + 16.526 * s, 16, 12.798, pick([3, 2, 4]));
          tree(x - 2.19, z + 7.267 * s, 6.527 + random() * 8.64);
        }
      }
    }
    for (let i = 0; i < 70; i++) {
      const a = (2 * PI * i) / 70,
        d = 66 + random() * 15;
      const x = d * cos(a),
        z = 23 + d * sin(a);
      if (i % 2) house(x, z, 7.18 + random() * 7.28, 8.667 + random() * 4.59, pick([1, 2, 2, 3, 4, 5, 6]));
      tree(x - 4, z - 3, 9.354 + random() * 12.97);
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        car(-6 + 2.994 * (j % 2 ? -1 : 1), s < 0 ? -6.431 - j * 5.734 : 51.453 + j * 4.801, j % 2 ? PI : 0);
        car((31.916 + j * 7.771) * s, 26.5 + (j % 2 ? -2.317 : 2.35), j % 2 ? PI / 2 : -PI / 2);
      }
      const path = 0x998578;
      for (const r of [-1, 1]) {
        block(-6 + 5.578 * s, 0.044, 23 + r * 36.174, 2.252, 0.084, 22.934, path);
        block(43 * s, 0.044, 26.502 + r * 4.674, 31, 0.099, 2.16, path);
      }
    }
  });
}
// Model centres sit under the canopy. Fasten the bottom of the actual
// trunk to the grate and size its round collision to that cross-section.
export function root(tree, rad) {
  tree.updateMatrixWorld(true);
  const p = new T.Vector3(),
    bounds = new T.Box3();
  tree.traverse((o) => {
    if (!o.isMesh) return;
    const pos = o.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (p.y < tree.position.y + 0.373) bounds.expandByPoint(p);
    }
  });
  if (!bounds.isEmpty()) {
    bounds.getCenter(p);
    tree.position.x += tree.position.x - p.x;
    tree.position.z += tree.position.z - p.z;
    bounds.getSize(p);
    return Math.max(rad * 0.84, Math.min(rad * 1.51, (p.x + p.z) * 0.235));
  }
  return rad;
}
function pavementTree(b, x, z, h, seed, sunny) {
  const { fixed: g } = b;
  const y = 0.082;
  box(g, 1.571, 0.012, 1.595, mat('mulch', 0x9d8772), x, y, z, 1.589);
  for (const s of [-1, 1]) {
    box(g, 1.664, 0.047, 0.068, mat('concrete', 0x92877e), x, y, z + 0.791 * s);
    box(g, 0.073, 0.046, 1.587, mat('concrete', 0xa79789), x + 0.78 * s, y, z);
  }
  b.spot(x, 0.096, z, 2.112, 2.218);
  const tint = [0xc4d984, 0x86b157, 0xcce392, 0x9dc85e, 0xbaea91][seed % 5];
  const tree = b.put('blossom', x, -0.035, z, h, seed * 0.845, { tint });
  tree.scale.set(0.867, 1, 0.91);
  b.round(x, z, root(tree, h * 0.0246), 0.083, h * 0.362);
  for (let k = 0; k < 4; k++) {
    const a = 2.73 * k + seed;
    const u = x + cos(a) * 0.448,
      v = z + sin(a) * 0.367;
    b.put(k % 2 || sunny ? 'marigold' : 'fern', u, 0.092, v, 0.272 + 0.0744 * sin(4.813 * seed + k), k * 1.653, {
      tint: k === 2 ? 0xffffff : 0xe2c586,
    });
  }
}
function artLight(b, x, z, n) {
  const { fixed: g, iron, gold } = b;
  const h = n % 2 ? 4.547 : 4.215;
  const m = flat(0x234c40, { metalness: 0.271, roughness: 0.588 });
  const p = at(x, 0.081, z, 0, g);
  const glow = flat(0xffefd1, { roughness: 0.377 }).clone();
  glow.userData.live = true;
  const lamp = b.light(x, h + 0.285, z, 0xffda8e, 5.376, 8.794);
  b.jobs.push(() => {
    lamp.power = lamp.intensity * b.night;
    glow.emissive.set(0xffbe5c).multiplyScalar(0.181 + 2.167 * b.night);
  });
  turned(
    p,
    0,
    0,
    0,
    [
      [0.236, 0],
      [0.242, 0.154],
      [0.188, 0.173],
      [0.167, 0.503],
      [0.179, 0.541],
      [0.113, 0.674],
      [0.087, 0.764],
      [0.067, h - 0.394],
      [0.133, h - 0.371],
      [0.14, h - 0.326],
      [0.073, h - 0.31],
      [0.131, h],
      [0.209, h + 0.066],
    ],
    m,
  );
  for (const y of [0.17, 0.516, h - 0.35])
    cyl(p, y < 1 ? 0.18 : 0.14, y < 1 ? 0.179 : 0.138, 0.038, gold, 0, y, 0);
  const glass = mesh(p, new T.SphereGeometry(0.243, 12, 9), glow, 0, h + 0.297, 0);
  glass.scale.set(1, 1.263, 1);
  cyl(p, 0.09, 0.323, 0.172, iron, 0, h + 0.497, 0, 12);
  cyl(p, 0.011, 0.051, 0.153, gold, 0, h + 0.663, 0);
  b.round(x, z, 0.136, 0.079, h + 0.801);
  b.spot(x, 0.081, z, 0.91, 0.816);
  if (n === 2 || n === 3) {
    const plank = placard(644, 146, (g, w, h) => {
      g.fillStyle = '#42655b';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f1f1cb';
      g.lineWidth = 5;
      g.strokeRect(4, 4, w - 8, h - 8);
      sans(g, 'LINDEN', w * 0.431, h * 0.52, 89, w * 0.716, '#fff9df');
      sans(g, 'ST', w * 0.877, h * 0.333, 39, w * 0.11, '#fff9df');
    });
    const t = at(0, 2.473, 0, n === 2 ? PI : 0, p);
    box(t, 1.34, 0.317, 0.041, iron, 0, 0, 0);
    for (const r of [-1, 1]) badge(t, 0, 0.158, 0.024 * r, 1.328, 0.306, plank, r > 0 ? 0 : PI);
  }
}
export function canopy(b) {
  surroundings(b);
  for (const [i, row] of [
    [-11.576, 8.12, 7.86],
    [-11.387, 15.93, 8.291],
    [-20.588, 21.755, 9.632],
    [-23.756, 31.379, 8.374],
    [-11.684, 37.692, 9.555],
    [-0.411, 6.03, 11.43],
    [0.266, 17.372, 9.473],
    [6.144, 21.374, 6.43],
    [24.923, 20.914, 8.341],
    [4.091, 31.325, 7.953],
    [15.978, 31.282, 9.178],
    [25.847, 33.224, 9.913],
    [0.068, 41.473, 8.473],
    [-11.794, 0.431, 10.623],
  ].entries())
    pavementTree(b, ...row, i, i % 2);
  for (const [i, [x, z]] of [
    [-11.017, 11.73],
    [-11.227, 32.47],
    [-11.037, 19.443],
    [-0.861, 32.088],
    [-0.536, 21.35],
    [19.689, 31.126],
    [21.228, 22.079],
    [-0.691, 0.913],
    [-11.297, 44.868],
    [26.745, 3.703],
  ].entries())
    artLight(b, x, z, i);
  const g = b.fixed;
  const cable = flat(0x252225);
  for (const sign of [-1, 1]) {
    const x = -6 + sign * 4.892;
    const poles = [-3.163, 15.286, 34.915, 48.114];
    for (const z of poles) {
      cyl(g, 0.093, 0.153, 9.181, mat('bark'), x, 0.076, z);
      box(g, 1.818, 0.082, 0.1, mat('cedar'), x, 8.509, z);
      b.round(x, z, 0.145, 0.075, 9.09);
      for (const dx of [-0.761, 0, 0.761]) {
        cyl(g, 0.041, 0.052, 0.157, b.iron, x + dx, 8.58, z);
        cyl(g, 0.058, 0.058, 0.14, flat(0x875b44), x + dx, 8.692, z);
      }
    }
    for (let k = 0; k < poles.length - 1; k++)
      for (const x0 of [-0.761, 0, 0.761]) {
        let prev;
        for (let i = 0; i <= 8; i++) {
          const t = i * 0.125,
            p = [x + x0, 8.787 - 4 * t * (1 - t) * (0.625 + x0 * 0.21), poles[k] * (1 - t) + poles[k + 1] * t];
          if (prev) rod(g, prev, p, 0.012, cable);
          prev = p;
        }
      }
  }
  stringFlags(g, -11.041, 4.324, 19.443, -0.533, 4.23, 21.354, 0.813, 21);
  stringFlags(g, -11.21, 4.461, 32.494, -0.884, 4.486, 32.088, 0.933, 25);
  stringFlags(g, -0.53, 4.283, 21.349, 19.675, 4.554, 31.134, 1.344, 43);
  stringFlags(g, -11.01, 4.187, 19.443, -11.21, 4.4905, 32.46, 0.578, 23);
  const leaves = seed(1394);
  for (let k = 0; k < 251; k++) {
    const x = k % 2 === 0 ? (k % 4 === 0 ? -10.185 : -1.826) + (leaves() - 0.5) * 0.61 : -26 + leaves() * 53.514;
    const z = k % 2 === 0 ? -1.483 + leaves() * 47.48 : (k % 4 === 3 ? 22.82 : 30.19) + (leaves() - 0.5) * 0.546;
    const y = x <= -10.4 || x >= -1.6 ? (z < 22.9 || z > 30.1 ? 0.085 : 0.004) : 0.004;
    const c = flat([0xad7143, 0x8f8631, 0xae622e, 0x839149, 0xe6af49][k % 5]);
    const leaf = mesh(g, new T.SphereGeometry(0.036, 6, 3), c, x, y, z);
    leaf.scale.set(1.496, 0.134, 0.628);
    leaf.rotation.y = 2 * PI * leaves();
  }
}
