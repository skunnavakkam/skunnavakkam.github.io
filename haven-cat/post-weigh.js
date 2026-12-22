// Each bit is one possible explanation. Bits 0..11 mean extra weight,
// 12..23 mean missing weight. A correct hunch alone can't open a letter.
export const size = 12,
  full = (1 << (2 * size)) - 1,
  none = '0'.repeat(size);
export const caseAt = (seed) => ((seed % 24) * 7 + Math.floor(seed / 511) + 11) % 24;
export const fruitNo = (entry) => entry % size;
export const heavy = (entry) => entry < size;
export const reading = (row, entry) => {
  const pan = row[fruitNo(entry)];
  return pan === '0' ? 0 : (pan === '1') === heavy(entry) ? 1 : -1;
};
export function validPan(row) {
  return typeof row === 'string' && /^[012]{12}$/.test(row);
}
export function groups(row) {
  const left = [],
    right = [];
  for (let j = 0; j < size; j++) {
    if (row[j] === '1') left.push(j + 1);
    if (row[j] === '2') right.push(j + 1);
  }
  return [left, right];
}
export function testable(row) {
  if (!validPan(row)) return false;
  const [l, r] = groups(row);
  return l.length > 0 && l.length === r.length;
}
export function consider(mask, row, sign) {
  let possible = 0;
  for (let i = 0; i < 24; i++) if (mask & (1 << i) && reading(row, i) === sign) possible |= 1 << i;
  return possible;
}
export function trials(mask) {
  const count = [];
  for (let j = 0; j < 24; j++) if (mask & (1 << j)) count.push(j);
  return count;
}
export function recall(state, entry) {
  // Recompute, don't trust a stored answer. Only comparisons which actually
  // cut down the set of explanations are needed (at most 23).
  let mask = full;
  const log = [];
  for (let n = 0; n < 23; n++) {
    const row = state['plate' + n];
    if (!testable(row)) break;
    const sign = reading(row, entry);
    const next = consider(mask, row, sign);
    if (mask !== next) log.push({ row, sign });
    mask = next;
  }
  const count = Number.isInteger(state.dips) ? Math.min(99999, Math.max(log.length, state.dips)) : log.length;
  const row = validPan(state.load) ? state.load : none;
  const recent = [];
  for (let j = Math.max(0, count - 4); j < count; j++) {
    const weigh = state['recent' + (j % 4)];
    if (testable(weigh)) recent.push({ row: weigh, sign: reading(weigh, entry), n: j + 1 });
  }
  return { mask, row, count, log, recent };
}
export function compare(book, state, entry) {
  const { row, mask, count } = book;
  if (!testable(row)) return null;
  const sign = reading(row, entry);
  const next = consider(mask, row, sign);
  if (mask !== next) {
    state['plate' + book.log.length] = row;
    book.log.push({ row, sign });
  }
  book.mask = next;
  book.count = state.dips = Math.min(99999, count + 1);
  state['recent' + (count % 4)] = row;
  book.recent.push({ row, sign, n: book.count });
  if (book.recent.length > 4) book.recent.shift();
  return sign;
}
export function supported(book, index) {
  if (!(book.mask & (1 << index))) return 'wrong';
  return book.mask === 1 << index ? 'proved' : 'open';
}
