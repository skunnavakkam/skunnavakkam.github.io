import { box, at, cyl, flat, mat, seed, badge, placard, sans } from './street-craft.js';
import { cameraHouse } from './street-eyes.js';
import { glasshouse } from './street-glass.js';
import { fair } from './street-fair.js';
import { traffic } from './street-motor.js';
import { canopy } from './street-canopy.js';
import { bindery } from './street-parcels.js';
import { flowerShop } from './street-blooms.js';
import { homes } from './street-houses.js';
import { bookshop } from './street-books.js';
import { sortingOffice } from './street-post.js';
import { cornerBakery } from './street-bakery.js';
import { escape } from './street-escape.js';
import { residence } from './street-flat.js';
import { tower } from './street-tower.js';
const { PI, abs, sin } = Math;

// The four corners have different paving. The outer barriers are set
// behind planters and the temporary detour across the shopping street.
function streets(b) {
  const { fixed: g, hit } = b;
  box(g, 138, 0.151, 132, mat('asphalt', 0x777778), 0, -0.151, 24, 1.95);
  const rand = seed(124);
  const stone = [0xcac5b9, 0xbab6ad, 0xc9bfb7, 0xbfb9ae, 0xcac4bb].map((c) => mat('concrete', c));
  const yellow = mat('concrete', 0xfcbe4d),
    white = mat('concrete', 0xf7f4e9);
  const red = mat('stucco', 0xb93f32),
    beige = mat('concrete', 0xf2e8db);
  for (const s of [-1, 1])
    for (const f of [-1, 1]) {
      const x0 = s < 0 ? -10.4 : -1.6,
        z0 = f < 0 ? 22.9 : 30.1;
      const x1 = s < 0 ? -27 : 29,
        z1 = f < 0 ? -3 : 48;
      const X = (x) => x0 + x * s,
        Z = (z) => z0 + f * z;
      const w = abs(x1 - x0),
        d = abs(z1 - z0);
      const nx = Math.ceil((w - 0.33) / 1.573),
        nz = Math.ceil((d - 0.33) / 1.67);
      const dx = (w - 0.329) / nx,
        dz = (d - 0.329) / nz;
      box(g, w, 0.101, d, mat('concrete', 0x625c56), X(w / 2), -0.042, Z(d / 2));
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const x = X(0.326 + (i + 0.5) * dx),
            z = Z(0.326 + (j + 0.5) * dz);
          if (
            (z > 38.18 && x > 3.6) ||
            (z > 34 && x < -13.41) ||
            (x > 5.39 && x < 22.76 && z < 18.441 && z > 2.39) ||
            (x < -13.44 && z > 10.32 && z < 19.15)
          )
            continue;
          box(g, dx - 0.009, 0.03, dz - 0.009, stone[Math.floor(rand() * stone.length)], x, 0.051, z, 1.44);
        }
      for (let j = 0; j < 2; j++) {
        const len = j ? w - 0.33 : d;
        const n = Math.round(len / 1.12);
        const dv = len / n;
        for (let k = 0; k < n; k++) {
          const a = (k + 0.5) * dv + (j ? 0.33 : 0);
          const stripe = k < 3 || k > n - 3 || (s < 0 && f > 0 && !j && a < 10);
          box(
            g,
            j ? dv - 0.006 : 0.325,
            0.147,
            j ? 0.325 : dv - 0.006,
            stripe ? red : beige,
            X(j ? a : 0.163),
            -0.066,
            Z(!j ? a : 0.163),
            0.9,
          );
        }
      }
      hit(x0, z0, x1, z1, 0.081, -0.16);
      // White crossing lines and a dotted, raised waiting pad.
      const plate = at(X(0.696), 0.081, Z(0.937), 0, g);
      box(plate, 0.63, 0.004, 1.41, yellow, 0, 0, 0);
      for (let u = 0; u < 7; u++)
        for (let v = 0; v < 16; v++)
          cyl(plate, 0.017, 0.021, 0.009, yellow, (u - 3) * 0.087, 0, (v - 7.5) * 0.086, 6);
      for (let j = 0; j < 6; j++)
        box(g, 0.479, 0.008, 1.442, white, -6 + s * (0.344 + j * 0.708), 0.0003, Z(1.015), 0.932);
      for (let j = 0; j < 5; j++)
        box(g, 1.616, 0.01, 0.443, white, X(1), 0.0007, 26.5 + f * (0.356 + j * 0.699), 0.892);
      for (let i = 0; i < 11; i++) {
        const z = Z(5.119 + 4.5 * i);
        box(g, 0.091, 0.009, 2.931, white, -6 + s * 2.902, 0, z);
        if (s > 0) box(g, 0.114, 0.009, 2.74, yellow, X(5.171 + 4.5 * i), 0, 26.5 + f * 0.136).rotation.y = PI / 2;
      }
      box(g, 0.091, 0.009, 40.3, yellow, -6 + s * 0.112, 0, Z(23.453));
      box(g, 41.21, 0.009, 0.099, yellow, X(23.992), 0, 26.5 + f * 0.113);
      // Cast iron grate.
      const drain = at(X(-0.283), 0.005, Z(3.109), 0, g);
      box(drain, 0.482, 0.004, 0.927, flat(0x27231e), 0, 0, 0);
      for (let u = 0; u < 17; u++) box(drain, 0.46, 0.007, 0.019, b.iron, 0, 0.004, (u - 8) * 0.054);
      for (const u of [-0.204, 0, 0.204]) box(drain, 0.047, 0.008, 0.934, b.iron, u, 0.007, 0);
    }
  for (const [x, z] of [
    [-6.492, 12.48],
    [-21.723, 25.288],
    [7.466, 27.948],
    [-7.835, 41.32],
  ]) {
    cyl(g, 0.377, 0.38, 0.008, b.iron, x, 0.002, z, 28);
    cyl(g, 0.34, 0.331, 0.008, mat('concrete', 0x686457), x, 0.01, z, 28);
    for (let j = -4; j <= 4; j++)
      box(g, 0.079 * Math.sqrt(58 - j * j * 2.5), 0.007, 0.017, b.iron, x, 0.018, z + j * 0.063);
  }
  // Keep the gutters draining past the contracting district as the
  // world recedes past the four barricades.
  for (const a of [
    [-27, -3, 29, -2],
    [-27, 47, 29, 48],
    [-27, -3, -26, 48],
    [28, -3, 29, 48],
  ]) {
    const wall = hit(...a, 36, -0.15);
    wall.hidden = true;
  }
}

