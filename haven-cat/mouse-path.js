// A continuous run inside the west and north walls of the inn. "u" is
// distance along the skirting, measured from the courtyard door. The
// camera unfolds the corner as the mouse passes the old heating pipe.
export const corner = 9.6,
  length = corner + 19.57,
  width = 0.229,
  head = 0.142;
export const holes = [
  ['Courtyard', 0.76, -1],
  ['Lounge', 2.97, 1],
  ['Rose trellis', 6.71, -1],
  ['Laundry yard', corner + 2.721, -1],
  ['The sofa', corner + 7.524, 1],
  ['North walk', corner + 11.212, -1],
  ['Front desk', corner + 16.966, 1],
].map(([name, u, side], id) => {
  const west = u < corner;
  const x = west ? 0 : u - corner,
    z = west ? 7.1 - u : -2.5;
  const dx = west ? side : 0,
    dz = west ? 0 : side;
  return { id, name, u, x, z, side, dx, dz, west, at: west ? z : x };
});
export function pointAlong(u) {
  return u < corner ? [0, 7.1 - u] : [u - corner, -2.5];
}
export function wallAt(p) {
  if (p.y > 0.095 || p.y < -0.04) return;
  for (const q of holes) {
    const x = p.x - q.x,
      z = p.z - q.z,
      facing = x * q.dx + z * q.dz;
    if (facing < 0.141 || facing > 1.038) continue;
    const side = Math.abs(z * q.dx - x * q.dz);
    if (side < 0.59 && Math.hypot(side * 1.42, facing) < 1.052) return q;
  }
}
export function inWall(raw) {
  if (
    !raw ||
    !Number.isInteger(raw.door) ||
    !holes[raw.door] ||
    !Number.isFinite(raw.u) ||
    raw.u < 0 ||
    raw.u > length
  )
    return;
  return { door: raw.door, u: raw.u, high: !!raw.high, rat: !!raw.rat, left: !!raw.left };
}
