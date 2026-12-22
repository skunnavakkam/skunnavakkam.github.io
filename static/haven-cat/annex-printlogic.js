// Copper seals accumulate down each line of copies. A sheet is an
// immediate source only when it lacks exactly one of its child's marks.
export const books = ['Reed', 'Salt', 'Elm', 'Marsh', 'Quay', 'Pine', 'Dune', 'Larch'];
export const imprint = [34, 2, 0, 18, 4, 21, 5, 42];
export const devices = ['sun', 'moon', 'sail', 'rose', 'bird', 'leaf'];
export const readSeals = (i) => devices.filter((_, n) => imprint[i] & (1 << n)).join(' · ') || 'Plain paper';
export function sourceOf(child, older) {
  const mark = imprint[child],
    root = imprint[older];
  if (typeof mark !== 'number' || typeof root !== 'number') return false;
  const added = mark ^ root;
  return (root & mark) === root && added !== 0 && (added & (added - 1)) === 0;
}
export function linesOfDescent(edges) {
  let missing = 0,
    root = 0,
    bad = 0;
  for (let i = 0; i < books.length; i++) {
    const before = edges[i] - 1;
    if (!imprint[i] && before < 0) root++;
    else if (before < 0) missing++;
    else if (!sourceOf(i, before)) bad++;
  }
  return { missing, bad, won: root === 1 && !missing && !bad };
}

// Each packet records the positions of all twelve seeds. Reconstruct
// what the witness can actually know, independently of the player's guess.
export const breeds = [
  'Aster',
  'Birch',
  'Clover',
  'Dahlia',
  'Elder',
  'Flax',
  'Gorse',
  'Holly',
  'Iris',
  'Jasmine',
  'Kelp',
  'Linden',
];
export const seedTruth = (s) => 2 * ((7 + 5 * s.wager + 3 * s.bet) % 12) + ((s.wager + s.bet) % 2);
export const packedPan = (trays) => trays.reduceRight((v, pan) => v * 3 + pan, 0);
export function unpackPan(token) {
  return Array.from({ length: 12 }, (_, i) => Math.floor(token / 3 ** i) % 3);
}
export function tiltOf(trays, answer) {
  const side = [0, 1, -1][trays[answer >> 1]];
  return side ? (answer % 2 ? -side : side) : 0;
}
export const balancedPans = (trays) => trays.includes(1) && trays.reduce((n, p) => n + [0, 1, -1][p], 0) === 0;
export function alternatives(s) {
  const truth = seedTruth(s);
  let mask = (1 << 24) - 1;
  for (const test of s.weighings) {
    if (!test) break;
    const trays = unpackPan(test);
    if (!balancedPans(trays)) continue;
    const result = tiltOf(trays, truth);
    for (let answer = 0; answer < 24; answer++) if (tiltOf(trays, answer) !== result) mask &= ~(1 << answer);
  }
  return mask;
}

// Word blocks have two possible orientations. The composing stick grips
// everything to the left of a catch, inverts it, and drops it into place.
export const headline = ['ALL', 'THE', 'HANDS', 'THAT', 'MADE', 'THIS', 'HOUSE'];
export const initialType = [-3, 7, -1, -4, 2, -6, 5].map((v) => v + 7);
export function reverseType(blocks, n) {
  return [
    ...blocks
      .slice(0, n)
      .reverse()
      .map((v) => 14 - v),
    ...blocks.slice(n),
  ];
}
export const setType = (blocks) => blocks.every((v, i) => v === 14 - i);
export const readType = (blocks) =>
  blocks
    .toReversed()
    .map((v) => headline[Math.abs(v - 7) - 1] + (v < 7 ? '↓' : ''))
    .join(' ');

