import {
  treeStart,
  salineBeds,
  sluices,
  neighbours,
  pushPlanter,
  observation,
  release,
} from './annex-rainlogic.js';
import { capWalk, traffic, cards } from './annex-waterlogic.js';
import { initialType, originalGlasses, unpackPan, balancedPans, alternatives } from './annex-printlogic.js';
// No DOM or renderer here. Save fields are explicitly whitelisted, including
// individual switches; no player-controlled strings make it to a label.
const marks = [
  'met',
  'ledger',
  'forecast',
  'fern',
  'image',
  'sun',
  'shortcut',
  'post',
  'mercury',
  'linen',
  'tare',
  'relay',
  'safelight',
  'brake',
  'stylus',
  'live',
  'witness',
  'descent',
  'survey',
  'keel',
  'dye',
  'hull',
  'dew',
  'wind',
  'lock',
  'span',
  'drum',
  'weave',
  'pump',
  'under',
  'charged',
  'hatch',
  'capped',
  'partial',
  'clear',
  'landing',
  'seed',
  'proof',
  'refuge',
  'root',
  'glass',
  'catalogue',
  'seal',
  'chart',
  'binding',
  'ferry',
  'bureau',
  'spinning',
  'kite',
  'sedge',
  'almanac',
  'reverse',
  'salt',
  'cloud',
  'header',
  'census',
  'outside',
  'remote',
  'inquiry',
  'coupled',
  'brace',
  'bypass',
  'verified',
  'observed',
  'emptyTrial',
  'lostRain',
  'heldRain',
  'experiment',
  'wet',
  'sling',
  'safe',
  'saved',
  'reunion',
  'plates',
  'settled',
  'print',
  'portrait',
  'opened',
  'storm',
  'primed',
  'complete',
  'sharedPlum',
];
const numbers = {
  reader: 3,
  unlisted: 2,
  draught: 63,
  orrery: 5004,
  winding: 16,
  pins: 3,
  shunts: 15,
  citation: 8,
  forecastRain: 3,
  cargo: 3,
  charge: 1,
  impressions: 3,
  likeness: 3,
  leaves: 63,
  lace: 8,
  axes: 4095,
  keys: 3,
  knots: 8,
  chamber: 2,
  head: 2,
  cart: 24,
  goods: 7,
  tincture: 127,
  trial: 3,
  tide: 2,
  vents: 15,
  floor: 3,
  wager: 3,
  bet: 2,
  end: 2,
  portraits: 15,
  fernry: 15,
  shutter: 63,
  iris: 255,
  parcel: 63,
  balance: 31,
  tareBar: 7,
  horn: 3,
  spool: 15,
};
const vectors = {
  gates: [15, 3],
  plants: [3, 35, treeStart],
  pruning: [64, 12],
  seen: [4, 4095],
  line: [8, 8],
  observations: [8, 511],
  tape: [8, 3, [0, 1, 0, 3, 2, 0, 0, 0]],
  samples: [6, 127],
  trays: [12, 2],
  echoes: [36, 1],
  hymn: [14, 8],
  plugs: [36, 1],
  weighings: [24, 531440],
  caps: [21, 25],
  weft: [6, 9],
  edges: [8, 8],
  glasses: [10, 2, originalGlasses],
  type: [7, 14, initialType],
  album: [4, 4],
  heat: [4, 9],
  cool: [4, 9],
  hauls: [15, 7],
  ballast: [3, 2],
  tiles: [9, 8, [0, 1, 2, 3, 4, 5, 6, 7, 8]],
  dark: [3, 5],
  wires: [6, 6],
  bottles: [3, 8, [8, 0, 0]],
};
export function readThread(raw) {
  const clean = {};
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const take = (n, cap, fallback = 0) => (Number.isInteger(n) && n >= 0 && n <= cap ? n : fallback);
  for (const key of marks) clean[key] = src[key] === true;
  for (const [key, max] of Object.entries(numbers)) clean[key] = take(src[key], max);
  for (const [key, [count, max, initial]] of Object.entries(vectors)) {
    const arr = Array.isArray(src[key]) ? src[key] : [];
    clean[key] = Array.from({ length: count }, (_, i) => take(arr[i], max, initial?.[i]));
  }
  if (![0, 1, 3, 4, 7, 9, 10, 11, 14, 16, 18, 19, 20, 21, 22, 24].includes(src.cart)) clean.cart = 10;
  const used = new Set();
  clean.wires = clean.wires.map((v) => {
    if (!v || used.has(v)) return 0;
    used.add(v);
    return v;
  });
  // Rows with a fixed ordering never include duplicate or phantom entries.
  const unique = (row, keep = Boolean) => {
    const compact = [...new Set(row.filter(keep))];
    return row.map((_, i) => compact[i] || 0);
  };
  clean.line = unique(clean.line);
  clean.album = unique(clean.album, (n) => n > 0 && !!(clean.portraits & (1 << (n - 1))));
  clean.samples = unique(clean.samples);
  clean.weft = clean.weft.map((n, i) => n % cards[i].length);
  clean.caps.fill(0, capWalk(clean.caps).length);
  clean.hauls.fill(0, traffic(clean.hauls).turns);
  const empty = clean.hymn.indexOf(0);
  if (empty >= 0) clean.hymn.fill(0, empty);
  // A comparison in the gardener's book must use equal numbers and rule
  // out at least one still-possible seed. Leave room for later experiments.
  const readings = clean.weighings;
  clean.weighings = Array(24).fill(0);
  let theories = alternatives(clean),
    entry = 0;
  for (const packed of readings) {
    if (!packed || !balancedPans(unpackPan(packed))) continue;
    clean.weighings[entry] = packed;
    const fewer = alternatives(clean);
    if (fewer === theories) clean.weighings[entry] = 0;
    else {
      entry++;
      theories = fewer;
    }
  }
  // Only receipts that the mechanism itself could produce are compared.
  clean.observations = clean.observations.filter((code) => {
    if (!code) return false;
    const o = observation(code);
    return (
      code === release({ charge: Number(o.strong), cargo: o.cargo, bypass: o.after }, o.cat, o.aboard, o.remote)
    );
  });
  while (clean.observations.length < 8) clean.observations.push(0);
  if (!clean.observations[clean.citation - 1]) clean.citation = 0;
  if (!clean.cloud && clean.draught === 63) clean.draught = 62;
  if (!clean.ferry && clean.knots === 8) clean.knots = 7;
  if (new Set(clean.plants).size !== 3 || clean.plants.some((k) => salineBeds.includes(k)))
    clean.plants = treeStart.slice();
  // Undoing a planter move must reconstruct an actual earlier board.
  let prev = clean.plants;
  for (const [index, move] of clean.pruning.entries()) {
    const i = Math.floor((move - 1) / 4),
      d = (move - 1) % 4;
    prev = prev.slice();
    if (move) prev[i] -= neighbours[d];
    if (
      !move ||
      prev[i] < 0 ||
      prev[i] > 35 ||
      salineBeds.includes(prev[i]) ||
      new Set(prev).size < 3 ||
      !pushPlanter(prev, i, d)
    ) {
      clean.pruning.fill(0, index);
      break;
    }
  }
  const channels = sluices(clean.gates);
  clean.gates.fill(0, channels.step);
  if (!channels.ready || !clean.verified) clean.primed = false;
  if (!clean.primed) {
    clean.gates[14] = 0;
    clean.complete = false;
  }
  if (!clean.complete) clean.sharedPlum = false;
  if (new Set(clean.tiles).size !== 9) clean.tiles = Array.from({ length: 9 }, (_, i) => i);
  if (clean.type.includes(7) || new Set(clean.type.map((v) => Math.abs(v - 7))).size !== 7)
    clean.type = initialType.slice();
  const [a, b, c] = clean.bottles;
  if (b > 5 || c > 3 || a + b + c !== 8) clean.bottles = [8, 0, 0];
  clean.floor = Math.min(clean.floor, clean.opened ? 3 : clean.landing ? 2 : clean.descent ? 1 : 0);
  // Older files remember the last floor even after riding up to campus.
  // A visit is distinct from that unlock and may start before the first step.
  const spot = src.visit?.landing;
  clean.visit =
    clean.met && src.visit && typeof src.visit === 'object' && !Array.isArray(src.visit)
      ? { landing: Array.isArray(spot) && spot.length === 7 && spot.every(Number.isFinite) ? spot.slice() : null }
      : null;
  return clean;
}
