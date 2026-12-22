// Photo coordinates are relative to the centre of the exposed paper.
// Each source frame is 864 px square. The seam between room and reflection
// is the right-hand edge of the negative, even on an off-centre print.
export const width = 1512,
  height = 780,
  size = 864;
export const half = width / 2,
  end = height / 2;
export const limit = (v, r) => Math.min(r, Math.max(-r, v));
export const reach = 242;
const ear = { x: 348, y: 171, r: 51 };
const extras = [
  { x: 408, y: 411, r: 35 }, // pendant
  { x: 465, y: 620, r: 44 }, // sock
  { x: 709, y: 521, r: 51 }, // clasp
  { x: 178, y: 463, r: 37 }, // lid
];

export function negative(seed) {
  const shift = ((seed >>> 4) % 51) - 25;
  const slope = ((seed & 1 ? 1 : -1) * (13 + ((seed >>> 10) % 7))) / end;
  const cos = 1 / Math.sqrt(1 + slope * slope),
    sin = slope * cos;
  const i = (seed >>> 14) % extras.length;
  const j = (i + 1 + ((seed >>> 18) % 3)) % extras.length;
  const patches = [ear, extras[i], extras[j]];
  const points = patches.map(({ x, y, r }) => {
    const u = size - x,
      v = y - size / 2;
    const spot = (a) => [shift + cos * a + sin * v, -sin * a + cos * v];
    return { left: spot(-u), right: spot(u), r };
  });
  return { shift, sin, cos, patches, points, top: shift - end * slope, bottom: shift + end * slope };
}

// A pin on either half identifies the same discrepancy. A second pin on
// its reflection cannot be used to account for a different brush stroke.
export function inspect(frame, glass) {
  if (glass.marks.length !== 3) return 'short';
  const drift = Math.max(Math.abs(glass.top - frame.top), Math.abs(glass.bottom - frame.bottom));
  if (drift > 16) return 'tilted';
  const hit = ({ left, right, r }) =>
    glass.marks.some(([x, y]) => [left, right].some(([a, b]) => Math.hypot(a - x, b - y) <= r + 24));
  return frame.points.every(hit) ? 'matched' : 'uncertain';
}

export function readGlass(work) {
  const marks = [];
  if (typeof work.circles === 'string')
    for (const word of work.circles.split(',')) {
      if (!/^\d{1,7}$/.test(word)) continue;
      const x = (Number(word) % (width + 1)) - half,
        y = Math.floor(Number(word) / (width + 1)) - end;
      if (y <= end && marks.length < 3) marks.push([x, y]);
    }
  const grip = (x, home) => (Number.isSafeInteger(x) ? limit(x, reach) : home);
  return { top: grip(work.topGrip, -120), bottom: grip(work.footGrip, 69), lifted: !!work.lifted, marks };
}
export function storeGlass(work, glass) {
  work.topGrip = Math.round(glass.top);
  work.footGrip = Math.round(glass.bottom);
  work.lifted = glass.lifted;
  work.circles = glass.marks.map(([x, y]) => Math.round(x) + half + (width + 1) * (Math.round(y) + end)).join(',');
}
// Reflect through the movable line connecting the two grips.
export function reflect(x, y, glass) {
  const slope = (glass.bottom - glass.top) / height;
  const d = (2 * (x - glass.top - slope * (y + end))) / (1 + slope * slope);
  return [x - d, y + slope * d];
}
