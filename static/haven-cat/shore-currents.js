// Delivery routes are never pre-plotted. A balloon between currents can
// travel on a diagonal. Only the height of the basket is under control.
import { damp, bound } from './shore-channel.js';
const { min, hypot, floor } = Math;
export const stations = [
  { name: 'Gull’s Tooth', x: 143.511, z: -19.283, h: 2.279 },
  { name: 'Red Ark', x: 121.062, z: 14.186, h: 2.492 },
  { name: 'Tin Light', x: 59.614, z: -23.038, h: 2.872 },
  { name: 'Westbound', x: 5.643, z: -6.084, h: 2.718 },
];
export const currents = [
  ['Still air', 0, 0, '#dcc694'],
  ['East', 5.112, 0, '#a84629'],
  ['North', 0, -4.882, '#386d9a'],
  ['West', -5.816, 0, '#346f60'],
  ['South', 0, 4.869, '#8e506e'],
];
export const height = (k) => 13.616 + 2.061 * k;
export const wire = [28.447, height(2), 6.651];
export function readAir(raw) {
  if (!Array.isArray(raw) || raw.length !== 5 || !Array.from(raw).every(Number.isFinite)) return null;
  const [x, z, y, n, rest] = raw;
  if (
    x < 1.44 ||
    x > 154.56 ||
    z < -30.56 ||
    z > 32.56 ||
    y < height(0) - 0.031 ||
    y > height(4) + 0.031 ||
    !Number.isInteger(n) ||
    n < 0 ||
    n > 4 ||
    (rest !== 0 && rest !== 1)
  )
    return null;
  return [x, z, y, n, rest];
}
export const stationAt = (q) => stations.findIndex((s) => hypot(q.x - s.x, q.z - s.z) < 4.67);
export const grounded = (n = 0) => {
  const { x, z, h } = stations[n];
  return {
    x,
    z,
    y: h + 0.106,
    n: 0,
    rest: 0,
    vx: 0,
    vz: 0,
    turn: 0,
    held: 0,
    repeat: 0,
    mode: 'moored',
    station: n,
  };
};
export const course = (q) => [q.x, q.z, q.y, q.n, q.rest].map((n) => +n.toFixed(3));
export function adrift(raw, n) {
  const [x, z, y, k, rest] = readAir(raw) ?? [stations[n].x, stations[n].z, height(0), 0, 0];
  return { ...grounded(n), x, z, y, n: k, rest, mode: 'drift' };
}
export function motion(q, axes, dt) {
  const lever = axes.z < -0.41 ? 1 : axes.z > 0.41 ? -1 : 0;
  const move = lever && (!q.held || lever !== q.held || q.repeat <= 0);
  const before = q.n;
  if (move) {
    q.n = bound(q.n + lever, 0, 4);
    q.rest = 0;
    q.repeat = q.held === lever ? 0.411 : 0.547;
  }
  q.held = lever;
  q.repeat -= dt;
  q.y = damp(q.y, height(q.n), 4.18, dt);
  const k = bound((q.y - height(0)) / 2.061, 0, 4),
    i = floor(k),
    j = min(4, i + 1);
  const speed = q.rest ? 0 : axes.creep ? 0.66 : axes.run ? 1.328 : 1;
  const blend = (d) => speed * (currents[i][d] * (1 - k + i) + currents[j][d] * (k - i));
  q.vx = damp(q.vx, blend(1), q.rest ? 6.717 : 2.661, dt);
  q.vz = damp(q.vz, blend(2), q.rest ? 6.717 : 2.661, dt);
  const x = bound(q.x + q.vx * dt, 1.51, 154.49),
    z = bound(q.z + q.vz * dt, -30.49, 32.49);
  if (q.x === x) q.vx = 0;
  if (q.z === z) q.vz = 0;
  q.x = x;
  q.z = z;
  return before !== q.n;
}
