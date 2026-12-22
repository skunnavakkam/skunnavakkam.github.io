import {
  T,
  at,
  mesh,
  rod,
  box,
  cyl,
  arc,
  flat,
  brass,
  iron,
  cedar,
  line,
  mat,
  boatColors,
  ring,
  preserver,
  join,
  panel,
  beam,
} from './shore-art.js';
const { PI, cos, sin, abs, max, pow } = Math;
function sail(g, a, b, c, tint) {
  const cloth = flat(tint, { side: T.DoubleSide });
  const geo = new T.BufferGeometry();
  const mid = a.map((v, i) => (a[i] + b[i] + c[i]) / 3 + (i === 0 ? 0.057 : 0));
  geo.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...mid], 3));
  geo.setIndex([0, 1, 3, 1, 2, 3, 2, 0, 3]);
  geo.computeVertexNormals();
  mesh(g, geo, cloth);
}
// Hulls are measured at the waterline, with a raised gunwale towards the bow.
export function hull(g, length, width, draft, color, n = 11) {
  const base = flat(0x1d3843, { side: T.DoubleSide });
  const tint = flat(color, { side: T.DoubleSide });
  const stripe = flat(0xf9e8be, { side: T.DoubleSide });
  const oak = cedar(0xbb8658);
  const rail = [];
  function side(f, r, h, u) {
    const z = length * 0.5 * f;
    const x = width * 0.5 * pow(max(0, 1 - (f * 0.92 - 0.079) ** 2), 0.623) * r * u;
    return [x, draft * (h + 0.124 * f * f - 0.061 * f), z];
  }
  for (const s of [-1, 1]) {
    const rim = [];
    for (let i = 0; i <= n; i++) {
      const t = -1 + (2 * i) / n;
      rim.push(side(t, 1, 0.7, s));
      if (i === 0) continue;
      const f = t - 2 / n;
      for (const [r, h, r2, h2, m] of [
        [0.42, -0.47, 0.813, -0.023, base],
        [0.813, -0.023, 0.948, 0.44, tint],
        [0.948, 0.44, 0.983, 0.523, stripe],
        [0.983, 0.523, 1, 0.701, tint],
      ]) {
        panel(g, m, side(f, r, h, s), side(t, r, h, s), side(t, r2, h2, s), side(f, r2, h2, s));
      }
    }
    rail.push(rim);
    arc(g, rim, draft * 0.044, oak, n * 2);
  }
  for (const t of [-1, 1])
    panel(g, tint, side(t, 0.42, -0.45, -1), side(t, 0.42, -0.45, 1), side(t, 1, 0.699, 1), side(t, 1, 0.699, -1));
  for (let j = 0; j < n; j++) {
    const u = rail[0][j],
      v = rail[0][j + 1];
    panel(
      g,
      flat(0xe4bf87, { side: T.DoubleSide }),
      [u[0], draft * 0.198, u[2]],
      [v[0], draft * 0.198, v[2]],
      [-v[0], draft * 0.198, v[2]],
      [-u[0], draft * 0.198, u[2]],
    );
  }
  return rail;
}
export function skiff(g, x, y, z, yaw = 0, color = 0x2f7b7a) {
  const p = at(x, y, z, yaw, g);
  hull(p, 2.65, 1.083, 0.476, color);
  for (let i = -1; i <= 1; i++) {
    box(p, 1.003 - 0.17 * abs(i), 0.048, 0.209, cedar(), 0, 0.251, i * 0.79);
  }
  for (const s of [-1, 1]) {
    rod(p, [s * 0.23, 0.438, -1.32], [s * 0.38, 0.398, 0.811], 0.024, cedar(0xba7437));
    const blade = box(p, 0.136, 0.045, 0.448, cedar(0xad6f37), s * 0.389, 0.376, 0.849);
    blade.rotation.y = s * 0.06;
  }
  return p;
}
export function yacht(g, x, y, z, dir, size, color = 0x35667e, full = false, simple = false) {
  const p = at(x, y, z, dir, g);
  hull(p, 1, 0.31, 0.108, color, simple ? 6 : 12);
  const mast = iron(),
    trim = flat(0xeee2be);
  box(p, 0.218, 0.093, 0.416, trim, 0, 0.058, 0.043);
  box(p, 0.181, 0.063, 0.272, flat(0x27485b), 0, 0.151, 0.078);
  box(p, 0.212, 0.018, 0.333, trim, 0, 0.209, 0.078);
  cyl(p, 0.003, 0.006, 1.033, mast, 0, 0.076, -0.115, 7);
  rod(p, [0, 1.081, -0.115], [0, 0.116, -0.49], 0.0014, mast);
  rod(p, [0, 1.06, -0.115], [0, 0.092, 0.418], 0.0014, mast);
  rod(p, [0, 0.247, -0.121], [0, 0.244, 0.316], 0.004, mast);
  if (full) {
    sail(p, [0, 0.259, -0.099], [0, 1.05, -0.1], [0, 0.259, 0.301], 0xfff2d6);
    sail(p, [0.003, 0.188, -0.462], [0.004, 1.039, -0.122], [0.002, 0.197, -0.133], color);
    rod(p, [0.009, 0.35, -0.096], [0.009, 0.358, 0.26], 0.004, flat(color));
  } else {
    cyl(p, 0.014, 0.012, 0.67, trim, 0, 0.147, -0.115, 7);
  }
  if (!simple) {
    for (let i = -1; i <= 1; i++)
      for (const s of [-1, 1]) {
        box(p, 0.005, 0.075, 0.012, trim, 0.091 * s, 0.139, 0.079 + 0.089 * i);
        ring(p, 0.106 * s, 0.109, 0.05 + 0.114 * i, 0.022, 0.003, brass(), false, 12).rotation.y = PI * 0.5;
      }
    preserver(p, 0, 0.123, 0.267, 0.038);
    for (const s of [-1, 1]) rod(p, [s * 0.143, 0.089, 0.025], [0, 1.04, -0.115], 0.0018, line());
  }
  p.scale.setScalar(size);
  return p;
}
export function tug(g, x, y, z, dir, color = 0xb54732) {
  const p = at(x, y, z, dir, g);
  hull(p, 6.24, 2.04, 0.923, color);
  box(p, 1.42, 1.06, 2.31, mat('siding', 0xf6d79f), 0, 0.39, 0.013);
  box(p, 1.6, 0.096, 2.41, cedar(), 0, 1.45, 0.03);
  box(p, 1.393, 0.584, 1.521, flat(0x24505d), 0, 1.548, 0.327);
  box(p, 1.599, 0.106, 1.737, flat(color), 0, 2.13, 0.323);
  for (const s of [-1, 1])
    for (const i of [-1, 0, 1]) box(p, 0.057, 0.611, 0.067, flat(0xe5d1b4), s * 0.72, 1.53, 0.335 + 0.736 * i);
  for (const s of [-1, 1]) {
    const life = preserver(p, s * 0.828, 1.153, 0.11, 0.251, PI * 0.5);
    life.rotation.z = 0.076;
    ring(p, s * 1.04, 0.44, -0.38, 0.209, 0.064, iron()).rotation.y = PI * 0.5;
    ring(p, s * 0.927, 0.39, 1.729, 0.204, 0.066, iron()).rotation.y = PI * 0.5;
  }
  box(p, 0.052, 0.516, 0.062, flat(0xe5d1b4), 0, 1.567, -0.461);
  cyl(p, 0.181, 0.236, 1.171, iron(), 0, 1.54, -0.719);
  cyl(p, 0.197, 0.201, 0.256, flat(color), 0, 2.28, -0.719);
  beam(p, [0, 2.139, 0.411], [0, 3.114, 0.618], 0.056, 0.069, brass());
  return p;
}
export function moor(a, p, phase, amount = 0.031) {
  join(p);
  a.on((dt, t) => {
    p.position.y = a.level.value + amount * sin(1.77 * t + phase);
    p.rotation.z = amount * 0.57 * sin(t * 1.16 + phase);
    p.rotation.x = amount * 0.34 * cos(t * 1.33 + phase);
  });
  return p;
}
export function farSails(a) {
  const p = at(0, 0, 0, 0, a.live);
  for (const [k, [x, z, yaw, size]] of [
    [4, -39, 0.72, 3],
    [16, -38, -0.83, 5.1],
    [36, -36, 1.27, 3.89],
    [43, -40, 1.85, 5.67],
    [59, -36, -1.32, 4.037],
    [83, -39, 1.33, 5.01],
    [102, -34, 2.3, 5.51],
    [119, -41, -1.29, 4.34],
    [141, -33, 1.28, 7.61],
    [161, -31, -0.9, 6.4],
  ].entries()) {
    yacht(p, x, 0, z, yaw, size, boatColors[(k + 2) % 6], true, true);
  }
  join(p);
  a.on((dt, t) => {
    p.position.y = a.level.value - 0.012;
    p.position.x = 2.67 * sin(0.047 * t);
  });
}
