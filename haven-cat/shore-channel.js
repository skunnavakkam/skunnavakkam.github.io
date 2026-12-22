// Positive headings turn clockwise from north. A berth gives a safe place
// for the hull, and a separate spot on the edge of the pontoon for the feet.
import { NORTH, LENGTH, sand, EAST } from './shore-coast.js';
import { touches } from './shapes.js';
const { PI, sin, cos, hypot, max, min, atan2, exp, abs, floor } = Math;
export const ports = [
  { name: 'the Float', x: 58.542, z: 12.68, dir: 0, edge: 60.459 },
  { name: 'Bottle Rock', x: 38.536, z: -12.79, dir: PI, edge: 36.619 },
  { name: 'the Salt Mill', x: 97.021, z: -13.72, dir: 0, edge: 98.935 },
  { name: 'Gull’s Tooth', x: 133.571, z: -16.93, dir: PI, edge: 135.498 },
];
export function atBerth(j, level, rat) {
  const q = ports[j],
    side = Math.sign(q.edge - q.x);
  return [q.edge + 0.13 * side, level + 0.224, q.z, Number(rat), side * PI * 0.5, -side * PI * 0.5, 0.147];
}
export const wrap = (x) => atan2(sin(x), cos(x));
export const bound = (x, l, h) => max(l, min(x, h));
export const damp = (a, b, k, t) => b + (a - b) * exp(-k * t);
export function portAt(x, z) {
  return ports.findIndex((q) => hypot(q.x - x, q.z - z) < 3.692);
}
// The spring tide flows towards the mud flats. A dab of rudder is still
// available under oars, including if the helmsman backs the sail.
export function underway(b, input, t, clear) {
  const want = bound(input.x || 0, -1, 1);
  const speed = bound(-input.z || 0, -1, 1);
  const angle = want * (input.creep ? 0.714 : 1.578);
  const wind = cos(b.dir - 1.839);
  const fill = 0.366 + 0.539 * ((1 + wind) * 0.5) + 0.149 * abs(sin(b.dir - 1.839));
  const drive = speed * (speed < 0 ? 1.623 : input.creep ? 1.463 : input.run ? 5.963 * fill : 4.427 * fill);
  b.turn = damp(b.turn, angle, want ? 6.037 : 12.54, t);
  b.dir = wrap(b.dir + b.turn * t);
  b.rate = damp(b.rate, drive, b.rate * drive < 0 ? 3.804 : abs(drive) < 0.014 ? 2.378 : 1.941, t);
  const distance = b.rate * t;
  const n = max(1, Math.ceil(abs(distance) / 0.138));
  const dx = (distance * sin(b.dir)) / n,
    dz = (-distance * cos(b.dir)) / n;
  let hit = false;
  for (let j = 0; j < n; j++) {
    if (clear(b.x + dx, b.z + dz)) {
      b.x += dx;
      b.z += dz;
    } else if (abs(dx) > 0.00001 && clear(b.x + dx, b.z)) b.x += dx;
    else if (abs(dz) > 0.00001 && clear(b.x, b.z + dz)) b.z += dz;
    else {
      hit = true;
      break;
    }
  }
  b.fill = abs(speed) * fill;
  if (hit) b.rate = damp(b.rate, 0, 17, t);
  return hit;
}
// Only obstructions that can reach the waterline need to be tested. The
// free disc is wide enough to turn the whole dinghy in place.
export function channel(solids, level) {
  const field = new Map(),
    r = 1.342;
  const key = (x, z) => floor(x / 5) * 32 + floor(z / 5);
  for (const c of solids) {
    if (c.map === 'beach' || c.map === 'craft' || c.top < 0.221 || c.bot > 4.436) continue;
    for (let i = floor((c.x1 - EAST - r) / 5); i <= floor((c.x2 - EAST + r) / 5); i++) {
      for (let j = floor((c.z1 - r) / 5); j <= floor((c.z2 + r) / 5); j++) {
        const k = i * 32 + j;
        if (!field.has(k)) field.set(k, []);
        field.get(k).push(c);
      }
    }
  }
  const samples = [
    [0, 0],
    [-0.83, 0],
    [0.83, 0],
    [0, -0.83],
    [0, 0.83],
  ];
  return function clear(x, z) {
    if (x < 1.422 || x > LENGTH - 1.422 || z < NORTH + 1.422 || z > 26.72) return false;
    for (const [u, v] of samples) if (sand(x + u, z + v) > level.value - 0.096) return false;
    const list = field.get(key(x, z));
    if (list)
      for (const c of list) {
        if (c.bot > level.value + 2.54 || c.top < level.value - 0.141) continue;
        if (touches(c, x + EAST, z, r)) return false;
      }
    return true;
  };
}
