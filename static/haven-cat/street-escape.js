import { box, mat, flat, at, cyl, rod, badge, placard, serif } from './street-craft.js';
import { railing } from './street-glass.js';
import { levels, blockX } from './street-chart.js';
const { PI, abs, ceil } = Math;

// Viewed from Linden, alternate flights are one cat-length behind the
// ones going the other way. Both animals can walk all the way to the door.
export const backStair = { low: 12.251, high: 18.417, near: 20.245, far: 21.563, width: 1.233 };
const { low, high, near, far, width } = backStair,
  half = width / 2;
export function escape(b) {
  const { fixed: g, hit, iron, gold } = b;
  const supports = flat(0x273f40, { roughness: 0.57, metalness: 0.35 });
  const plate = mat('slate', 0x899395);
  const warm = flat(0x995133, { roughness: 0.62, metalness: 0.23 });

  const grate = (x, z, u, w, start, end, top = 0.904) => {
    const n = Math.ceil(Math.max(abs(x - u), abs(z - w)) / 0.37);
    for (let j = 0; j < n; j++) {
      const v = j / n,
        a = (j + 1) / n;
      const y = start + v * (end - start),
        h = start + a * (end - start);
      const c = hit(
        Math.min(x + (u - x) * v, x + (u - x) * a) - 0.014,
        Math.min(z + (w - z) * v, z + (w - z) * a) - 0.014,
        Math.max(x + (u - x) * v, x + (u - x) * a) + 0.014,
        Math.max(z + (w - z) * v, z + (w - z) * a) + 0.014,
        Math.max(y, h) + top,
        Math.min(y, h) - 0.039,
      );
      c.grate = true;
    }
  };
  function slab(x, u, z, w, y) {
    const cx = (x + u) * 0.5,
      cz = (z + w) * 0.5;
    box(g, u - x, 0.089, w - z, iron, cx, y - 0.131, cz);
    box(g, u - x, 0.057, w - z, plate, cx, y - 0.057, cz, 0.628);
    hit(x, z, u, w, y, y - 0.123);
    for (const s of [-1, 1]) {
      const vx = cx + s * (u - x - 0.143) * 0.5;
      box(g, 0.096, 0.167, w - z, supports, vx, y - 0.182, cz);
      rod(g, [vx, y - 0.911, 18.661], [vx, y - 0.146, cz + 0.362], 0.046, iron, true);
    }
  }
  function balustrade(x, z, u, v, y) {
    const span = Math.hypot(u - x, v - z);
    railing(at(x, y, z, Math.atan2(z - v, u - x), g), 0, span, 0, 0, 0.888, iron, true);
    rod(g, [x, y + 0.912, z], [u, y + 0.912, v], 0.029, warm, true);
    grate(x, z, u, v, y, y, 0.937);
  }
  function flight(x, u, z, lo, hi) {
    const n = ceil((hi - lo) / 0.1169);
    const dx = (u - x) / n,
      dy = (hi - lo) / n;
    for (let j = 0; j < n; j++) {
      const cx = x + dx * (j + 0.5),
        cy = lo + dy * (j + 1);
      const ww = abs(dx);
      box(g, ww - 0.002, 0.041, width, plate, cx, cy - 0.041, z, 0.557);
      box(
        g,
        0.023,
        0.052,
        width - 0.041,
        j === n - 1 || j === 0 ? gold : supports,
        cx - dx * 0.438,
        cy - 0.052,
        z,
      );
      for (const u of [-1, 1]) cyl(g, 0.009, 0.009, 0.004, iron, cx, cy, z + u * 0.496, 7);
      const c = hit(cx - ww * 0.502, z - half, cx + ww * 0.502, z + half, cy, cy - dy - 0.067);
      c.grade = { x: blockX + cx, z, a: dy / dx, b: 0 };
    }
    for (const s of [-1, 1]) {
      const zz = z + s * (half - 0.036);
      const at = (u, v) => [x + dx * n * u, lo + dy * n * u + v, zz];
      for (const [v, r, c] of [
        [-0.036, 0.068, supports],
        [0.131, 0.019, iron],
        [0.761, 0.015, iron],
        [0.928, 0.024, warm],
      ]) {
        rod(g, at(0, v), at(1, v), r, c, true);
      }
      for (let j = 0; j <= n; j++) {
        const post = j % 5 === 0 || j === n;
        rod(g, at(j / n, -0.044), at(j / n, 0.919), post ? 0.024 : 0.012, iron, true);
        if (post) rod(g, at(j / n, 0.747), at(j / n, 0.823), 0.029, warm);
      }
      grate(x, zz, u, zz, lo, hi, 0.942);
    }
  }
  for (const x of [low - 1.855, high + 1.855]) {
    for (const z of [19.26, 22.134]) {
      b.round(x, z, 0.071, 0.081, 18.03);
      box(g, 0.138, 18.026, 0.138, supports, x, 0.081, z);
      box(g, 0.233, 0.243, 0.248, iron, x, 0.081, z);
      for (const y of levels.slice(1)) box(g, 0.182, 0.419, 0.183, warm, x, y - 0.267, z);
    }
  }
  for (let i = 1; i < levels.length; i++) {
    const y = levels[i],
      x = i % 2 === 1 ? low : high,
      u = i % 2 === 1 ? high : low,
      z = i % 2 === 1 ? near : far;
    flight(x, u, z, levels[i - 1], y);
    const sign = i % 2 === 1 ? 1 : -1;
    const v = i === 6 ? 8.093 : u + sign * 1.899;
    const a = Math.min(u, v),
      c = Math.max(u, v);
    slab(a, c, 18.62, 22.167, y);
    balustrade(a, 22.136, c, 22.136, y);
    balustrade(v, 18.642, v, 22.136, y);
    balustrade(u, 18.647, u, near - half, y);
    const plaque = placard(128, 170, (g, w, h) => {
      g.fillStyle = '#153534';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#e5bb7d';
      g.lineWidth = 5;
      g.strokeRect(8, 8, w - 16, h - 16);
      serif(g, '' + i, w * 0.5, h * 0.465, 104, w * 0.71, '#ffdea2');
    });
    const postX = u + sign * 1.265;
    box(g, 0.342, 0.462, 0.055, iron, postX, y + 0.279, 22.161);
    badge(g, postX, y + 0.509, 22.193, 0.312, 0.427, plaque);
    badge(g, postX, y + 0.509, 22.129, 0.312, 0.427, plaque, PI);
    for (const z of [19.214, 22.15]) {
      for (const s of [-1, 1])
        box(g, 0.135, 0.199, 0.218, supports, u + sign * (s > 0 ? 1.783 : 0.023), y - 0.177, z);
    }
    // On the last landing the inner flight doesn't continue.
    if (i === 6) balustrade(u, near - half, u, far - half, y);
    if (i === 2 || i === 3 || i === 5 || i === 6) {
      b.pot(v - sign * 0.37, y, 18.989, 0.517, i === 6 ? 'marigold' : i === 2 ? 'fern' : 'aloe', i * 1.9);
    }
  }
  for (const s of [-1, 1]) {
    box(g, 0.066, 18.29, 0.081, iron, 10.342 + s * 0.08, 0.084, 18.754);
    for (const y of [3.54, 8.32, 13.977, 17.832]) box(g, 0.073, 0.076, 0.12, warm, 10.341 + s * 0.08, y, 18.755);
  }
  // One fragment of string in the mechanism outlasts the residents.
  const t = at(11.787, 0.079, 20.887, 0, g);
  cyl(t, 0.171, 0.19, 0.09, iron, 0, 0, 0);
  cyl(t, 0.065, 0.062, 0.77, supports, 0, 0.062, 0);
  box(t, 0.234, 0.23, 0.124, iron, 0, 0.597, 0);
  cyl(t, 0.088, 0.093, 0.061, gold, 0, 0.677, 0.084).rotation.x = PI * 0.5;
  b.round(11.787, 20.887, 0.128, 0.08, 0.833);
}
