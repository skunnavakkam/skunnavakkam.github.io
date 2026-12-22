import { THREE as T, box, flat, mat, cyl, solid, canvasTex, prop } from './engine.js';
import { staying } from './inn-stay.js';
import { mesh, rod, at, sign, turned, arc, cushion } from './details.js';
import { seatContact, localBoxes } from './scenery-contact.js';
import { floor, ceiling } from './inn-plan.js';
import { loop, sphere } from './events/stage.js';
const { PI, sin, cos } = Math;
const here = (g, x, z, yaw = 0, y = 0) => at(x, floor + y, z, yaw, g);
const seatTypes = new Set(['dining', 'lounge', 'swivel', 'armchair', 'settee', 'sofa3']);
function put(g, model, x, z, size, rot = 0, y = 0, settings = {}) {
  const seat = seatTypes.has(model);
  const item = prop(g, model, x, z, { size, rot, y: floor + y, collide: !seat, ...settings });
  if (seat) seatContact(item, size);
  return item;
}
function pot(g, p, x, z, h, plant = 'fern') {
  const radius = Math.min(0.242, h * 0.129 + 0.082);
  const r = h * 0.292 + 0.055;
  const m = plant === 'fern' ? p.red : p.cream;
  const a = here(g, x, z);
  cyl(a, radius, 0.713 * radius, r, m, 0, 0, 0, 18);
  cyl(a, 1.085 * radius, radius, 0.043, m, 0, r - 0.038, 0, 18);
  cyl(a, radius * 0.926, radius * 0.961, 0.013, mat('mulch'), 0, r, 0, 18);
  loop(a, radius, 0.003, p.gold, 0, r - 0.048, 0);
  solid(x - radius * 0.854, z - radius * 0.854, x + radius * 0.854, z + radius * 0.854, floor + r + 0.018, floor);
  const leaves = put(g, plant, x, z, h - r + 0.058, 0, r - 0.04, { collide: false });
  const s = plant === 'fern' ? 0.741 : plant === 'caladium' ? 0.544 : 1;
  leaves.scale.set(s, 1, s);
}
function colors(p) {
  p.rust = mat('wool', 0xaa4650);
  p.tide = mat('wool', 0x267e80);
  p.honey = mat('wool', 0xf5ba64);
  p.bed = mat('plaid', 0xeae6d1);
  p.wicker = mat('cane', 0xc48a43);
  p.emerald = mat('wool', 0x436c65);
  p.rose = mat('wool', 0xb36553);
  p.braid = mat('sail', 0xe5b979);
  p.felt = mat('sail', 0x2c4c4b);
  const ink = canvasTex(128, 128, (g) => {
    g.fillStyle = 'white';
    for (let r = 1; r < 26; r++) {
      g.globalAlpha = 0.135;
      g.fillRect(3 + r, 3 + r, 122 - 2 * r, 122 - 2 * r);
    }
  });
  p.shade = flat(0x241107, { map: ink, transparent: true, opacity: 0.318, depthWrite: false });
}
function shade(a, p, w, d, x = 0, z = 0, y = 0.009) {
  const shadow = mesh(a, new T.PlaneGeometry(w, d), p.shade, x, y, z);
  shadow.rotation.x = -PI / 2;
  shadow.castShadow = false;
}
function rug(g, p, x, z, w, d, yaw = 0, color = p.emerald) {
  const a = here(g, x, z, yaw);
  for (const [y, off, m] of [
    [0.001, 0, p.walnut],
    [0.002, 0.026, color],
    [0.003, 0.067, p.braid],
    [0.004, 0.094, color],
    [0.005, 0.13, p.braid],
    [0.006, 0.141, color],
  ]) {
    box(a, w - off, 0.0018, d - off, m, 0, y, 0, 0.856);
  }
  for (const k of [-1, 1])
    for (let i = 0; i < 2; i++) {
      box(a, w - 0.242, 0.0016, 0.018, p.braid, 0, 0.008, k * (d / 2 - 0.203 - 0.062 * i));
    }
  for (let x = -w / 2 + 0.073; x < w / 2; x += 0.033)
    for (const k of [-1, 1]) {
      if (w > 3 && x % 0.073 < 0.03) continue;
      box(a, 0.015, 0.004, 0.074, p.bed, x, 0.001, k * (d / 2 + 0.021));
    }
  for (let k of [-1, 1])
    for (let z = -d / 2 + 0.435; z < d / 2 - 0.38; z += 0.398) {
      box(a, 0.047, 0.002, 0.047, p.braid, k * (w / 2 - 0.175), 0.008, z).rotation.y = PI / 4;
    }
}
function bench(g, p, x, z, yaw, w = 1.44, d = 0.711, y = 0.742) {
  const a = here(g, x, z, yaw);
  const hit = localBoxes(x, floor, z, yaw);
  box(a, w, 0.066, d, p.oak, 0, y - 0.066, 0, 0.885);
  hit(0, 0, w, d, y, y - 0.066);
  for (const s of [-1, 1]) {
    box(a, w - 0.045, 0.069, 0.035, p.walnut, 0, y - 0.132, s * (d / 2 - 0.049));
    hit(0, s * (d / 2 - 0.049), w - 0.045, 0.035, y - 0.063, y - 0.132);
    for (const k of [-1, 1]) {
      const x = s * (w / 2 - 0.107),
        z = k * (d / 2 - 0.096);
      const m = p.walnut;
      turned(
        a,
        x,
        0,
        z,
        [
          [0.033, 0],
          [0.032, 0.049],
          [0.048, 0.083],
          [0.028, 0.129],
          [0.028, y - 0.224],
          [0.05, y - 0.193],
          [0.037, y - 0.16],
          [0.047, y - 0.072],
          [0.051, y - 0.051],
        ],
        m,
      );
      cyl(a, 0.042, 0.043, 0.015, p.gold, x, y - 0.151, z);
      hit(x, z, 0.085, 0.085, y - 0.059);
    }
  }
  shade(a, p, w + 0.341, d + 0.144, 0, 0, 0.012);
  return at(0, y, 0, 0, a);
}
function locker(g, p, x, z, yaw = 0, w = 1.641, h = 1.804, n = 4) {
  const a = here(g, x, z, yaw);
  const hit = localBoxes(x, floor, z, yaw);
  shade(a, p, w + 0.333, 1.12, 0, 0.029);
  box(a, w, 0.133, 0.582, p.walnut, 0, 0, 0);
  box(a, w, 0.044, 0.608, p.oak, 0, h - 0.063, 0);
  box(a, w - 0.035, 0.019, 0.612, p.gold, 0, h - 0.019, 0);
  box(a, w - 0.012, h - 0.197, 0.037, p.walnut, 0, 0.145, -0.239);
  for (const s of [-1, 0, 1]) {
    box(a, 0.054, h - 0.161, 0.524, p.oak, s * (w / 2 - 0.032), 0.126, 0);
    hit(s * (w / 2 - 0.032), 0, 0.054, 0.524, h);
  }
  hit(0, 0, w, 0.582, 0.133);
  hit(0, -0.239, w, 0.037, h);
  hit(0, 0, w, 0.608, h, h - 0.063);
  for (let i = 0; i < n; i++) {
    const y = 0.133 + ((h - 0.202) * i) / n;
    box(a, w, 0.036, 0.556, p.oak, 0, y, 0);
    hit(0, 0, w, 0.556, y + 0.036, y);
    for (let s of [-1, 1]) {
      const x = s * w * 0.246;
      if (i === 0 && s === -1) continue;
      const count = 2 + ((i + (s + 1) / 2) % 2);
      const color = [p.linen, p.rust, p.bed, p.tide, p.honey][(i + s + 1) % 5];
      for (let j = 0; j < count; j++) {
        const f = at(
          x + 0.014 * sin(i * 3 + j),
          y + 0.084 + 0.091 * j,
          0.034 * sin(j + 3 * i),
          0.042 * cos(j + i),
          a,
        );
        const tw = w * 0.397;
        cushion(f, 0, 0, 0, tw, 0.092, 0.459, j === 2 ? p.linen : color, 0.032);
        for (const r of [-1, 1]) box(f, 0.016, 0.062, 0.005, p.bed, r * (tw / 2 - 0.077), -0.034, 0.231);
      }
      hit(x, 0, w * 0.408, 0.501, y + 0.049 + 0.09 * count, y + 0.036);
    }
  }
}
function washBasket(g, p, x, z, r, h, color = p.linen) {
  const a = here(g, x, z);
  shade(a, p, r * 3.2, r * 3.2);
  turned(
    a,
    0,
    0,
    0,
    [
      [0, 0.009],
      [r * 0.81, 0.008],
      [r, h - 0.016],
      [r - 0.011, h],
      [r - 0.026, h],
      [r * 0.76, 0.047],
      [0, 0.047],
    ],
    p.wicker,
    22,
  );
  for (const h0 of [0.046, h - 0.047, h - 0.027, h - 0.011])
    loop(a, r * (0.81 + (0.19 * h0) / h), 0.013, p.oak, 0, h0, 0);
  for (let i = 0; i < 2; i++) {
    const k = i ? 1 : -1;
    arc(
      a,
      [
        [r * 0.9 * k, h - 0.028, -0.14],
        [r * 0.92 * k, h + 0.091, 0],
        [r * 0.9 * k, h - 0.028, 0.14],
      ],
      0.016,
      p.wicker,
    );
  }
  sphere(a, r * 0.72, color, 0, h - 0.047, 0.004, 17).scale.set(1.27, 0.71, 1.24);
  const over = box(a, r * 0.971, 0.218, 0.046, color, -0.029, h - 0.166, r + 0.009);
  over.rotation.x = -0.133;
  for (let j = 0; j < 2; j++) box(a, r * 0.947, 0.009, 0.059, p.rust, -0.026, h - 0.14 + j * 0.023, r + 0.019);
  solid(x - r * 0.82, z - r * 0.84, x + r * 0.82, z + r * 0.84, floor + h + r * 0.385, floor);
}
function linen(g, p) {
  locker(g, p, 1.426, 3.17, PI, 1.812);
  locker(g, p, 2.846, 3.172, PI, 0.966, 1.804);
  locker(g, p, 5.973, 1.865, -PI / 2, 1.383, 2.074);
  washBasket(g, p, 2.656, -1.616, 0.302, 0.49, p.bed);
  washBasket(g, p, 5.537, -1.377, 0.327, 0.588);
  washBasket(g, p, 5.613, -0.661, 0.261, 0.374, p.honey);
  rug(g, p, 3.934, 1.22, 1.292, 3.396);
  const a = bench(g, p, 1.358, -0.001, PI / 2, 1.69, 0.791, 0.751);
  for (let i = 0; i < 9; i++) {
    const t = at(-0.506, 0.026 + i * 0.049, 0.116, 0.163 * cos(i * 12.547 + 1.031), a);
    cushion(t, 0, 0, 0, 0.427, 0.052, 0.296, p.linen, 0.016);
    box(t, 0.332, 0.005, 0.009, [p.blue, p.canvas, p.honey][i % 3], 0, -0.006, 0.145);
  }
  const iron = at(0.328, 0.012, 0.021, 0.77, a);
  cushion(iron, 0, 0.015, 0, 0.264, 0.059, 0.154, p.iron, 0.026);
  cushion(iron, 0.009, 0.061, 0, 0.229, 0.062, 0.126, p.ink, 0.029);
  arc(
    iron,
    [
      [-0.089, 0.092, 0],
      [-0.068, 0.159, 0],
      [0.06, 0.159, 0],
      [0.084, 0.066, 0],
    ],
    0.016,
    p.ink,
  );
  put(g, 'vase', 0.568, -1.667, 0.464);
  put(g, 'dining', 1.351, 1.406, 0.867, 1, 0, { yaw: 0.257 });
  solid(1.301, 0.201, 1.636, 0.744, floor + 1.206, floor + 0.75);
  solid(1.278, -0.494, 1.466, -0.165, floor + 0.921, floor + 0.75);
  const pegs = here(g, 1.204, 1.211, PI / 2);
  for (const xx of [-0.826, 0.716]) {
    const rodX = xx - 0.23;
    rod(pegs, [rodX, 1.331, -1.017], [rodX, 1.808, 2.071], 0.0067, p.walnut);
    rod(pegs, [rodX, 1.797, 2.071], [rodX, ceiling - floor, 2.071], 0.0067, p.walnut);
    loop(pegs, 0.027, 0.006, p.gold, rodX, 1.797, 2.071).rotation.x = 0;
    cyl(pegs, 0.042, 0.042, 0.044, p.gold, rodX, ceiling - floor - 0.045, 2.071);
    rod(pegs, [rodX, 1.314, -1.006], [rodX, 1.356, -1.006], 0.023, p.gold);
    for (let j = 0; j < 5; j++) {
      if (xx > 0.6 && j > 1) continue;
      let z = -0.514 + j * 0.519,
        y = 1.408 + j * 0.081;
      box(pegs, 0.026, 0.393, 0.319, p.linen, rodX, y - 0.373, z).rotation.x = -0.116;
      box(pegs, 0.048, 0.094, 0.036, p.oak, rodX, y - 0.038, z - 0.094);
      box(pegs, 0.048, 0.094, 0.036, p.oak, rodX, y - 0.038, z + 0.094);
      if (j % 2 === 1) box(pegs, 0.03, 0.017, 0.296, p.rust, rodX, y - 0.341, z);
    }
  }
}
export function furnish(g, p) {
  colors(p);
  linen(g, p);
  stitch(g, p);
  kitchen(g, p);
  return staying(g, p, { put, shade, rug, bench, locker, washBasket, pot });
}
function stitch(g, p) {
  rug(g, p, 9.194, 0.444, 3.342, 4.65, PI * 0.5, p.rose);
  const a = bench(g, p, 9.786, -1.184, 0, 2.888, 0.931, 0.782);
  for (let j = 0; j < 5; j++) {
    const x = 0.43 + j * 0.171;
    const h = 0.182 + 0.05 * sin(x * 32.143);
    cyl(a, 0.071, 0.071, h, [p.rust, p.tide, p.linen, p.moss, p.honey][j], x, 0.016, -0.201, 16);
    for (let s of [0, h + 0.016]) cyl(a, 0.085, 0.085, 0.018, p.oak, x, s, -0.201);
    cyl(a, 0.029, 0.029, h + 0.045, p.walnut, x, 0, -0.201);
  }
  // Belt-driven stitcher and brass winding wheel.
  const m = at(-0.333, 0.016, 0.024, 0.013, a);
  cushion(m, 0, 0.018, 0, 0.642, 0.056, 0.28, p.ink, 0.019);
  cushion(m, 0.201, 0.192, 0, 0.162, 0.317, 0.182, p.ink, 0.033);
  cushion(m, -0.014, 0.347, 0, 0.607, 0.127, 0.172, p.ink, 0.047);
  box(m, 0.447, 0.017, 0.011, p.gold, 0.003, 0.363, 0.084);
  box(m, 0.416, 0.009, 0.012, p.gold, -0.024, 0.338, 0.086);
  cyl(m, 0.079, 0.079, 0.212, p.ink, -0.26, 0.198, 0, 9);
  cyl(m, 0.034, 0.034, 0.064, p.gold, -0.26, 0.136, 0);
  cyl(m, 0.005, 0.005, 0.096, p.iron, -0.26, 0.043, 0);
  loop(m, 0.146, 0.012, p.gold, 0.331, 0.329, 0).rotation.z = PI / 2;
  rod(m, [0.277, 0.329, 0], [0.378, 0.329, 0], 0.022, p.ink);
  for (let j = 0; j < 4; j++)
    rod(m, [0.331, 0.329, 0], [0.331, 0.329 + 0.14 * sin((j * PI) / 2), 0.14 * cos((j * PI) / 2)], 0.009, p.gold);
  const length = at(-0.572, 0.058, 0.194, -0.142, m);
  box(length, 0.315, 0.008, 0.51, p.rust, 0, 0, 0);
  box(length, 0.315, 0.412, 0.021, p.rust, 0, -0.404, 0.257).rotation.x = -0.023;
  solid(9.105, -1.342, 9.842, -1.021, floor + 1.211, floor + 0.782);
  solid(10.13, -1.472, 11.001, -1.258, floor + 1.064, floor + 0.781);
  put(g, 'dining', 9.763, -0.368, 0.943, 2);
  put(g, 'light', 8.713, -1.242, 0.39, 0, 0.782);
  locker(g, p, 11.948, 1.316, -PI / 2, 2.651, 1.795);
  washBasket(g, p, 10.711, 2.748, 0.318, 0.472, p.tide);
  put(g, 'settee', 7.982, 2.944, 0.884, 2);
  pot(g, p, 7.11, -1.594, 1.283, 'hazel');
  const n = bench(g, p, 7.135, 1.797, 0, 0.811, 0.517, 0.564);
  put(g, 'reading', 7.19, 1.76, 0.386, 0, 0.564);
  const b = at(0.05, 0.03, 0.024, 0.104, n);
  cyl(b, 0.102, 0.097, 0.071, p.canvas, 0, 0, 0, 18);
  cyl(b, 0.083, 0.088, 0.02, p.honey, 0, 0.065, 0);
}
function kitchen(g, p) {
  const a = here(g, 16.024, -1.727);
  for (let i = -2; i <= 2; i++) {
    const v = at(0.818 * i, 0, 0, 0, a);
    box(v, 0.794, 0.853, 0.806, p.pine, 0, 0, 0);
    box(v, 0.721, 0.63, 0.027, p.sky, 0, 0.112, 0.413);
    for (const x of [-0.337, 0.337]) box(v, 0.045, 0.694, 0.028, p.pine, x, 0.079, 0.428);
    for (const y of [0.079, 0.72]) box(v, 0.711, 0.048, 0.038, p.pine, 0, y, 0.428);
    rod(v, [-0.099, 0.68, 0.49], [0.099, 0.68, 0.49], 0.017, p.gold);
    for (const x of [-0.083, 0.083]) rod(v, [x, 0.68, 0.438], [x, 0.68, 0.49], 0.013, p.gold);
  }
  box(a, 4.159, 0.06, 0.928, p.oak, 0, 0.853, 0);
  solid(13.949, -2.187, 18.103, -1.278, floor + 0.913, floor);
  put(g, 'fridge', 13.283, -1.628, 1.884);
  put(g, 'kettle', 17.441, -1.666, 0.298, 2, 0.913);
  put(g, 'mug', 17.104, -1.569, 0.103, 3, 0.913);
  put(g, 'vase', 14.638, -1.719, 0.326, 1, 0.913);
  pot(g, p, 18.735, -1.435, 1.441, 'caladium');
  put(g, 'tea', 15.579, -1.483, 0.189, 2, 0.914);
  const r = bench(g, p, 15.802, 0.718, 0, 2.361, 1.206, 0.765);
  for (let x of [-0.702, 0.665]) {
    for (const z of [-0.98, 0.966]) {
      put(g, 'dining', 15.802 + x, 0.718 + z, 0.904, z > 0 ? 2 : 0);
      const tea = at(x, 0.003, 0.381 * Math.sign(z), 0, r);
      turned(
        tea,
        0,
        0,
        0,
        [
          [0, 0],
          [0.091, 0],
          [0.157, 0.018],
          [0.147, 0.023],
          [0.089, 0.007],
          [0, 0.008],
        ],
        p.cream,
        20,
      );
      box(tea, 0.095, 0.024, 0.134, p.bed, 0.012, 0.009, 0).rotation.y = 0.176;
      rod(tea, [0.187, 0.015, -0.07], [0.187, 0.015, 0.082], 0.008, p.iron);
      put(g, 'mug', 15.53 + x, 0.718 + 0.331 * Math.sign(z), 0.113, 0, 0.773);
    }
  }
  pot(g, p, 18.709, 2.847, 0.869);
  const shelf = here(g, 18.924, 0.693, -PI / 2);
  for (let h of [0.872, 1.384, 1.864]) {
    box(shelf, 2.1, 0.05, 0.371, p.oak, 0, h, 0);
    solid(18.73, -0.354, 19.128, 1.741, floor + h + 0.05, floor + h);
    for (let j = 0; j < 6; j++) {
      const x = -0.812 + j * 0.329,
        c = j % 3 === 0 ? p.canvas : j % 2 ? p.linen : p.blue;
      const height = 0.191 + 0.049 * sin(j * 77 + h * 14);
      cyl(shelf, 0.103, 0.101, height, c, x, h + 0.05, 0, 15);
      cyl(shelf, 0.108, 0.108, 0.018, p.gold, x, h + 0.05 + height, 0, 15);
      cyl(shelf, 0.03, 0.03, 0.023, p.oak, x, h + 0.07 + height, 0);
    }
    for (let s of [-1, 1]) rod(shelf, [s * 0.611, h, -0.109], [s * 0.611, h - 0.278, -0.377], 0.027, p.ink, true);
    solid(18.813, -0.217, 19.039, 1.625, floor + h + 0.31, floor + h);
  }
}
