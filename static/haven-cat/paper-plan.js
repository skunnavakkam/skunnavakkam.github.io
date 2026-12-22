// The fair compresses the East Bay onto a single sheet. West is toward
// the paper water. The same track centre lines drive the rails, the tram,
// its silhouettes on the map, the station boards and the switching gear.
const { atan2, cos, hypot, PI, sin } = Math;
export const X = 738,
  Z = 22,
  width = 54,
  depth = 52;
export const door = [-10.54, -20.559, 0.319],
  curb = [-10.54, -19.66];
export const at = ([x, z]) => [X + x, Z + z];
export const span = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export const wrap = (n) => atan2(sin(n), cos(n));
export const turn = (a, b, t) => a + wrap(b - a) * t;
export const sat = (n) => Math.max(0, Math.min(1, n));
export const smooth = (t) => sat(t) ** 2 * (3 - 2 * sat(t));
export const mix = (a, b, t) => a + t * (b - a);
export const tau = 2 * PI;
export const yaw = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);
export function shift([x, z, h = 0], u, v, k = 0) {
  return [x + u, z + v, h + k];
}
export function offset([x, z, h = 0, a = 0], u, v, k = 0) {
  return [x + cos(a) * u + sin(a) * v, z + cos(a) * v - sin(a) * u, h + k, a];
}
export function inside(point, [x, z, h = 0, a = 0]) {
  const u = point[0] - x,
    v = point[1] - z;
  return [cos(a) * u - sin(a) * v, cos(a) * v + sin(a) * u, (point[2] || 0) - h];
}
export const corner = {
  A: [-3, 8],
  B: [-3, -2],
  C: [-20, -1],
  M: [-3, -10],
  N: [4, -17],
  D: [14, -2],
  E: [14, 4],
  T: [8, 17],
};
// The painted letters face the street. Positive sides are on the left
// as seen from the open cab.
export const stops = {
  depot: { name: 'Depot', at: [-3, 12.53, 0, PI], side: -1 },
  library: { name: 'Library', at: [-11, 4, 0, -PI / 2], side: 1 },
  pier: { name: 'Pier', at: [-20, 0.827, 0, PI], side: 1 },
  foundry: { name: 'Foundry', at: [-12, -17, 0, PI / 2], side: 1 },
  market: { name: 'Market', at: [-12, -5, 0, PI / 2], side: -1 },
  hall: { name: 'City Hall', at: [-3, -4.089, 0, PI], side: 1 },
  tilden: { name: 'Tilden', at: [6.26, -17, 0, PI / 2], side: 1 },
  gate: { name: 'Sather Gate', at: [5.89, -6, 0, PI / 2], side: -1 },
  tower: { name: 'Campanile', at: [14, 1.03, 0, 0], side: -1 },
  greek: { name: 'Greek', at: [14, 10.14, 0, 0], side: 1 },
  roses: { name: 'Roses', at: [22, 12.14, 0, 0], side: 1 },
  telegraph: { name: 'Telegraph', at: [4.18, 17, 0, -PI / 2], side: 1 },
};
export const onto = (id, off = 0, along = 0) => offset(stops[id].at, off * stops[id].side, along);
export const points = ['A', 'B', 'C', 'E'];
export const switches = {
  A: { left: 'Library', right: 'City Hall', at: [-4.47, 8.57, 0, PI] },
  B: { left: 'City Hall', right: 'Sather Gate', at: [-1.53, -1.46, 0, PI] },
  C: { left: 'Foundry', right: 'Market', at: [-18.49, -0.54, 0, PI] },
  E: { left: 'Roses', right: 'Greek', at: [15.51, 3.56, 0, 0] },
};
const rails = {
  start: ['depot', 'A'],
  west: ['A', 'library', [-3, 5.79, -4.79, 4, -7, 4]],
  bay: ['library', 'pier', [-17.1, 4], [-18.73, 4, -20, 2.79, -20, 1.09]],
  north: ['pier', 'C'],
  coast: ['C', 'foundry', [-20, -13], [-20, -15.21, -18.21, -17, -16, -17]],
  northside: ['foundry', 'N'],
  bazaar: ['C', 'market', [-20, -3.21, -18.21, -5, -16, -5]],
  copper: ['market', 'M', [-8, -5], [-5.24, -5, -3, -7.24, -3, -10]],
  downtown: ['A', 'B'],
  avenue: ['B', 'hall'],
  common: ['hall', 'M'],
  hillside: ['M', 'N', [-3, -12], [-3, -14.76, -0.76, -17, 2, -17]],
  park: ['N', 'tilden'],
  ridge: ['tilden', 'D', [9, -17], [11.76, -17, 14, -14.76, 14, -12]],
  campus: ['B', 'gate', [-3, -4.21, -1.21, -6, 1, -6]],
  steps: ['gate', 'D', [10, -6], [12.21, -6, 14, -4.21, 14, -2]],
  study: ['D', 'tower'],
  boulevard: ['tower', 'E'],
  garden: ['E', 'roses', [14, 8.67, 22, 5.01, 22, 10.482]],
  promenade: ['roses', 'T', [22, 17], [22, 19.21, 20.21, 21, 18, 21], [14, 21], [10.09, 21, 11.88, 17, 8, 17]],
  stage: ['E', 'greek'],
  playhouse: ['greek', 'T', [14, 12], [14, 14.76, 11.76, 17, 9, 17]],
  home: ['T', 'telegraph'],
  fair: ['telegraph', 'depot', [1, 17], [-1.21, 17, -3, 15.21, -3, 13]],
};
function build(key, [from, to, ...sections]) {
  const read = (id) => corner[id] || stops[id].at;
  const origin = read(from);
  const samples = [{ x: origin[0], z: origin[1], s: 0, a: 0 }];
  let length = 0;
  function add(x, z) {
    const last = samples[samples.length - 1];
    const d = hypot(x - last.x, z - last.z);
    if (d <= 1e-6) return;
    length += d;
    const a = atan2(x - last.x, z - last.z);
    if (samples.length === 1) last.a = a;
    else last.a = turn(last.a, a, 0.5);
    samples.push({ x, z, s: length, a });
  }
  for (const part of [...sections, read(to).slice(0, 2)]) {
    if (part.length === 2) {
      add(...part);
      continue;
    }
    const { x, z } = samples[samples.length - 1],
      [u, v, b, c, i, j] = part;
    const steps = Math.ceil((hypot(x - u, z - v) + hypot(u - b, v - c) + hypot(i - b, j - c)) / 0.176);
    for (let n = 1; n <= steps; n++) {
      const t = n / steps,
        k = 1 - t;
      const coordinate = (y, h, r, m) => k * k * k * y + 3 * k * k * t * h + 3 * k * t * t * r + t * t * t * m;
      add(coordinate(x, u, b, i), coordinate(z, v, c, j));
    }
  }
  return { key, from, to, length, samples };
}
export const lines = Object.fromEntries(Object.entries(rails).map(([k, parts]) => [k, build(k, parts)]));
export const ways = {};
for (const { key, from } of Object.values(lines)) (ways[from] ??= []).push(key);
export function locate(line, s) {
  const nodes = lines[line].samples;
  let lo = 0,
    hi = nodes.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (nodes[m].s < s) lo = m;
    else hi = m;
  }
  const a = nodes[lo],
    b = nodes[hi];
  const t = (s - a.s) / (b.s - a.s);
  return [mix(a.x, b.x, t), mix(a.z, b.z, t), 0, turn(a.a, b.a, t)];
}
export function follow(from, mask) {
  const index = points.indexOf(from);
  return ways[from][index < 0 ? 0 : (mask >> index) & 1];
}
export function circuit(mask) {
  const path = [];
  let last = 'depot';
  do {
    const key = follow(last, mask);
    path.push(key);
    last = lines[key].to;
  } while (last !== 'depot');
  return path;
}
export function nearestTrack(x, z) {
  let best = Infinity;
  for (const { samples } of Object.values(lines)) {
    let a = samples[0];
    for (let i = 1; i < samples.length; i++) {
      const b = samples[i],
        dx = b.x - a.x,
        dz = b.z - a.z;
      const k = sat(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz));
      best = Math.min(best, hypot(x - a.x - k * dx, z - a.z - k * dz));
      a = b;
    }
  }
  return best;
}
