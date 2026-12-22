// A stem just beginning to open stays just ahead of its neighbours.
// Visitors need an actual open flower, regardless of the player's wager.
import { unit, smooth } from './fieldguide-habitat.js';
export const openOrder = (s) => {
  const first = (s.seed >>> 3) % 3;
  const next = (first + (s.seed & 1 ? 1 : 2)) % 3;
  return [first, next, 3 - first - next];
};
export const routeOrder = (s) => {
  const observed = (s.seed >>> 1) & 1;
  const switchAt = (s.seed >>> 4) % 3;
  return [0, 1, 2].map((i) => (i === switchAt ? 1 - observed : observed));
};
export const frequent = (s) => (s.seed >>> 1) & 1;
export const hostIndex = (s) => (s.seed >>> 6) % 3;
export function petal(s, id, i, time) {
  const rank = openOrder(s).indexOf(i);
  const start = [0.321, 0.151, 0.021][rank];
  if (id === 'forecast' || id === 'promise' || (id === 'bloom' && !s.guess)) return start;
  if (id !== 'bloom') return 1;
  const v = smooth((time - 1.482 - rank * 5.31) / 4.126);
  return unit(start + (1 - start) * v);
}