// Cat calls travel through the full intersecting galleries. Rat calls
// reflect just once in the neighbouring cavities, including the corners.
export const leaks = [1, 11, 12, 16, 27, 31, 35];
export const gridTag = (i) => String.fromCharCode(65 + Math.floor(i / 6)) + ((i % 6) + 1);
export function listenAt(i, damage = leaks) {
  const x = i % 6,
    z = Math.floor(i / 6);
  let row = 0,
    column = 0,
    neighbours = 0;
  for (const f of damage) {
    const dx = Math.abs(x - (f % 6)),
      dz = Math.abs(z - Math.floor(f / 6));
    if (!dx) column++;
    if (!dz) row++;
    if (Math.max(dx, dz) === 1) neighbours++;
  }
  return { row, column, neighbours };
}
export const remainingLeaks = (plugs) => leaks.reduce((n, i) => n + Number(!plugs[i]), 0);

// The bookcase and type chest ride opposite sides of a rocking floor.
// Weight at the fulcrum cancels. The sling bears three units directly.
export const lead = [2, 3, 5];
export function displacement(s, paws = 0) {
  let books = s.saved ? 0 : s.sling ? 4 : s.wet ? 9 : 7;
  let chest = s.safe ? 5 : 7;
  for (const [i, value] of lead.entries()) {
    if (s.ballast[i] === 1) books += value;
    if (s.ballast[i] === 2) chest += value;
  }
  if (paws < 0) books -= paws;
  if (paws > 0) chest += paws;
  return { books, chest, difference: books - chest };
}

export const air = [1, 2, 3, 7, 8, 6, 7, 4, 3, 2, 1, 7, 5, 1];
export const measures = [2, 5, 0, 4, 1, 3].map((k) => air.slice(k * 2, k * 2 + 4));
export const register = (n) => (!n ? '–' : (n < 5 ? 'L' : 'H') + (((n - 1) % 4) + 1));
export const staff = (notes) => notes.map(register).join('   ');

// Three simultaneous paths cross at different heights. Turning one
// carriage advances all its shutters, including the open slot.
export const towers = [0, 1, 2, 5, 6, 7, 8, 10, 13, 14];
export const originalGlasses = [2, 1, 2, 0, 0, 2, 0, 2, 2, 0];
export const emitters = [2, 5, 11],
  readers = [9, 12, 6];
export function mouth(port) {
  const edge = port >> 2,
    i = port % 4;
  return [edge === 3 ? -0.744 : edge === 1 ? 3.744 : i, edge === 0 ? -0.744 : edge === 2 ? 3.744 : i];
}
export function glassAt(glasses, h, i) {
  return (glasses[i] + 3 - h) % 3;
}
const dx = [0, 1, 0, -1],
  dz = [-1, 0, 1, 0];
export function colourRay(glasses, h) {
  const start = emitters[h],
    path = [mouth(start)];
  let dir = (start >> 2) ^ 2;
  let x = Math.round(path[0][0] + dx[dir]),
    z = Math.round(path[0][1] + dz[dir]);
  // A reversible ray from outside cannot enter a cycle.
  for (let steps = 0; steps < 64; steps++) {
    const j = towers.indexOf(x + 4 * z);
    if (j >= 0) {
      const bend = glassAt(glasses, h, j);
      if (bend) {
        path.push([x, z]);
        dir ^= bend === 1 ? 1 : 3;
      }
    }
    x += dx[dir];
    z += dz[dir];
    if (x < 0 || x > 3 || z < 0 || z > 3) {
      const exit = 4 * dir + (dir % 2 ? z : x);
      path.push(mouth(exit));
      return { exit, path, lit: exit === readers[h] };
    }
  }
  return { exit: -1, path, lit: false };
}
export const exposed = (glasses) => emitters.every((_, h) => colourRay(glasses, h).lit);

export const anneal = [7, 4, 3, 2];
export function heatTransfer(temperatures, key) {
  const next = temperatures.slice();
  if (key === 0) {
    if (next[0] > 6) return null;
    next[0] += 3;
  } else if (key === 4) {
    if (next[3] < 2) return null;
    next[3] -= 2;
  } else {
    const amount = Math.trunc((next[key - 1] - next[key]) / 2);
    if (!amount) return null;
    next[key - 1] -= amount;
    next[key] += amount;
  }
  return next;
}
export const fired = (current) => anneal.every((v, i) => current[i] === v);
