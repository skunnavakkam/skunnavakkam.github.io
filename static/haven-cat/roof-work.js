// All coordinates use the existing measured building footprints. Scaffold
// joints, railings, landings and treads share their edges with the contacts.
import { box, cyl, flat, mat, solid } from './engine.js';
import { rod, arc } from './details.js';
const { hypot, PI, ceil } = Math;

export function shop(g) {
  const iron = flat(0x243337, { metalness: 0.38, roughness: 0.58 }),
    zinc = flat(0x7f9598, { metalness: 0.41, roughness: 0.44 }),
    rust = flat(0x9e4929, { metalness: 0.3, roughness: 0.53 }),
    brass = flat(0xe6a14a, { metalness: 0.37, roughness: 0.36 }),
    white = flat(0xfce4bd, { roughness: 0.6 }),
    cord = mat('cane', 0xe7c282);
  const plank = [mat('cedar', 0x9ba992), mat('cedar', 0xb1c8b8), mat('cedar', 0xbdc7b1)];
  const post = (x, z, y, h, r = 0.039, m = zinc) => {
    cyl(g, r, r, h, m, x, y, z, 10);
    for (const v of [0, h - 0.056]) cyl(g, r * 1.28, r * 1.28, 0.056, iron, x, y + v, z, 10);
    if (h > 0.159) solid(x - r, z - r, x + r, z + r, y + h, y);
  };
  const pad = (x1, z1, x2, z2, y, alongX = true, base = 0.078) => {
    const w = x2 - x1,
      d = z2 - z1,
      cx = (x1 + x2) / 2,
      cz = (z1 + z2) / 2;
    const n = ceil((alongX ? d : w) / 0.223);
    box(g, w, 0.027, d, iron, cx, y - base, cz);
    for (let i = 0; i < n; i++) {
      const x = alongX ? cx : x1 + ((i + 0.5) * w) / n,
        z = alongX ? z1 + ((i + 0.5) * d) / n : cz;
      box(
        g,
        alongX ? w : w / n - 0.009,
        base - 0.024,
        alongX ? d / n - 0.009 : d,
        plank[(i + 1) % 3],
        x,
        y - base + 0.024,
        z,
        0.732,
      );
      for (const s of [-1, 1])
        cyl(
          g,
          0.011,
          0.011,
          0.003,
          zinc,
          alongX ? x + s * (w / 2 - 0.044) : x,
          y,
          alongX ? z : z + s * (d / 2 - 0.046),
          8,
        );
    }
    return solid(x1, z1, x2, z2, y, y - base);
  };
  const rail = (a, b, { low = false, rope = false, rise = 0.42, col = iron, protect = true } = {}) => {
    const [x, y, z] = a,
      [u, v, w] = b;
    const n = ceil(hypot(x - u, z - w) / 1.04);
    let prev;
    for (let i = 0; i <= n; i++) {
      const px = x + ((u - x) * i) / n,
        pz = z + ((w - z) * i) / n,
        py = y + ((v - y) * i) / n;
      post(px, pz, py - 0.062, rise + 0.091, low ? 0.017 : 0.024, col);
      cyl(g, 0.029, 0.026, 0.023, brass, px, py + rise + 0.028, pz, 10);
      if (i) {
        const [a1, a2, a3] = prev;
        for (const h of low ? [rise] : [rise, rise * 0.3]) {
          const pa = [a1, a2 + h, a3],
            pb = [px, py + h, pz];
          if (rope) arc(g, [pa, [(a1 + px) / 2, (a2 + py) / 2 + h - 0.056, (a3 + pz) / 2], pb], 0.014, cord, 7);
          else rod(g, pa, pb, h === rise ? 0.021 : 0.014, h === rise ? col : zinc);
        }
        if (protect)
          solid(
            a1 - 0.024 * Math.sign(px - a1 || 1),
            a3 - 0.024 * Math.sign(pz - a3 || 1),
            px + 0.024 * Math.sign(px - a1 || 1),
            pz + 0.024 * Math.sign(pz - a3 || 1),
            Math.max(py, a2) + rise + 0.026,
            Math.min(py, a2) - 0.038,
          );
      }
      prev = [px, py, pz];
    }
  };
  const ramp = (a, b, width) => {
    const [x, y, z] = a,
      [u, v, w] = b;
    const run = hypot(x - u, z - w);
    const n = ceil(run / 0.166),
      dx = (u - x) / n,
      dz = (w - z) / n,
      dy = (v - y) / n,
      h = hypot(dx, dy, dz);
    const delta = Math.atan2(v - y, run);
    const rx = dx ? 0 : width * 0.5,
      rz = dz ? 0 : width * 0.5;
    for (let i = 0; i < n; i++) {
      const sx = x + dx * (i + 0.5),
        sz = z + dz * (i + 0.5),
        sy = y + dy * (i + 0.5);
      const plankFace = box(
        g,
        dx ? h - 0.004 : width,
        0.052,
        dz ? h - 0.004 : width,
        plank[(i + 2) % 3],
        sx,
        sy - 0.06,
        sz,
        0.714,
      );
      if (dx) plankFace.rotation.z = Math.sign(dx) * delta;
      else plankFace.rotation.x = -Math.sign(dz) * delta;
    }
    for (const s of [-1, 1]) {
      const I = rx * 0.859 * s,
        J = rz * 0.859 * s;
      rod(g, [x + I, y - 0.068, z + J], [u + I, v - 0.068, w + J], 0.053, iron, true);
      rod(g, [x + I, y + 0.004, z + J], [u + I, v + 0.004, w + J], 0.013, brass, true);
    }
    const low = Math.min(y, v),
      bx = Math.min(x, u) - rx,
      bz = Math.min(z, w) - rz;
    const c = solid(bx, bz, Math.max(x, u) + rx, Math.max(z, w) + rz, Math.max(y, v), low - 0.094);
    const m = ((u - x) * (v - y)) / (run * run),
      k = ((w - z) * (v - y)) / (run * run);
    c.planes = [[m, k, y - x * m - z * k]];
    c.eave = low;
  };
  const stair = (a, b, width, n, rails = 0) => {
    const [x, y, z] = a,
      [u, v, w] = b;
    const dx = (u - x) / n,
      dz = (w - z) / n,
      dy = (v - y) / n,
      ox = dx ? 0 : width / 2,
      oz = dz ? 0 : width / 2;
    for (let i = 0; i < n; i++) {
      const px = x + dx * (i + 0.5),
        pz = z + dz * (i + 0.5),
        py = y + (i + 1) * dy;
      const bx = Math.abs(dx) || width,
        bz = Math.abs(dz) || width;
      box(g, bx - 0.005, 0.053, bz - 0.005, plank[i % 3], px, py - 0.053, pz, 0.596);
      box(
        g,
        dx ? 0.014 : width,
        0.034,
        dz ? 0.014 : width,
        i % 4 === 3 ? brass : iron,
        px - dx * 0.46,
        py - 0.043,
        pz - dz * 0.46,
      );
      for (const sign of [-1, 1])
        cyl(g, 0.009, 0.009, 0.004, zinc, px + ox * 0.856 * sign, py, pz + oz * 0.856 * sign, 8);
      const tread = solid(
        px - bx / 2 - 0.0004,
        pz - bz / 2 - 0.0004,
        px + bx / 2 + 0.0004,
        pz + bz / 2 + 0.0004,
        py,
        py - 0.165,
      );
      tread.grade = { x: px, z: pz, a: dx ? dy / dx : 0, b: dz ? dy / dz : 0 };
    }
    for (const sign of [-1, 1]) {
      const pa = [x + sign * ox * 0.902, y - 0.043, z + sign * oz * 0.902],
        pb = [u + sign * ox * 0.902, v - 0.043, w + sign * oz * 0.902];
      rod(g, pa, pb, 0.053, rust, true);
      if (rails === 2 || rails === sign) rail(pa, pb, { rise: 0.47 });
    }
  };
  return { iron, zinc, rust, brass, white, cord, plank, post, pad, rail, stair, ramp };
}
export function stairTower(g) {
  const { pad, stair, rail, post, zinc, rust, iron, brass } = shop(g);
  stair([-7.334, 2.944, 12.166], [-7.334, 3.983, 10.147], 0.895, 9);
  pad(-8.11, 8.147, -6.62, 10.16, 3.983, true);
  stair([-8.107, 3.983, 8.673], [-12.522, 6.101, 8.673], 1.048, 18, -1);
  pad(-13.929, 8.147, -12.507, 9.79, 6.101, false);
  rail([-6.66, 3.983, 10.129], [-6.66, 3.983, 8.186], { rise: 0.536 });
  rail([-6.66, 3.983, 8.186], [-8.095, 3.983, 8.186], { rise: 0.536 });
  rail([-12.504, 6.101, 8.183], [-13.885, 6.101, 8.183], { rise: 0.52 });
  rail([-13.885, 6.101, 8.183], [-13.885, 6.101, 9.736], { rise: 0.52 });
  for (const [i, x] of [-8.18, -10.38, -12.47, -13.764].entries()) {
    const y = [3.941, 4.928, 5.957, 5.957][i];
    rod(g, [x, 2.632, 9.854], [x, y, 8.31], 0.049, zinc);
    rod(g, [x, y, 9.879], [x, y, 8.185], 0.051, iron, true);
    post(x, 9.769, 2.57, y - 2.555, 0.041, rust);
    for (const k of [2.58, y - 0.12]) {
      box(g, 0.197, 0.213, 0.052, zinc, x, k, 9.838);
      cyl(g, 0.028, 0.027, 0.085, brass, x, k + 0.102, 9.833, 8).rotation.x = -PI / 2;
    }
  }
  rod(g, [-6.827, 3.882, 8.35], [-7.783, 2.556, 10.037], 0.049, rust);
  rod(g, [-7.767, 3.882, 8.27], [-7.769, 2.294, 9.983], 0.049, iron);
}
export function ridgewalk(g) {
  const { pad, rail, post, zinc, ramp } = shop(g);
  ramp([-13.226, 6.101, 9.754], [-13.226, 8.562, 13.282], 1.176);
  pad(-14.627, 13.278, -10.595, 14.209, 8.562, true);
  for (const x of [-14.538, -12.66, -10.724]) {
    for (const z of [13.346, 14.118]) post(x, z, 8.186, 0.316, 0.042, zinc);
  }
  rail([-14.598, 8.562, 14.171], [-13.891, 8.562, 14.171], { rise: 0.192, low: true, rope: true });
}
