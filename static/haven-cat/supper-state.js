// Only the current work surface and the meal actually served survive.
// Never import text, coordinates, instructions or cached journal entries.
export const dishes = [
  ['The polite piece', { heard: 3, cut: [1, 7, 6] }],
  ['Ninety-four layers', { seen: 3, stack: [0, 119, 66], folds: 255 }],
  ['Under the blankets', { seen: 3, low: 8, high: [0, 8, 3], steps: 255 }],
  ['Above the snowline', { seen: 7, head: 8, grated: [1, 511, 1], turns: 255 }],
  ['The Cheese Cup', { heard: 7, bet: 3, first: 3, second: 3, beat: 7, offer: 3 }],
  ['A very clean spoon', { seen: 7, set: [0, 7, 7], tests: 255, pour: 255 }],
  ['A jar of peel', { heard: 7, roll: 4, peel: 8, wide: 2, hurt: 8, pressed: 1, juice: 8 }],
  ['Holes in the crown', { heard: 7, mask: [0, 255, 27], strikes: 255 }],
  ['A recipe in butter', { seen: 7, arrangement: 719, taken: 6, swaps: 255 }],
  ['Playing with fire', { seen: 7, face: 2, crust: 8, apple: 8, cream: 8, moves: 255 }],
  ['An extra drop', { seen: 7, pick: 4, milk: [0, 12, 12], jelly: 7, snow: 5, hat: 3, moves: 255 }],
  ['Three strands', { seen: 7, code: 63, length: 6 }],
  ['The piece nobody wants', { seen: 7, code: 31, length: 5 }],
  ['Two plums', { seen: 7, first: 1, spice: [0, 6, 3], tied: 1, attempted: 3 }],
  ['Cold corners', { seen: 7, taste: 3, word: 3 }],
  ['A little less elbow', { seen: 7, code: 255, length: 4 }],
  ['All the wrong places', { seen: 31, cuts: [0, 4094, 292] }],
  ['Dinner for one more', { seen: 15, flavors: [0, 728, 476], latch: 1, trial: 7 }],
  ['Turn while seated', { seen: 7, code: 16777215, length: 24 }],
  ['The last inch', { seen: 3 }],
  ['Breakfast', { upper: 7, lower: 7, top: 6, base: 6, served: 255, pleased: 7, last: 7 }],
];
export const last = dishes.length - 1;

function between(n, min = 0, max = 255, other = 0) {
  return Number.isSafeInteger(n) && n >= min && n <= max ? n : other;
}

export function cleanPan(index, raw) {
  const pan = { faults: between(raw?.faults) };
  for (const [key, bounds] of Object.entries(dishes[index][1])) {
    pan[key] = Array.isArray(bounds) ? between(raw?.[key], ...bounds) : between(raw?.[key], 0, bounds);
  }
  if (raw && !consistent(index, pan)) return cleanPan(index);
  return pan;
}

// A corrupted table can lose its current setting, but never a completed
// meal. Verify relationships the individual bounded counters can't express.
function consistent(i, p) {
  if (i === 3) return !!(p.grated & 1) && !!(p.grated & (1 << p.head));
  if (i === 4) {
    if (!p.first) return !p.beat && !p.second;
    if (!p.bet) return false;
    if (!p.second) return !p.beat;
    if (p.second !== (p.first % 3) + 1) return false;
    const current = 1 << (p.first - 1);
    return p.beat === current || p.beat === (current | (1 << (p.second - 1))) || p.beat === 7;
  }
  if (i === 10) return p.milk + p.jelly + p.snow + p.hat === 12 && (p.seen & 1 || (!p.hat && p.pick !== 4));
  if (i === 11 || i === 12 || i === 18) return p.code < 2 ** p.length;
  if (i === 15) {
    const who = Array.from({ length: p.length }, (_, j) => (p.code >> (2 * j)) & 3);
    return p.code < 4 ** p.length && new Set(who).size === p.length;
  }
  if (i === 16) {
    let n = p.cuts,
      used = 0;
    while (n) {
      n &= n - 1;
      used++;
    }
    return !(p.cuts & 1) && used <= 3;
  }
  return true;
}

export function readThread(raw) {
  const meals = [];
  if (Array.isArray(raw?.meals))
    for (const m of raw.meals.slice(0, last)) {
      if (!m || typeof m !== 'object' || between(m.grade, 1, 3) === 0) break;
      meals.push({ style: between(m.style), grade: m.grade, salt: between(m.salt), faults: between(m.faults) });
    }
  const round = meals.length;
  return {
    begun: raw?.begun === true || round > 0,
    meals,
    round,
    pan: cleanPan(round, raw?.round === round ? raw.pan : null),
  };
}
