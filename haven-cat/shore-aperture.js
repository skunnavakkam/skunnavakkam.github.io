// An inverted camera-obscura image. The same three survey boards exist
// outdoors, in full size, on the approach to Seabird Basin.
export const boards = [
  { name: 'tern', color: '#2c8287', x: 127.683, y: 5.418, z: 11.968, w: 1.924 },
  { name: 'sun', color: '#efab35', x: 137.813, y: 6.137, z: 7.731, w: 2.27 },
  { name: 'pennant', color: '#c94931', x: 147.734, y: 4.043, z: 11.707, w: 1.713 },
];
export const silk = { x: 137.092, y: 4.556, w: 8.045, h: 2.861 };
export const holeZ = 29.831;
export const holes = [5, 4, 5];
export const setting = [2, 2, 3];
export const pin = (v) => [136.132 + 0.403 * v[0], 3.873 + 0.392 * v[1], holeZ];
export const screenZ = (v) => 33.273 + 0.395 * v[2];
export function project(v, board) {
  const [u, h, z] = pin(v);
  const k = (screenZ(v) - z) / (z - board.z);
  return { x: u + k * (u - board.x), y: h + k * (h - board.y), w: board.w * k };
}
export const outlines = boards.map((b) => project(setting, b));
export function aligned(v) {
  return boards.every((b, i) => {
    const p = project(v, b),
      q = outlines[i];
    return Math.hypot(p.x - q.x, p.y - q.y) < 0.074;
  });
}
export function stepAperture(v, j) {
  const next = v.slice();
  next[j] = (v[j] + 1) % holes[j];
  return next;
}
