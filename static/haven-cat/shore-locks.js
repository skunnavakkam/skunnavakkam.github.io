// Four shells divide one stream. The old drawbridge has a wider drum on
// the east axle. Too much of the water at either wheel leaves a dry keel.
export const inlet = 53.113;
export const taps = [
  [inlet, 29.157],
  [51.523, 28.237],
  [54.702, 28.237],
  [inlet, 27.229],
];
export const sluices = (raw) =>
  taps.map((_, i) => (Number.isInteger(raw?.[i]) && raw[i] >= 0 && raw[i] < 3 ? raw[i] : [0, 0, 2, 0][i]));
export const turn = (gates, i) => gates.map((q, k) => (i === k ? (q + 1) % 3 : q));
export function current(gates) {
  const [y, l, r, b] = gates;
  const west = [0.302, 0.5, 0.698][y],
    east = 1 - west;
  const left = west * [0.273, 0.49, 0.772][l],
    right = east * [0.218, 0.502, 0.742][r];
  const reservoir = 1 - left - right;
  const transfer = b === 1 ? 0 : Math.min(0.203, reservoir * 0.343);
  const wReturn = b === 0 ? transfer : 0,
    eReturn = b === 2 ? transfer : 0;
  const middle = reservoir - transfer;
  const L = left + wReturn,
    R = right + eReturn;
  const pull = [L * 0.807, R * 1.103];
  const slant = pull[0] - pull[1];
  const height = Math.min(...pull);
  const stuck = height < 0.218 ? 'low' : Math.abs(slant) > 0.045 ? 'tilt' : middle < 0.34 ? 'dry' : '';
  const amount = [1, west, east, left, right, west - left, east - right, wReturn, eReturn, L, R, middle];
  return { pull, middle, slant, height, stuck, amount };
}
