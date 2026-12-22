// Each nibble is an actual cutting, not the hook's position on the board.
export const cuts = [5, 10, 4, 3, 8, 15, 2, 9, 14, 1, 12, 7, 0, 11, 6, 13];
export const lock = (r) => ((r.data.seed >>> 6) ^ (r.data.seed >>> 13)) & 15;
export function shared(a, b) {
  let k = 4;
  for (let d = a ^ b; d; d >>= 1) k -= d & 1;
  return k;
}
export const traits = (n) => [
  n & 1 ? 'Silver' : 'Brass',
  n & 2 ? 'diamond' : 'round',
  n & 4 ? 'long' : 'short',
  n & 8 ? 'two teeth' : 'one tooth',
];
export const description = (n) => traits(n).join(' · ');
export const visited = (work) => [
  ...new Set([...(String(work.tried || '').match(/\b[0-9a-f]+\b/)?.[0] || '')].map((p) => parseInt(p, 16))),
];
