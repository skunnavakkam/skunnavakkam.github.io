import {
  T,
  box,
  mesh,
  at,
  flat,
  mat,
  cyl,
  turned,
  badge,
  placard,
  sans,
  serif,
  rod,
  seed,
} from './street-craft.js';
import { rainpipe, hip } from './street-roofs.js';
import { lettering } from './street-glass.js';
import { pitchRoof } from './shapes.js';
const { PI, abs, sin, cos } = Math;
const cream = () => mat('stucco', 0xffebc0);
const green = () => mat('siding', 0x6b8463);
const Y = 0.081;
const trim = () => mat('cedar', 0x53342a);
const redwood = () => mat('cedar', 0xbf8059);
export function gable(b, x, z, w, d, y, rise, wood, paint, shingle = true) {
  const g = b.fixed;
  function front(x, z, rot) {
    const t = at(x, y, z, rot, g);
    const pts = [-w / 2, 0, 0, w / 2, 0, 0, 0, rise, 0];
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    geom.setAttribute('uv', new T.Float32BufferAttribute([0, 0, w / 1.315, 0, w / 2.63, rise / 1.315], 2));
    geom.computeVertexNormals();
    const panel = wood.clone();
    panel.side = T.DoubleSide;
    const item = mesh(t, geom, panel);
    if (!shingle) item.castShadow = false;
    box(t, w + 0.224, 0.148, 0.176, paint, 0, -0.105, 0.067);
    const count = Math.floor(w * (shingle ? 0.89 : 1.28));
    for (let i = 1; i < count; i++) {
      const u = -w / 2 + (i * w) / count;
      const h = rise * (1 - (2 * abs(u)) / w);
      box(t, shingle ? 0.118 : 0.061, h, 0.07, paint, u, 0, 0.033);
    }
    if (shingle) {
      box(t, 0.163, rise + 0.382, 0.19, paint, 0, -0.342, 0.201);
      for (const s of [-1, 1]) {
        rod(t, [0, rise * 0.298, 0.137], [s * w * 0.226, rise * 0.527, 0.137], 0.072, paint, true);
        rod(t, [s * w * 0.397, -0.563, 0.107], [s * w * 0.282, -0.106, 0.107], 0.075, paint, true);
      }
    }
  }
  for (const s of [-1, 1]) {
    const f = at(x + s * w * 0.25, y + rise * 0.5, z, 0, g);
    const h = Math.hypot(w * 0.5, rise);
    f.rotation.z = -s * Math.atan2(rise, w * 0.5);
    const top = box(
      f,
      h + 0.176,
      shingle ? 0.086 : 0.012,
      d + 0.303,
      shingle ? mat('shingle', 0x795743) : wood,
      0,
      0,
      0,
      1.691,
    );
    if (!shingle) top.castShadow = false;
    for (const dz of [-1, 1])
      box(f, h + 0.171, shingle ? 0.173 : 0.069, 0.096, paint, 0, -0.059, dz * (d / 2 + 0.149));
    const n = Math.max(3, Math.round(d / 0.835));
    for (let i = 0; i <= n; i++)
      box(f, h, shingle ? 0.168 : 0.044, 0.079, paint, 0, shingle ? -0.142 : 0, -d * 0.5 + (d * i) / n);
    box(g, 0.162, 0.16, d + 0.184, paint, x + s * w * 0.497, y - 0.144, z);
  }
  for (const s of [-1, 1]) front(x, z + s * d * 0.5, s === 1 ? 0 : PI);
  box(g, 0.128, 0.114, d + 0.369, paint, x, y + rise - 0.054, z);
  pitchRoof(b.hit(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5, y + rise + 0.086, y - 0.126), y, false);
}
function bungalow(b) {
  const { fixed: g, wall, panes } = b;
  const ivory = cream(),
    sage = green(),
    timber = trim(),
    moss = mat('shingle', 0x783e30);
  const x = 7.253,
    w = 9.784,
    d = 6.998,
    z = 42.923;
  const front = 39.424;
  const stone = mat('sandstone', 0xb8ab85);
  const eaves = flat(0xf5dfb2);
  const deck = 0.512;
  wall(x - w / 2, front, x + w / 2, 46.417, Y, 0.561, stone, 1.07);
  wall(x - w / 2, front, x + w / 2, 46.413, deck, 4.974, sage, 1.745);
  wall(x - w * 0.5 - 0.113, front - 0.116, x + w * 0.5 + 0.11, 46.515, 3.426, 0.133, timber);
  gable(b, x, z, w + 1.134, d + 0.823, 5.47, 2.351, green(), ivory);
  // A bell on the porch where the old side trail used to cross.
  const door = at(x + 0.447, deck, front, PI, g);
  const doorColor = mat('siding', 0x924128);
  box(door, 1.513, 2.406, 0.096, ivory, 0, 0, 0.041);
  box(door, 1.238, 2.27, 0.109, doorColor, 0, 0, 0.092);
  for (const s of [-1, 1]) {
    box(door, 0.462, 0.843, 0.061, flat(0x693e30), s * 0.278, 0.19, 0.16);
    box(door, 0.385, 0.771, 0.065, doorColor, s * 0.278, 0.218, 0.167);
  }
  panes.glass(door, 0, 1.561, 0.155, 0.92, 0.784, 7);
  for (let j = -2; j <= 2; j++) box(door, 0.041, 0.806, 0.039, timber, j * 0.229, 1.16, 0.171);
  for (let j = -1; j <= 1; j++) box(door, 1, 0.039, 0.049, timber, 0, 1.543 + j * 0.379, 0.164);
  box(door, 0.108, 0.265, 0.059, b.gold, -0.483, 0.86, 0.168);
  mesh(door, new T.SphereGeometry(0.052, 10, 8), b.gold, -0.483, 0.981, 0.232);
  b.hit(x - 0.328, front - 0.211, x + 1.224, front, deck + 2.409, deck);
  const num = placard(320, 146, (g, w, h) => {
    g.fillStyle = '#224a40';
    g.fillRect(0, 0, w, h);
    serif(g, '18', 161, 76, 113, 233, '#fff2cb');
    g.lineWidth = 5;
    g.strokeStyle = '#c69960';
    g.strokeRect(9, 9, w - 18, h - 18);
  });
  badge(door, 0, 2.578, 0.096, 0.509, 0.23, num);
  for (const dx of [-2.432, 2.849]) {
    const face = at(x + dx, 0, front - 0.007, PI, g);
    panes.casement(face, 0, 1.29, 2.462, 1.421, dx < 0 ? 7 : 5, eaves, 'triple');
    box(face, 2.86, 0.196, 0.3, timber, 0, 1.023, 0.179);
    for (let i = -2; i <= 2; i++)
      b.put(
        i % 2 ? 'marigold' : 'fern',
        x + dx + i * 0.491,
        1.207,
        front - 0.227,
        0.379 + 0.062 * sin(dx + 3 * i),
        dx + i,
      );
  }
  const high = at(x, 0, front - 0.005, PI, g);
  for (const [i, dx] of [-3.456, -1.216, 1.216, 3.456].entries())
    panes.casement(high, dx, 3.847, 1.481, 1.129, i + 8, eaves);
  for (const s of [-1, 1]) {
    const side = at(x + s * w * 0.5, 0, z, (s * PI) / 2, g);
    for (const u of [-1.879, 1.741]) {
      panes.casement(side, u, 1.013, 1.843, 1.706, 1 + (s > 0 ? 1 : 3), ivory, 'triple');
      panes.casement(side, u, 3.916, 1.378, 1.14, 6, eaves, 'double');
    }
    for (const px of [-w / 2 + 0.155, w / 2 - 0.155])
      box(g, 0.155, 5.11, 0.134, timber, x + px, 0.454, z + s * d * 0.5);
  }
  const pv = at(x, 0, 37.961, 0, g);
  wall(2.824, 36.777, 11.709, 39.447, Y, deck - Y, mat('deck', 0xd39564), 1.81);
  for (let j = 0; j < 3; j++) {
    const u = 35.596 + j * 0.408;
    const a = 0.108 * (j + 1);
    wall(6.481, u, 8.881, u + 0.429, Y, a, redwood(), 1.49);
    box(g, 2.442, 0.034, 0.055, timber, 7.681, Y + a - 0.033, u);
  }
  gable(b, x, 37.887, 9.632, 3.64, 3.235, 1.234, green(), ivory);
  for (const xx of [3.228, 6.026, 9.236, 11.298]) {
    const side = xx < 5 || xx > 10;
    const z = 37.061;
    wall(xx - 0.264, z - 0.26, xx + 0.264, z + 0.26, deck, 0.756, stone, 0.824);
    box(g, 0.624, 0.083, 0.625, ivory, xx, 1.261, z);
    const m = mesh(g, new T.CylinderGeometry(0.173, 0.299, 1.817, 4), ivory, xx, 2.205, z);
    m.rotation.y = PI * 0.25;
    b.hit(xx - 0.166, z - 0.169, xx + 0.166, z + 0.169, 3.194, 1.323);
    box(g, 0.487, 0.155, 0.492, timber, xx, 3.082, z);
    if (side)
      for (let j = 1; j <= 2; j++)
        b.pot(xx, deck, 37.288 + 0.702 * j, j === 1 ? 0.645 : 0.388, j === 1 ? 'roses' : 'aloe');
  }
  for (const [a, c] of [
    [3.452, 5.852],
    [9.426, 11.101],
  ]) {
    const n = Math.round((c - a) / 0.197);
    for (let j = 1; j < n; j++) box(g, 0.079, 0.625, 0.096, eaves, a + ((c - a) * j) / n, 0.556, 37.07);
    wall(a, 37, c, 37.152, 1.179, 0.081, timber);
    b.hit(a, 37, c, 37.152, 1.188, deck);
  }
  b.seat('bench', 4.734, deck, 38.614, 0.796, 0);
  b.hit(3.957, 38.307, 5.521, 38.926, 0.962, deck);
  b.hit(3.957, 38.868, 5.521, 38.946, 1.306, 0.945);
  b.pot(9.691, deck, 38.737, 0.791, 'caladium');
  b.stack(6.519, deck, 38.508, 3, 0.218);
  b.daily(8.277, deck, 38.259, 1, -0.279, 2);
  b.put('pendant', 7.684, 2.435, 38.195, 0.762);
  b.light(7.684, 2.337, 38.237, 0xffc364, 2.686, 5.288);
  wall(2.168, 43.813, 3.451, 44.879, Y, 6.864, mat('brick'), 1.426);
  box(g, 1.461, 0.167, 1.281, timber, 2.811, 6.881, 44.337);
  for (let k = -1; k <= 1; k++) {
    cyl(g, 0.138, 0.17, 0.391, mat('stucco', 0xc57552), 2.811 + 0.327 * k, 6.913, 44.367);
    cyl(g, 0.166, 0.164, 0.09, mat('stucco', 0xc5644b), 2.811 + 0.327 * k, 7.251, 44.367);
  }
}
export function homes(b) {
  bungalow(b);
}
