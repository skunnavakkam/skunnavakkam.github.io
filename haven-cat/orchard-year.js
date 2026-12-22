import { finale } from './orchard-state.js';
import { districts } from './orchard-land.js';
// Four cultivars and growing seasons specific to this little hill. A fruit
// collected at the end is an observation of the same trees the player tended.
export const sorts = ['', 'Russet', 'Lamplight', 'Limeleaf', 'Nightcap'];
export const rows = ['Red Row', 'the terrace', 'Lark Bank', 'High Row'];
export const roots = [1, 3, 4, 2];
export const colours = [0x796b47, 0xc73b29, 0xf1ac34, 0x9eb84b, 0x684071];
export const headTrees = [
  [33, 15],
  [44, 37],
  [31, 12],
  [32, 10],
];
export const CROP = 18,
  DRY = 24,
  SECOND = 30;
export const beds = [
  [0, 26.2, 30],
  [0, 34.9, 18.3],
  [1, 44.2, 27.4],
  [1, 17.3, 34.7],
  [2, 34.4, 34.1],
  [2, 18.6, 26.7],
  [3, 21.4, 16.1],
  [3, 31.7, 19.5],
];
// Each strip is rooted at the mouth of a real track to another part of
// the orchard. The tall gap is never the sole connection.
export const spans = [null, [2, 1], [0, 3], [1, 3]];
export const edges = [
  [0, 2],
  [2, 3],
  [3, 1],
  [1, 0],
];
export const names = ['Bay walk', 'The gap', 'Dogleg'];
export const bit = (mask, i) => !!(mask & (1 << i));
export function count(mask) {
  let n = 0;
  for (let b = mask >>> 0; b; b &= b - 1) n++;
  return n;
}
export function stage(s) {
  const n = s.step;
  const dry = (n >= DRY && n < finale) || (n === finale && s.cycle === 3);
  const bloom = (n >= 12 && n < CROP) || (n >= 26 && n < SECOND) || (n === finale && s.cycle === 1);
  const bare = (n >= 6 && n < 12) || (n === finale && s.cycle === 0);
  const fruit = (n >= CROP && n < DRY) || (n >= SECOND && n < finale) || (n === finale && s.cycle >= 2);
  const sun =
    s.dusk || n === 26 ? 3 : n === 31 ? 2 : n < 6 ? 1 : bare ? 5 : bloom ? 5 : n >= 31 && n < finale ? 1 : 0;
  const turf = bloom ? 2 : dry ? 4 : fruit ? 3 : bare ? 1 : 0;
  const period =
    n < 6
      ? 'Fallen apples'
      : bare
        ? 'First frost'
        : n === 26
          ? 'Night blossom'
          : bloom
            ? 'In flower'
            : dry
              ? fruit
                ? 'Last of summer'
                : 'Low water'
              : 'Apple time';
  return { dry, bloom, bare, fruit, sun, turf, period: n === 31 ? 'First rain' : period, rain: n === 31 };
}
// Slots fill across one course before the next. With two courses showing on
// each gate and seven measures, the last gate gets just one. No fluid timer.
export function flow(s, year = stage(s)) {
  const available = (year.dry ? 4 : 6) + count(s.spring & 6) + Number(s.step >= 8 && !bit(s.spring, 0));
  const open = [0, 0, 0, 0];
  let left = available;
  for (let height = 0; height < 3; height++)
    for (let i = 0; i < 4; i++)
      if (left > 0 && s.slats[i] > height) {
        open[i]++;
        left--;
      }
  const wet = open.map((n, i) => n + Number(bit(s.mats, i)) + Number(i === 1 && bit(s.spring, 0) && !n));
  return { available, open, left, wet };
}
export const joins = (a, b) => !!(a && b && a !== b && (a === 4 || b === 4 || Math.abs(a - b) === 1));
export function shade(s, i, year = stage(s)) {
  // Water stands in the low fields in the early spring. A raised windbreak
  // lets it drain, while a solid one wins on the open, sunburnt crest.
  if (bit(s.shelter, i)) return true;
  if (year.dry) return i === 1 || i === 3 || bit(s.vent, 0) ? s.winds[i] === 1 : s.winds[i] !== 0;
  return i === 0 || i === 2 ? s.winds[i] === 2 || bit(s.vent, 0) : s.winds[i] !== 0;
}
export function neighbours(s, i) {
  const banks = [];
  for (let n = 0; n < edges.length; n++) {
    if (!bit(s.strips, n)) continue;
    const [a, b] = edges[n];
    if (a === i) banks.push(b);
    else if (b === i) banks.push(a);
  }
  const link = spans[s.bridge];
  if (link && link.includes(i)) {
    const j = link[0] === i ? link[1] : link[0];
    if (!banks.includes(j)) banks.push(j);
  }
  return banks;
}
export function blossoms(s, i, reveal = true) {
  const locals = [roots[i], s.graft[i]];
  for (let j = i * 2; j < i * 2 + 2; j++) {
    if (s.planted === j + 1 && s.step >= DRY) {
      if (reveal) locals.push(s.seed);
    } else locals.push(s.cuts[j]);
  }
  return [...new Set(locals.filter(Boolean))];
}
export function donor(s, i, year = stage(s)) {
  const nearby = neighbours(s, i);
  const colony = (j) => bit(s.tubes | s.refuge, j) || (j === 2 && s.dead !== 2) || (j === 1 && bit(s.spring, 0));
  const homes = [i, ...nearby].filter(colony);
  const bees = homes.length > 0;
  const local = blossoms(s, i).filter((k) => joins(roots[i], k));
  const other = nearby.filter((j) => blossoms(s, j).some((k) => joins(roots[i], k)));
  let mask = Number(joins(roots[i], s.fed[i]));
  if (bees && local.length) mask |= 2;
  if (bees && other.length) mask |= 4;
  if (year.dry && bit(s.hollow, 2) && (i === 2 || nearby.includes(2)) && other.length) mask |= 8;
  return { mask, local, other, homes, bees };
}
// The sleeves preserve a print from opening morning even if a bundle or
// track is moved later. Each nibble is the pollen collected on one row.
export function firstDust(s) {
  let dust = 0;
  for (let i = 0; i < 4; i++) {
    if (!donor(s, i).bees) continue;
    const choices = blossoms(s, i).concat(...neighbours(s, i).map((j) => blossoms(s, j)));
    const pollen = choices.find((x) => x !== roots[i]) ?? roots[i];
    dust |= pollen << (4 * i);
  }
  return dust;
}
export function harvest(s, year = stage(s)) {
  const { wet } = flow(s, year);
  const result = { yield: [], wet, flower: [], frost: 0, loss: 0, total: 0, bet: s.pledge };
  for (let i = 0; i < 4; i++) {
    const { mask } = donor(s, i, year);
    const warm = s.step === 17 ? !bit(s.frostmark, i) : shade(s, i, year),
      net = bit(s.nets, i);
    const thirst = [2, 1, 1, 2][i] + Number(year.dry);
    const damp = wet[i] > thirst + 1;
    const taken = net ? year.dry && !bit(s.filters, i) : (i === 0 || i === 3) && s.pest !== 2;
    result.flower.push(mask);
    if (!warm) result.frost |= 1 << i;
    if (taken) result.loss |= 1 << i;
    // Hand work can rescue a few trusses. A compatible local graft and a
    // pollinator path together support the larger yield.
    const sets = mask & 14 ? 3 + Number(count(mask) > 1) : mask ? 2 : 0;
    let amount = !mask || !wet[i] ? 0 : sets + Number(warm) + Number(wet[i] === thirst);
    if (!warm) amount--;
    if (taken) amount--;
    if (damp || wet[i] < thirst) amount--;
    if (i === 3 && s.cut === 1) amount--;
    const value = Math.max(0, Math.min(6, amount));
    result.yield.push(value);
    result.total += value;
  }
  if (year.dry && s.pest === 2 && result.total) {
    const i = result.yield.indexOf(Math.max(...result.yield));
    result.yield[i]--;
    result.total--;
  }
  return result;
}
export const biggest = (crop) => Math.max(...crop.yield);
export function fruitReport(crop, i) {
  const baskets = crop.yield[i];
  const part = baskets === 1 ? 'one basket' : baskets + ' baskets';
  const detail = !crop.flower[i]
    ? 'No pips formed.'
    : !crop.wet[i]
      ? 'Dry to the root.'
      : bit(crop.frost, i)
        ? 'Brown at the edges.'
        : bit(crop.loss, i)
          ? 'Little bites all along the row.'
          : crop.flower[i] === 1
            ? 'Only the hand ties bore fruit.'
            : 'The open branches bent too.';
  return rows[i][0].toUpperCase() + rows[i].slice(1) + ' gave ' + part + '. ' + detail;
}
export function woodState(s, id, year = stage(s)) {
  const key = ['old', 'mill', 'crab', 'high'][id];
  const trees = [6, 4, 3, 6][id];
  const crop = year.fruit ? (s.step === finale ? harvest(s, year) : s.step >= SECOND ? s.last : s.first) : null;
  const apples = {},
    newTrees = {};
  if (crop)
    for (let i = 0; i < trees; i++) {
      const gone = id === 3 && i === 4 && s.cut === 1;
      apples[key + i] = gone ? 0 : Math.max(0, Math.ceil((crop.yield[id] * 3 - i) / trees));
    }
  for (let i = 0; i < beds.length; i++) {
    const [where, x, z] = beds[i];
    if (where !== id) continue;
    const seeded = s.planted === i + 1;
    const type = seeded ? s.seed : s.cuts[i];
    const mature = s.step >= DRY;
    const size = seeded
      ? mature
        ? 0.771
        : s.step >= CROP
          ? 0.374
          : s.step >= 12
            ? 0.229
            : s.step >= 6
              ? 0.139
              : 0
      : 0.411;
    const name = 'bed' + i;
    newTrees[name] = { x, z, size: type ? size : 0, kind: type - 1 };
    if (crop && type && size > 0.24)
      apples[name] = crop.yield[id]
        ? Math.max(1, Math.floor(crop.yield[id] / 2))
        : Number(seeded && s.step >= SECOND && s.step < finale);
  }
  if (id === 2) newTrees.snag = { x: 21.4, z: 19.67, size: s.dead === 2 ? 0 : 1.17, kind: 3, dead: true };
  if (id === 3) newTrees.high4 = { x: 26.616, z: 22.913, size: s.cut === 1 ? 0 : 1.342, kind: 1 };
  return { newTrees, apples };
}
export const groveLine = (s, i) => {
  const path = neighbours(s, i).map((j) => districts[j]);
  const stock = blossoms(s, i, s.step >= 28)
    .map((x) => sorts[x])
    .join(', ');
  return (
    rows[i][0].toUpperCase() +
    rows[i].slice(1) +
    ' grows ' +
    stock +
    '. ' +
    (path.length ? 'Flowering tracks to ' + path.join(' and ') + '.' : 'No flowering track.')
  );
};
