// The last three clicks are visible. The escapement then makes one
// or two more clicks behind the blind. The positions come from the same
// carriage in the workshop, on the water and inside the projector.
const motions = [
  // last x,y    last stride     beats in dark   change per beat
  [-3, 1, 2, 0, 2, 0, 0],
  [4, 2, -2, -1, 1, 0, 0],
  [0, -2, 1, 1, 2, 0, 0],
  [-1, 0, -2, 0, 2, -1, 0],
  [1, -1, -2, 1, 2, 0, 0],
  [-2, -1, 1, 1, 2, 1, 0],
  [2, 1, -2, 0, 2, 0, -1],
  [-1, 1, 1, 0, 2, 0, 1],
  [3, 0, -2, 0, 2, -1, 0],
  [0, 0, 1, -1, 2, 1, 0],
  [-2, 0, 2, 1, 2, 0, -1],
  [1, -1, -1, 1, 2, 0, 1],
];
const { max, min, round, hypot } = Math;
export const trim = (n, r) => max(-r, min(r, n));
export const peg = ([x, y]) => [trim(round(x), 8) || 0, trim(round(y), 5) || 0];
export const lastTrace = motions.length - 1;
export function track(id) {
  const [x, y, u, v, beats, ax, ay] = motions[id];
  const curve = (n) => [x + n * (u + (ax * (n + 1)) / 2), y + n * (v + (ay * (n + 1)) / 2)];
  return {
    at: [x, y],
    before: [-2, -1, 0].map(curve),
    end: curve(beats),
    beats,
    stride: [u * beats, v * beats],
    change: [(ax * beats * (beats + 1)) / 2, (ay * beats * (beats + 1)) / 2],
    curve,
  };
}
export const gap = ([x, y], [a, b]) => hypot(x - a, y - b);
export const captured = (id, point) => gap(track(id).end, point) < 1.01;
export function keepLesson(log, id, point) {
  // New demonstrations of the same passage replace earlier ones.
  return [...log.filter(([n]) => n !== id), [id, ...peg(point)]].slice(-6);
}
// Oona watches where YOU put the lantern. She fits the part of the
// movement accounted for by stride and by change of stride separately.
// There is no copy of the station's answer in her estimate.
export function apprentice(log) {
  let aa = 0,
    ab = 0,
    bb = 0,
    ah = 0,
    bh = 0;
  for (const [n, x, y] of log) {
    const t = track(n);
    for (const i of [0, 1]) {
      const a = t.stride[i],
        b = t.change[i],
        h = (i === 0 ? x : y) - t.at[i];
      aa += a * a;
      ab += a * b;
      bb += b * b;
      ah += a * h;
      bh += b * h;
    }
  }
  const det = aa * bb - ab * ab;
  const walk = det ? (ah * bb - bh * ab) / det : aa ? ah / aa : 0;
  const turn = det ? (bh * aa - ah * ab) / det : 0;
  return {
    walk,
    turn,
    steer(id) {
      const { at, stride, change } = track(id);
      return peg(at.map((p, i) => p + stride[i] * walk + change[i] * turn));
    },
  };
}
// Cutouts on an actual steel mask. Stars 1, 4, 7, 10 were pieced into
// the old badge. The order of a player's drawing is kept in the show.
export const stars = [
  [-6, 1],
  [-4, -1],
  [-3, 3],
  [-2, -3],
  [-1, 2],
  [0, -2],
  [1, 0],
  [2, -1],
  [3, 3],
  [4, 1],
  [5, 2],
  [6, -2],
];
export function constellation(points) {
  if (points.length < 2) return 'a single pilot light';
  if ([1, 4, 7, 10].every((i) => points.includes(i)) && points.length === 4) return 'the Needle';
  let length = 0,
    bends = 0,
    area = 0;
  for (let i = 1; i < points.length; i++) {
    const p = stars[points[i - 1]],
      q = stars[points[i]];
    length += gap(p, q);
    area += p[0] * q[1] - p[1] * q[0];
    if (i < points.length - 1) {
      const r = stars[points[i + 1]];
      if ((p[1] - q[1]) * (r[1] - q[1]) > 0) bends++;
    }
  }
  if (points[0] === points.at(-1)) return Math.abs(area) > 26 ? 'the Pocket Sea' : 'the Thimbleful';
  if (bends >= 3) return 'the Cat’s Comb';
  if (length / points.length > 6) return 'the Lightning Tree';
  if (bends === 2) return 'the Crooked Bridge';
  if (length < 10) return 'the Cot';
  return 'the Flight of the Moth';
}
export function nearerStar(p) {
  return stars.reduce((best, q, i) => (gap(p, q) < gap(p, stars[best]) ? i : best), 0);
}
