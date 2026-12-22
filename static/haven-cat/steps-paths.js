import { X } from './steps-chart.js';
// The horizontal campus walker cannot distinguish a terrace from its wall.
// Paint the open surface first, then subtract obstructions for the particular
// animal's height and width. A grate can be a door for the smaller animal.
// The public paths and the rescue parties use exactly the same heights.
const cell = 0.119,
  W = 464,
  H = 448,
  N = W * H;
const { ceil, round, floor, abs, max, min, hypot } = Math;
const col = (x) => round((x + 27.4) / cell);
const row = (z) => round((z + 4.55) / cell);
const point = (x, z) => row(z) * W + col(x);
const u = (n) => (n % W) * cell - 27.4,
  v = (n) => floor(n / W) * cell - 4.55;
const way = [-W, 1, W, -1, 1 - W, 1 + W, -1 + W, -1 - W];
const search = new Int32Array(N),
  prev = new Int32Array(N);
const rating = { cat: [0.269, 0.36, 0.26], rat: [0.113, 0.1, 0.13], load: [0.36, 0.425, 0.128] };
function surface(solids) {
  const y = new Float32Array(N);
  for (const c of solids) {
    if (!c.path || c.top <= 0) continue;
    const i1 = max(1, ceil((c.x1 - X + 27.4) / cell)),
      i2 = min(W - 2, floor((c.x2 - X + 27.4) / cell));
    const j1 = max(1, ceil((c.z1 + 4.55) / cell)),
      j2 = min(H - 2, floor((c.z2 + 4.55) / cell));
    for (let k = j1; k <= j2; k++) for (let n = k * W + i1; n <= k * W + i2; n++) y[n] = max(y[n], c.top);
  }
  return y;
}
function profile(solids, y, mode) {
  const [pad, height, step] = rating[mode];
  const open = new Uint8Array(N),
    roads = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (y[i]) open[i] = 1;
  for (const c of solids) {
    if (c.top < 0.15) continue;
    const margin = c.path ? min(pad, 0.16) : pad;
    const a = col(c.x1 - X - margin),
      b = col(c.x2 - X + margin);
    const j1 = row(c.z1 - margin),
      j2 = row(c.z2 + margin);
    for (let j = j1; j <= j2; j++) {
      const limit = j * W + b;
      for (let i = j * W + a; i <= limit; i++) {
        if (!open[i] || c.top - y[i] <= step + 0.002 || c.bot >= y[i] + height - 0.0001) continue;
        if (c.outer) {
          const d = (u(i) + X - c.cx) ** 2 + (v(i) - c.cz) ** 2;
          if (d >= (c.outer + pad) ** 2) continue;
        }
        open[i] = 0;
      }
    }
  }
  function adjacent(i, j) {
    return open[j] && abs(y[i] - y[j]) < step + 0.002;
  }
  for (let i = W + 1; i < N - W - 1; i++) {
    if (!open[i]) continue;
    let mask = 0;
    for (let k = 0; k < 4; k++) if (adjacent(i, i + way[k])) mask |= 1 << k;
    for (let k = 0; k < 4; k++) {
      const j = i + way[k + 4];
      if (
        mask & (1 << k) &&
        mask & (1 << (k + 1) % 4) &&
        adjacent(i, j) &&
        adjacent(i + way[k], j) &&
        adjacent(i + way[(k + 1) % 4], j)
      )
        mask |= 16 << k;
    }
    roads[i] = mask;
  }
  return roads;
}
function nearest(roads, y, x, z, h = 0, r = 0.635) {
  const n = point(x, z);
  if (roads[n] && (!h || abs(h - y[n]) < 0.363)) return n;
  const R = ceil(r / cell);
  let best = r * r,
    k = -1;
  for (let dx = -R; dx <= R; dx++)
    for (let dz = -R; dz <= R; dz++) {
      const j = n + dx + W * dz;
      if (!roads[j] || (h && abs(y[j] - h) > 0.33)) continue;
      const d = (u(j) - x) ** 2 + (v(j) - z) ** 2;
      if (d < best) {
        best = d;
        k = j;
      }
    }
  return k;
}
// A supercover on the grid prevents a cut across the corner of a door,
// even if the two sampled endpoints are very close.
function straight(roads, i, j) {
  const x = (j % W) - (i % W),
    z = floor(j / W) - floor(i / W);
  const nx = abs(x),
    nz = abs(z);
  let a = 0,
    k = 0;
  const h = x > 0 ? 1 : 3,
    v = z > 0 ? 2 : 0;
  while (i !== j) {
    const t = (2 * a + 1) * nz - (2 * k + 1) * nx;
    if (t === 0) {
      const d = z < 0 ? (x > 0 ? 4 : 7) : x > 0 ? 5 : 6;
      if (!(roads[i] & (1 << d))) return false;
      i += way[d];
      a++;
      k++;
    } else if (t < 0) {
      if (!(roads[i] & (1 << h))) return false;
      a++;
      i += way[h];
    } else {
      if (!(roads[i] & (1 << v))) return false;
      k++;
      i += way[v];
    }
  }
  return true;
}
function walk(roads, y, start, goal, slack) {
  const [sx, sz, h] = start,
    [x, z] = goal;
  const here = nearest(roads, y, sx, sz, h);
  if (here < 0) return [];
  const there = nearest(roads, y, x, z, 0, 0.462);
  if (here === there) return [[u(here), v(here)]];
  let target = -1,
    m = slack * slack;
  if (there !== -1 && straight(roads, here, there)) target = there;
  prev.fill(-1);
  prev[here] = here;
  if (target < 0) {
    let head = 0,
      count = 1;
    search[0] = here;
    while (head < count) {
      const i = search[head++];
      if (i === there) {
        target = i;
        break;
      }
      const error = (u(i) - x) ** 2 + (v(i) - z) ** 2;
      if (error < m) {
        m = error;
        target = i;
      }
      const mask = roads[i];
      for (let d = 0; d < 8; d++) {
        if (!(mask & (1 << d))) continue;
        const j = i + way[d];
        if (prev[j] !== -1) continue;
        prev[j] = i;
        search[count++] = j;
      }
    }
  } else prev[target] = here;
  if (target < 0) return [];
  const points = [target];
  for (let i = target; i !== here; ) {
    let j = prev[i],
      n = prev[j];
    while (n !== j && straight(roads, i, n)) {
      j = n;
      n = prev[j];
    }
    if (j !== here || hypot(sx - u(here), sz - v(here)) > 0.171) points.push(j);
    i = j;
  }
  points.reverse();
  return points.map((i) => [u(i), v(i)]);
}
export function footpaths(b) {
  let y;
  const maps = new Map();
  const grid = (mode) => {
    y ??= surface(b.list);
    if (!maps.has(mode)) maps.set(mode, profile(b.list, y, mode));
    return maps.get(mode);
  };
  function plan(a, j, mode = 'cat', radius = 0.472) {
    return walk(grid(mode), y, a, j, radius);
  }
  return {
    plan,
    clear() {
      maps.clear();
      y = null;
    },
    height(x, z) {
      y ??= surface(b.list);
      return y[point(x, z)] || 0;
    },
    planWalk(x, z, p, form, task) {
      const points = plan([p.x - X, p.z, p.y], [x - X, z], form, task ? max(1.3, task.search ?? 2.4) : 1.029);
      return points.map(([x, z]) => [x + X, z]);
    },
  };
}
