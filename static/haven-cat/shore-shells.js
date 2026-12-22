// A vacancy can move either way around the three pools. A tenant will only
// exchange a house for one closer to its own size. Both possible orders work.
export const basins = [
  [23.101, 21.982],
  [26.168, 18.619],
  [29.321, 22.136],
];
export const pools = ['Star Pool', 'Moon Pool', 'Sun Pool'];
export const marks = ['star', 'moon', 'sun'];
export const feet = 1.838;
export const tenants = [
  [0, 2],
  [1, 2],
  [0, 1],
  [1, 0],
  [2, 1],
  [2, 0],
];
export function opening(hoods, pool) {
  return (pool + (hoods & (1 << pool) ? 1 : 2)) % 3;
}
export function vacancy(state, hoods) {
  const [big, small] = tenants[state];
  const empty = 3 - big - small;
  const source = opening(hoods, empty);
  if (opening(hoods, source) !== empty) return null;
  const id = big === source ? 0 : 1;
  if (id === 0 ? source > empty : source < empty) return null;
  const next = tenants.findIndex(([u, v]) => (id === 0 ? u === empty && v === small : v === empty && u === big));
  return next === -1 ? null : { source, target: empty, id, next };
}
export function footprint(i, r) {
  const [x, z] = basins[i];
  const dx = x - 26.19,
    dz = z - 20.885;
  const d = Math.hypot(dx, dz);
  return [x + (r * dx) / d, z + (r * dz) / d];
}

export function paddle(i) {
  return i === 1 ? [27.324, 17.579] : footprint(i, 1.355);
}
