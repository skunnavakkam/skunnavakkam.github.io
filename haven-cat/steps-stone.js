import { undercroft } from './steps-under.js';
import { bank, level, foot, run, rise, stairs, bend, glen, bridges, X } from './steps-chart.js';
import { flat, mat, box, cyl, at, rod, arc, random, panel, turned, tau } from './steps-kit.js';

const travel = { path: true };
const { sin, cos, PI, abs, min, max } = Math;
const seedA = 187491;
const meshColor = (key) =>
  ({
    rose: 0xe5b094,
    wood: 0xab8265,
    brick: 0xc37b5a,
    granite: 0xc3cac6,
  })[key];

// The stair cuts a trough in the terrace. The animal stands on each flat
// tread. On the curved flight the retaining beds follow the exact same arc.
function riseTo(b, s) {
  const { g, hit, wall, iron, dark, brass } = b;
  const [i, , w, kind] = s,
    y = level(i),
    z = foot(i),
    lead = bend(s, 0);
  const wood = kind === 'wood',
    pink = kind === 'rose';
  const plank = mat(wood ? 'deck' : kind === 'brick' ? 'brick' : 'concrete', meshColor(kind), { rough: 0.44 });
  const end = mat(wood ? 'cedar' : 'stucco', pink ? 0xc77d69 : wood ? 0x70513e : 0x939988, { rough: 0.7 });
  const bed = mat('mulch', 0x695844);
  const r = wood ? dark : iron;

  for (let n = 0; n < 25; n++) {
    const x = bend(s, n + 0.5),
      zz = z - (n + 0.5) * run,
      yy = y - 3 + (n + 1) * rise;
    const o = wall(x, yy - rise - 0.012, zz, w, rise + 0.012, run + 0.0019, plank, travel, wood ? 1.37 : 1.84);
    o.grade = { x: X + x, z: zz, a: 0, b: -rise / run };
    box(g, w + 0.003, 0.019, 0.027, wood ? dark : end, x, yy - 0.017, zz + run * 0.48);
    if (n % 5 === 4) {
      const v = x - w * 0.5 + 0.146;
      box(g, 0.093, 0.024, 0.009, brass, v, yy - 0.075, zz + run * 0.51);
    }
    for (const side of [-1, 1]) {
      const v = x + side * (w / 2 + 0.081),
        outer = lead + side * (w / 2 + 0.745),
        inside = v + 0.083 * side;
      const span = abs(outer - inside);
      box(g, span, 0.42, run + 0.002, bed, (outer + inside) / 2, yy - 0.14, zz);
      box(g, 0.165, 0.5, run + 0.002, end, v, yy - 0.135, zz);
      box(g, 0.201, 0.036, run + 0.01, plank, v, yy + 0.347, zz);
      hit((v + outer) / 2, zz, abs(v - outer) + 0.16, run + 0.004, yy - 1.36, yy + 0.382, { grate: true });
      if (n % 5 === 1 || n === 24) {
        const railX = x + side * (w * 0.5 + 0.025);
        rod(g, [railX, yy + 0.313, zz], [railX, yy + 0.879, zz], wood ? 0.041 : 0.023, r, wood);
        hit(railX, zz, 0.07, 0.07, yy + 0.32, yy + 0.913, { grate: true });
        cyl(g, 0.047, 0.036, 0.045, brass, railX, yy + 0.856, zz, 8);
      }
    }
  }
  for (const d of [-1, 1]) {
    const p = [0, 1.5, 6.5, 11.5, 16.5, 21.5, 24.5, 25.24].map((k) => [
      bend(s, k) + d * (w / 2 + 0.025),
      y - 3 + (k + 0.5) * rise + 0.891,
      z - k * run,
    ]);
    p[0][1] = p[1][1] - 0.13;
    arc(g, p, wood ? 0.048 : 0.032, wood ? mat('cedar', 0xb37346) : iron, 28);
    for (let n = 0; n < 7; n++) {
      const [a, h, l] = p[n],
        [j, t, q] = p[n + 1];
      hit((a + j) / 2, (l + q) / 2, 0.086 + abs(a - j), abs(l - q), h - 0.066, t + 0.053, { grate: true });
    }
    for (const k of [0, 25]) {
      const x = bend(s, k) + d * (w / 2 + 0.09),
        zz = z - k * run,
        yy = y - 3 + k * rise;
      wall(x, yy, zz, 0.262, 0.943, 0.243, end, { grate: true });
      box(g, 0.322, 0.068, 0.305, plank, x, yy + 0.943, zz);
      if (!k) {
        box(g, 0.109, 0.12, 0.112, b.light, x, yy + 1.02, zz);
        box(g, 0.172, 0.035, 0.17, r, x, yy + 1.14, zz);
        b.glow(x, yy + 1.07, zz + 0.24, 0.89, 2.38);
      }
    }
  }
}
const pathMetal = (b, x, y, z, w, d, dir = 1) => {
  const { g, iron } = b;
  box(g, w, 0.012, d, flat(0x1e2929), x, y + 0.004, z);
  for (let k = 0; k < 12; k++) {
    const a = (k - 5.5) / 12;
    box(
      g,
      dir ? w * 0.91 : w * 0.057,
      0.016,
      dir ? d * 0.057 : d * 0.91,
      iron,
      x + (dir ? 0 : a * w),
      y + 0.009,
      z + (dir ? a * d : 0),
    );
  }
};
function stairBank(b, i) {
  const { g, wall, tiles, rock } = b;
  const z = foot(i),
    y = level(i),
    n = i === 4 ? -4 : z - 10;
  const concrete = mat('concrete', [0, 0xb3896c, 0x9c997f, 0xabad9c, 0x9d998b][i], { rough: 0.48 });
  const gravel = mat(i === 2 ? 'mulch' : 'grass', i === 2 ? 0x99836d : 0x878f70, { rough: 0.61 });
  const seam = mat('stucco', 0x646867);
  function bank(a, k, v, q) {
    const w = v - a,
      d = q - k;
    if (w < 0.005 || d < 0.005) return;
    const x = (a + v) / 2,
      zz = (k + q) / 2;
    const lower = i === 1 && v === -glen && q === 38;
    if (lower) undercroft(b, a, k, v, q);
    const base = lower ? 2.927 : 0.014;
    wall(x, base, zz, w + 0.002, y - base, d + 0.002, rock, { ...travel, cast: false }, 1.87);
    // Offset only the finish. Stair noses and path finding share a clean edge.
    box(g, w, 0.095, d, gravel, x, y - 0.094, zz, 2.7).castShadow = false;
    if (k > z - 9.99 || i !== 4) {
      box(g, w, 0.16, 0.115, seam, x, y - 0.182, q - 0.042);
      box(g, w + 0.008, 0.063, 0.173, tiles, x, y - 0.063, q - 0.048);
    }
    if (q === z && w > 1.7) {
      for (let m = 0; m < Math.floor(w / 4); m++) {
        const xx = x + (m - (Math.floor(w / 4) - 1) * 0.5) * 4;
        box(g, 0.14, 1.39, 0.076, seam, xx, y - 1.44, q + 0.016);
      }
    }
  }
  function path(a, k, v, q, pa = concrete) {
    if (v <= a || q <= k) return;
    const w = v - a,
      d = q - k,
      x = (a + v) / 2,
      zz = (k + q) / 2;
    box(g, w, 0.054, d, pa, x, y - 0.05, zz, 1.73).castShadow = false;
    for (let t = 0; t < Math.floor(d / 1.44); t++) {
      box(g, w, 0.004, 0.011, seam, x, y + 0.003, q - (t + 1) * 1.428).castShadow = false;
    }
  }
  const all = stairs.filter((s) => s[0] === i);
  for (const d of [-1, 1]) {
    const sx = all.filter((s) => Math.sign(s[1]) === d),
      a = d === 1 ? glen : -27,
      v = d === 1 ? 27 : -glen;
    const split = z - 25 * run;
    bank(a, n, v, split);
    let l = a;
    for (const s of sx) {
      const x = s[1],
        w = s[2];
      const m = x - w * 0.5 - 0.745,
        r = x + w * 0.5 + 0.745;
      bank(l, split, m, z);
      riseTo(b, s);
      l = r;
    }
    bank(l, split, v, z);
    // Public landing, a side walk above the creek, a narrower path under
    // the eaves. Joints run the width of each poured slab.
    const k = min(...sx.map((s) => s[1] - s[2] * 0.5)),
      u = max(...sx.map((s) => s[1] + s[2] * 0.5));
    const left = d === 1 ? glen : k - 1.1,
      right = d === 1 ? u + 1.1 : -glen;
    const q = split - 0.025;
    path(left, q - 1.86, right, q);
    path(k, q, u, split + 0.002);
    for (let t = left + 0.628; t < right; t += 1.52)
      box(g, 0.013, 0.006, 1.85, seam, t, y + 0.004, q - 0.93).castShadow = false;
    const j = bridges[i - 1];
    const a1 = d === 1 ? glen : -glen - 1.837,
      v1 = a1 + 1.837;
    path(a1, q, v1, z - 0.09);
    path(a1, n + 0.06, v1, q - 1.86);
    if (j[1] > q + 1.4) {
      if (d === 1) path(v1, j[1] - 0.67, k - 0.739, j[1] + 0.67);
      else path(u + 0.739, j[1] - 0.67, a1, j[1] + 0.67);
    }
    pathMetal(b, (a1 + v1) / 2, y + 0.009, z - 0.496, 0.736, 0.21, 0);
    // Soil against the stairs. Keep the rails visible at kitten height.
    for (const s of sx) {
      for (const side of [-1, 1]) {
        for (let m = 0; m < 7; m++) {
          const j = m * 3.5 + 1.34;
          const x = bend(s, j) + side * (s[2] / 2 + 0.44);
          b.put(
            m % 3 === 0 ? 'fern' : 'leaves',
            x,
            y - 3 + 0.265 + j * rise,
            z - j * run,
            0.45 + 0.08 * sin(j * 3.77 + s[1]),
            m + 0.851,
          );
        }
      }
    }
    for (let j = 0; j < 3; j++) {
      const z2 = z - 0.34 - j * 3.26;
      box(g, 0.143, 2.98, 0.35, rock, d * (glen - 0.037), y - 2.993, z2);
    }
  }
}
function masonry(b) {
  const { g, rock, brass, tiles, iron } = b;
  const brick = mat('brick', 0x914c3b),
    green = mat('cedar', 0x436159);
  const sign = mat('concrete', 0xd9c0a7);
  for (const d of [-1, 1]) {
    const x = -12.3 + d * 3.661;
    b.wall(x, 0.24, 38.063, 0.696, 1.725, 0.58, rock);
    box(g, 0.841, 0.124, 0.716, sign, x, 1.917, 38.063);
    box(g, 0.823, 0.112, 0.698, brick, x, 1.97, 38.063);
    box(g, 0.764, 0.084, 0.635, sign, x, 2.082, 38.063);
    box(g, 0.596, 0.337, 0.021, green, x, 1.394, 38.362);
    panel(g, x, 1.563, 38.377, 0.578, 0.319, d < 0 ? 'ROSE' : 'STEPS', d < 0 ? 'PUBLIC PATH' : 'HILLSIDE');
    const p = at(x, 2.17, 38.063, 0, g);
    turned(
      p,
      0,
      0,
      0,
      [
        [0, 0],
        [0.163, 0],
        [0.14, 0.067],
        [0.08, 0.115],
        [0.113, 0.198],
        [0, 0.222],
      ],
      brass,
    );
    cyl(p, 0.169, 0.112, 0.255, b.light, 0, 0.214, 0, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8,
        u = cos(a),
        v = sin(a);
      rod(p, [u * 0.117, 0.216, v * 0.117], [u * 0.166, 0.487, v * 0.166], 0.012, iron);
    }
    cyl(p, 0.042, 0.228, 0.147, green, 0, 0.474, 0, 8);
    cyl(p, 0.015, 0.034, 0.09, brass, 0, 0.61, 0, 8);
    b.glow(x, 2.54, 38.45, 2.03, 4.6);
  }
  // Deep grate below the first flight. The second set of bars was cut
  // away years ago, leaving a narrow public entrance on the left.
  box(g, 5.58, 2.82, 0.191, rock, 0, 0.14, 37.96);
  box(g, 5.51, 0.326, 0.442, tiles, 0, 2.914, 37.839);
  box(g, 3.46, 1.27, 0.045, flat(0x0c1d25), 0, 0.198, 38.084);
  b.hit(0, 37.94, 5.434, 0.177, 0.132, 3.24);
  for (let m = -8; m <= 8; m++) {
    if (m === -6 || m === -5) continue;
    box(g, 0.062, 1.296, 0.056, iron, m * 0.2, 0.2, 38.135);
  }
  for (const y of [0.235, 1.401]) box(g, 3.46, 0.091, 0.102, iron, 0, y, 38.147);
  for (let m = 0; m < 13; m++) {
    const a = (Math.PI * (m + 0.5)) / 13,
      xx = 1.84 * cos(a),
      yy = 1.407 + 1.24 * sin(a);
    box(g, 0.404, 0.193, 0.21, brick, xx, yy - 0.095, 38.128).rotation.z = a - PI / 2;
  }
  // Mesh in the half-round fanlight.
  for (let n = 0; n < 17; n++) {
    const a = (PI * (n + 0.5)) / 17;
    rod(g, [0, 1.41, 38.162], [1.79 * cos(a), 1.41 + 1.21 * sin(a), 38.162], 0.024, iron, true);
  }
}
function lowStreet(b) {
  const { g, tiles, iron, wall, hit } = b;
  const asph = mat('asphalt', 0x737881, { rough: 0.38 });
  wall(0, 0, 43.96, 54, 0.143, 3.36, asph, travel, 3.23);
  wall(0, 0, 40.14, 54, 0.24, 4.286, tiles, travel, 1.72);
  wall(0, 0, 46.56, 54, 0.24, 1.876, tiles, travel, 1.72);
  for (const z of [42.224, 45.69]) {
    box(g, 54, 0.099, 0.117, mat('concrete', 0xc3bfaa), 0, 0.143, z);
    for (let x = -26.29; x < 27; x += 1.453) {
      const d = z < 43 ? 4.12 : 1.79;
      box(g, 0.015, 0.006, d, flat(0x575a58), x, 0.237, z + ((z < 43 ? -1 : 1) * d) / 2);
    }
  }
  const cream = flat(0xf2dec2);
  for (let i = 0; i < 6; i++) {
    box(g, 2.93, 0.004, 0.259, cream, -12.33, 0.144, 42.73 + 0.492 * i).castShadow = false;
  }
  for (let x = -26; x < 27; x += 4.82)
    if (x < -15 || x > -10) box(g, 1.611, 0.003, 0.061, flat(0xc6a766), x, 0.144, 43.97).castShadow = false;
  for (const x of [-21, -8, -2.41, 2.41, 10, 17.84, 25]) pathMetal(b, x, 0.146, 42.525, 0.532, 0.324, 0);
  box(g, 0.93, 0.008, 3.617, iron, 0, 0.24, 40.271);
  for (let i = 0; i < 29; i++) box(g, 0.949, 0.01, 0.037, flat(0x485454), 0, 0.249, 38.553 + i * 0.12);
  for (const x of [-26.83, 26.83]) {
    for (let z = 38; z < 47.5; z += 1.32) cyl(g, 0.081, 0.082, 1.19, iron, x, 0.16, z);
    for (const h of [0.43, 0.926, 1.229]) box(g, 0.033, 0.052, 9.45, iron, x, h, 42.72);
  }
  for (let k = 0; k <= 38; k++) {
    const x = -26.6 + k * 1.4;
    box(g, 0.095, 1.27, 0.098, iron, x, 0.24, 47.321);
    for (let j = 1; j < 6 && k < 38; j++) box(g, 0.021, 1.048, 0.042, iron, x + 0.234 * j, 0.344, 47.321);
  }
  for (const y of [0.294, 1.337]) box(g, 54, 0.072, 0.1, iron, 0, y, 47.32);
  for (const d of [-1, 1]) hit(26.91 * d, 21.692, 0.281, 51.875, 0, 42, { grate: true, edge: true });
  hit(0, -4, 54, 0.241, 0, 42, { grate: true, edge: true });
  hit(0, 47.399, 54, 0.194, 0, 42, { grate: true, edge: true });
}
// The ravine stays playable. Each pool has a run of low toe-holds on
// its quieter bank. The spillway, a storey down, has the same dimensions.
export function ledge(i) {
  return {
    x: i % 2 ? -glen + 0.465 : glen - 0.465,
    z: [0, 36.87, 22.298, 12.384, 7.63][i],
    start: level(i) - 2.118,
  };
}
export function waterline(z, high = false) {
  return level(bank(z)) - 2.38 + (high ? 0.18 : 0);
}
function returns(b) {
  const { g, rock, iron } = b;
  const dice = random(seedA);
  for (let i = 1; i < 5; i++) {
    const y = level(i),
      z = foot(i),
      k = i === 4 ? -4 : z - 10;
    b.wall(0, 0, (z + k) / 2, glen * 2, y - 2.752, z - k + 0.004, rock);
    const { x, z: q, start } = ledge(i);
    const h = (y - start) / 19,
      v = 0.199;
    for (let m = 0; m < 20; m++) {
      const yy = start + h * m,
        zz = q - v * m;
      const step = b.wall(x, y - 2.626, zz, 0.916, yy - y + 2.626, v + 0.003, rock, { refuge: true });
      step.grade = { x: X + x, z: zz, a: 0, b: -h / v };
      box(g, 0.921, 0.037, v + 0.005, mat('concrete', 0xaeac94), x, yy - 0.035, zz);
    }
    arc(
      g,
      [
        [x, start + 0.13, q + 0.3],
        [x, start + 0.325, q],
        [x, start + 0.213, q - 0.21],
      ],
      0.028,
      iron,
    );
    for (let j = 0; j < 6; j++) {
      const dx = Math.sign(x) * (2.08 + dice() * 0.41);
      cyl(g, 0.18, 0.573, 0.512, rock, -dx, y - 2.69, z - 0.99 - j * 1.59, 7);
    }
    // The boulder courses give the banks irregular silhouettes in profile.
    for (const d of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const zz = z - 0.677 - j * 1.139;
        if (d * x > 0 && zz > q - 4.21 && zz < q + 0.36) continue;
        const m = 1.27 + dice() * 0.66;
        cyl(g, 0.42, 0.65, m, rock, d * 2.923, y - 2.69, zz, 6).rotation.y = dice() * 3;
      }
  }
}
function turnstile(b, x, z, d) {
  const { iron, brass, dark } = b;
  const west = d < 0;
  b.live(
    (g) => {
      for (let j = -6; j <= 6; j++) {
        const q = 0.143 * j;
        const gate = j === -1 || j === 0 || j === 1 ? 0.206 : 0;
        box(g, 0.042, 1.795 - gate, 0.031, iron, x, 12.249 + gate, z + q);
      }
      for (const yy of [12.467, 12.922, 13.826]) box(g, 0.081, 0.095, 1.98, dark, x, yy, z);
      for (const dir of [-1, 1]) {
        rod(g, [x, 12.505, z], [x, 13.811, z + dir * 0.909], 0.024, iron);
        box(g, 0.119, 0.141, 0.095, brass, x, 12.454, z + dir * 0.29);
      }
      b.hit(x, z, 0.087, 1.992, 12.445, 14.09, { door: true });
      for (const q of [-0.621, 0.621]) b.hit(x, z + q, 0.087, 0.747, 12.236, 12.449, { door: true });
    },
    (s) => !s[west ? 'west' : 'east'],
    west ? 'west' : 'east',
  );
}
function crossing(b, i, z, w) {
  const { g, iron, brass, rock, dark, tiles, hit } = b;
  const y = level(i),
    a = glen;
  const under = mat('cedar', 0x7c503a);
  const surface = mat('deck', i === 2 ? 0xb25336 : 0x906648, { rough: 0.44 });
  const rail = i === 1 ? mat('stucco', 0xcc8467) : i === 2 ? mat('cedar', 0xa24731) : iron;
  function stretch(o, k, j, wid, post, walk = true) {
    const mid = (k + j) / 2,
      span = j - k;
    if (i === 1) {
      box(o, span, 0.255, wid, tiles, mid, y - 0.254, z);
      box(o, span, 0.145, wid, rock, mid, y - 0.399, z);
    } else {
      const n = Math.ceil(span / 0.219);
      for (let m = 0; m < n; m++)
        box(o, span / n - 0.009, 0.111, wid, surface, k + ((m + 0.5) * span) / n, y - 0.111, z, 1.46);
      for (const d of [-1, 1]) box(o, span, 0.159, 0.124, under, mid, y - 0.26, z + wid * 0.37 * d);
    }
    hit(mid, z, span + 0.012, wid, y - (i === 1 ? 0.4 : 0.211), y, walk ? travel : {});
    if (post)
      for (const d of [-1, 1]) {
        const q = z + d * (wid / 2 - 0.068);
        const n = Math.ceil(span / 1.27);
        for (let m = 0; m <= n; m++) {
          const x = k + 0.097 + ((span - 0.194) * m) / n;
          box(o, 0.116, 1.023, 0.122, rail, x, y, q);
          box(o, 0.159, 0.062, 0.165, brass, x, y + 1.005, q);
        }
        box(o, span, 0.088, 0.119, rail, mid, y + 0.913, q);
        if (i === 1) {
          box(o, span, 0.633, 0.146, rail, mid, y, q);
          box(o, span, 0.056, 0.173, tiles, mid, y + 0.621, q);
        } else {
          for (let m = 0; m < n; m++)
            for (const s of [-1, 1])
              rod(
                o,
                [k + 0.097 + ((span - 0.194) * m) / n, y + 0.09, q],
                [k + 0.097 + ((span - 0.194) * (m + 1)) / n, y + 0.765, q + 0.017 * s],
                0.021,
                iron,
              );
        }
        hit(mid, q, span, 0.142, y, y + 1.065, { grate: true });
      }
  }
  if (i === 1) {
    stretch(g, -a, a, w, true);
    for (const d of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const s = 0.236 * j,
          x = d * (a - s / 2);
        box(g, s + 0.02, 0.161, w, rock, x, y - 0.47 - 0.156 * (7 - j), z);
      }
  } else if (i === 2) {
    b.live(
      (o) => stretch(o, -a, a, w, true),
      (s) => !s.broken,
      'red',
    );
    b.live(
      (o) => {
        for (const d of [-1, 1]) {
          for (let j = 0; j < 4; j++) {
            const x = d * (a - 0.112 - 0.221 * j),
              yy = y - 0.058 - 0.152 * j;
            box(o, 0.238, 0.086, w, surface, x, yy - 0.065, z).rotation.z = d * 0.532;
          }
          arc(
            o,
            [
              [d * 2.682, y + 0.872, z + d * 0.654],
              [d * 2.49, y + 0.21, z + d * 0.449],
              [d * 1.722, y - 0.673, z + d * 0.57],
              [d * 1.182, y - 1.71, z + 0.171],
            ],
            0.024,
            dark,
          );
          box(o, 0.094, 0.921, 0.115, rail, d * 2.655, y, z - d * 0.671);
        }
      },
      (s) => s.broken,
      'wreck',
    );
  } else if (i === 3) {
    stretch(g, -a, -1.66, w, false);
    stretch(g, 1.66, a, w, false);
    b.live(
      (o) => {
        stretch(o, -1.66, 1.66, 0.811, false);
        for (const d of [-1, 1])
          rod(o, [-1.75, y + 0.029, z + 0.355 * d], [1.75, y + 0.029, z + 0.355 * d], 0.043, dark);
      },
      (s) => s.spar,
      'spar',
    );
  } else {
    stretch(g, -a, a, w, true);
    for (const d of [-1, 1]) {
      const q = z + d * (w / 2 - 0.06);
      for (let j = -2; j <= 2; j++) {
        const x = 1.286 * j;
        box(g, 0.12, 2.4, 0.12, dark, x, y, q);
        rod(g, [x, y + 2.309, q], [x, y + 2.863, z], 0.068, under, true);
        if (j) {
          const u = x * 0.858;
          box(g, 0.106, 0.285, 0.114, b.light, u, y + 1.635, q);
          box(g, 0.164, 0.051, 0.163, brass, u, y + 1.928, q);
        }
      }
      const k = box(g, a * 2 + 0.531, 0.118, 1.438, mat('shingle', 0x4b5a5d), 0, y + 2.427, z + d * 0.583);
      k.rotation.x = d * 0.485;
    }
    b.cover(-2.819, z - 1.215, 2.819, z + 1.215, y + 2.78);
    hit(0, z, 5.74, 2.486, y + 2.191, y + 2.935);
    for (const d of [-1, 1]) {
      turnstile(b, d * 2.499, z, d);
      b.glow(d * 2.422, y + 1.71, z, 2.35, 4.2);
    }
  }
}
export function steps(b) {
  lowStreet(b);
  for (let i = 1; i < 5; i++) stairBank(b, i);
  masonry(b);
  returns(b);
  for (const p of bridges) crossing(b, ...p);
}
