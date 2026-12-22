// A column records one beat of the instrument in Odd Volumes. A bent
// stylus sometimes misses the paper. Empty space is no evidence either way.
const count = 22,
  strip = 15;
export const slide = count - strip;
export const soundAt = (row, x) => (x >= 0 && x < row.length ? row[x] : null);
export function agrees(row, x, other, y) {
  for (let i = 0; i < count; i++) {
    const a = soundAt(row, i - x),
      b = soundAt(other, i - y);
    if (a && b && a !== b) return false;
  }
  return true;
}
const positions = Array.from({ length: slide + 1 }, (_, i) => i);
export function matches([record, lid, step]) {
  const allowed = (row) => positions.filter((x) => agrees(record, 0, row, x));
  const up = allowed(lid),
    down = allowed(step);
  const fits = up.flatMap((x) => down.filter((y) => agrees(lid, x, step, y)).map((y) => [x, y]));
  return { up, down, fits };
}
const cache = new Map();
export function rolls(seed) {
  const index = (seed >>> 7) & 63;
  if (cache.has(index)) return cache.get(index);
  let state = 917 + 1091 * index;
  const pick = (n) => {
    state = (1664525 * state + 1013904223) >>> 0;
    return Math.floor(n * (state / 4294967296));
  };
  for (let k = 0; k < 8192; k++) {
    const tune = Array.from({ length: count }, () => 1 + pick(3));
    const late = 14 + pick(4),
      early = late - 3 - pick(4);
    const right = late - 12,
      left = early - 8;
    if (left === right || left < 0 || left > slide) continue;
    const tear = (row, n) => {
      let lost = row.length - n;
      const copy = row.slice();
      while (lost > 0) {
        const j = pick(copy.length);
        if (copy[j]) {
          copy[j] = 0;
          lost--;
        }
      }
      return copy;
    };
    const bands = [
      tear(tune, 12),
      tear(tune.slice(right, right + strip), 9),
      tear(tune.slice(left, left + strip), 9),
    ];
    const { up, down, fits } = matches(bands);
    // Neither of the two short strips can be placed correctly in isolation.
    if (fits.length !== 1 || up.length < 2 || down.length < 2) continue;
    const result = { tune, bands, late, early, places: [right, left] };
    cache.set(index, result);
    return result;
  }
  throw Error('No unique printing in this edition');
}
