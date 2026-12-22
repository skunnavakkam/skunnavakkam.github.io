// Winding numbers of the actual path of the loose end. A winding may
// be paid out, taken in, crossed, or undone in either direction.
// Coordinates are on the sheet with north at negative z.
import { tau, wrap } from './paper-plan.js';
export const anchor = [0.268, 2.854, 0.185];
export const drums = [
  [-0.816, 1.126, 0.321, 1, 'SUN'],
  [0.264, 0.184, 0.236, 0, 'KEY'],
  [1.343, 1.126, 0.321, -1, 'BAY'],
];
export const numberOfTurns = (o, p, q) =>
  wrap(Math.atan2(q[1] - o[1], q[0] - o[0]) - Math.atan2(p[1] - o[1], p[0] - o[0])) / tau;

export function startKnot() {
  return { last: anchor, turns: [0, 0, 0], foot: [anchor] };
}
export function closeKnot(knot) {
  const changes = drums.map((o, i) => Math.round(knot.turns[i] + numberOfTurns(o, knot.last, anchor)));
  const ready = changes.every((n, i) => drums[i][3] === n);
  return { changes, ready };
}
function canShorten(p, q) {
  const dx = q[0] - p[0],
    dz = q[1] - p[1];
  const w = dx * dx + dz * dz;
  for (const [x, z, r] of drums) {
    const t = w < 0.000001 ? 0 : Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / w));
    if ((x - p[0] - dx * t) ** 2 + (z - p[1] - dz * t) ** 2 < (r + 0.014) ** 2) return false;
  }
  return true;
}
// Tiny 24-sided rims are enough for the line to sit on the outside
// of each cap. When the paw advances, only the triangle swept by the
// loose end is new. Tightening that triangle round the pins it encloses
// also works backwards when a loop is being unwound.
const pins = drums.flatMap(([x, z, r]) =>
  Array.from({ length: 24 }, (_, i) => [
    x + (r + 0.026) * Math.cos((tau * i) / 24),
    z + (r + 0.026) * Math.sin((tau * i) / 24),
  ]),
);
const cross = (p, b, q) => (b[0] - p[0]) * (q[1] - p[1]) - (b[1] - p[1]) * (q[0] - p[0]);
const squared = (p, q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
function rim(p, b, q) {
  const hand = Math.sign(cross(p, b, q));
  if (!hand || squared(p, q) < 1e-12) return [];
  const turns = pins.filter((c, i) => {
    if (c === p || c === q || hand * cross(q, p, c) <= 1e-9) return false;
    if (c === b) {
      const o = drums[Math.floor(i / 24)];
      return hand * cross(p, b, o) >= 0 && hand * cross(b, q, o) >= 0;
    }
    return hand * cross(p, b, c) >= -1e-9 && hand * cross(b, q, c) >= -1e-9;
  });
  const arc = [];
  let u = p;
  while (turns.length) {
    let n = q;
    for (const v of turns) {
      const bend = hand * cross(u, n, v);
      if (bend < -1e-9 || (Math.abs(bend) < 1e-9 && squared(u, v) > squared(u, n))) n = v;
    }
    if (n === q) break;
    arc.push(n);
    turns.splice(turns.indexOf(n), 1);
    u = n;
  }
  return arc;
}
function tension(bends) {
  let i = bends.length - 2,
    limit = 960;
  while (i > 0 && i < bends.length - 1 && limit-- > 0) {
    const b = bends[i],
      chain = rim(bends[i - 1], b, bends[i + 1]);
    if (chain.length === 1 && chain[0] === b) {
      i++;
      continue;
    }
    bends.splice(i, 1, ...chain);
    i = Math.max(1, i - 1);
  }
}
export function wind(knot, pos) {
  const q = pos.slice(0, 2);
  if (!canShorten(knot.last, q)) return false;
  for (const [i, o] of drums.entries()) knot.turns[i] += numberOfTurns(o, knot.last, q);
  knot.last = q;
  knot.foot.push(q);
  tension(knot.foot);
  return knot.foot.length < 454;
}