function boundaries(b) {
  const { fixed: g, iron, hit, wood } = b;
  function edge(x, z, w, angle = 0, h = 2.186) {
    const y = 0.081;
    const f = at(x, y, z, angle, g);
    const horizontal = angle === 0;
    const c = horizontal
      ? hit(x - w / 2, z - 0.091, x + w / 2, z + 0.091, y + h)
      : hit(x - 0.091, z - w / 2, x + 0.091, z + w / 2, y + h);
    c.edge = true;
    const n = Math.ceil(w / 1.61);
    for (let k = 0; k < n; k++)
      box(
        f,
        w / n - 0.009,
        h - 0.116,
        0.095,
        mat('cedar', k % 2 ? 0x766556 : 0x88715f),
        -w / 2 + ((k + 0.5) * w) / n,
        0,
        0,
        1.27,
      );
    for (const v of [0.031, h - 0.373, h - 0.136]) box(f, w, 0.097, 0.149, wood, 0, v, 0, 1.732);
    for (let k = 0; k <= n; k++) {
      const u = w * (k / n - 0.5);
      box(f, 0.15, h, 0.157, wood, u, 0, 0);
      box(f, 0.18, 0.056, 0.179, iron, u, h - 0.039, 0);
    }
  }
  for (const z of [-1.91, 46.92]) {
    edge(-19.172, z, 13.655);
    edge(14.142, z, 27.68);
  }
  for (const x of [-25.917, 27.915]) {
    edge(x, 8.919, 21.96, PI / 2);
    edge(x, 40.287, 13.522, PI / 2);
  }
  const label = placard(512, 192, (g, w, h) => {
    g.fillStyle = '#ff9e31';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#482a16';
    g.lineWidth = 7;
    g.strokeRect(9, 9, w - 18, h - 18);
    sans(g, 'BLOCK CLOSED', 256, 74, 59, 446, '#311e10');
    sans(g, 'S T R E E T    F A I R', 256, 139, 27, 379, '#422211');
  });
  for (const [x, z, angle, w] of [
    [-6, -1.52, 0, 12.954],
    [-6, 46.511, PI, 12.954],
    [-25.512, 26.653, PI * 0.5, 13.825],
    [27.52, 26.612, -PI * 0.5, 13.78],
  ]) {
    const g = at(x, 0.009, z, angle, b.fixed);
    const n = 5;
    const orange = mat('rubber', 0xeb6c22);
    const grey = mat('siding', 0xfffbde);
    for (let j = 0; j < n; j++) {
      const a = at(w * ((j + 0.5) / n - 0.5), 0, 0, 0, g);
      for (const s of [-1, 1]) {
        const sx = s * (w / n / 2 - 0.309);
        box(a, 0.093, 0.18, 0.71, iron, sx, 0.019, 0);
        box(a, 0.066, 1.119, 0.075, iron, sx, 0.108, 0);
        if (j % 2 === 1) {
          cyl(
            a,
            0.078,
            0.078,
            0.127,
            flat(0xf79b2b, { emissive: 0xff8516, emissiveIntensity: 0.5 }),
            sx,
            1.212,
            0,
          );
          cyl(a, 0.097, 0.092, 0.075, iron, sx, 1.188, 0);
        }
      }
      for (const y of [0.34, 0.74, 0.98]) {
        box(a, w / n, 0.21, 0.057, grey, 0, y, 0);
        for (let k = -3; k <= 3; k++)
          box(a, 0.175, 0.235, 0.061, orange, k * 0.351, y - 0.01, 0).rotation.z = -0.49;
      }
      if (j === 2) {
        box(a, 1.19, 0.447, 0.044, iron, 0, 0.606, 0.036);
        badge(a, 0, 0.827, 0.061, 1.175, 0.441, label);
      }
    }
    // A waist-high metal screen closes the gaps beneath the bars.
    for (let j = 0; j < w / 0.125; j++) box(g, 0.018, 1.013, 0.014, iron, j * 0.125 - w / 2, 0.047, -0.069);
    box(g, w, 0.049, 0.048, iron, 0, 0.048, -0.066);
    if (sin(angle) ** 2 < 0.5) hit(x - w / 2, z - 0.089, x + w / 2, z + 0.089, 1.234);
    else hit(x - 0.09, z - w / 2, x + 0.09, z + w / 2, 1.234);
  }
}
export function avenue(b, ctx) {
  bindery(b);
  glasshouse(b);
  streets(b);
  boundaries(b);
  tower(b);
  bookshop(b);
  escape(b);
  cornerBakery(b);
  sortingOffice(b);
  homes(b);
  const tin = cameraHouse(b);
  tin.visible = false;
  b.jobs.push(() => {
    tin.visible = !!ctx.state.decisions.tinFound;
  });
  flowerShop(b);
  traffic(b);
  fair(b, ctx);
  residence(b, ctx);
  canopy(b);
}
