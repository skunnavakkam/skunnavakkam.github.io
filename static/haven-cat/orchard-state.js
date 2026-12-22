// Save only acts and bounded physical state. No labels, map data, dialogue,
// coordinates outside a patch, meshes or inferred causes come from a file.
export const chapters = [
  'An uphill crate',
  'The smell of cider',
  'Hob’s short walk',
  'Three roads to a spring',
  'A hundred sisters',
  'The last mouthful',
  'A branch on loan',
  'The villain in the bank',
  'One spring, four mouths',
  'Rooms in a dead tree',
  'A river in the grass',
  'What comes out first',
  'A job for a carpenter',
  'At the wrist',
  'What the bags kept out',
  'The second bridge',
  'White on the grass',
  'Enough for a picnic',
  'The first cut',
  'A thief in good standing',
  'Passenger weight',
  'The long way round',
  'A little more headroom',
  'The summer afterward',
  'A dry January',
  'The fourth bowl',
  'A dinner after dark',
  'Something of your own',
  'The offer',
  'A place in the shade',
  'The price of a name',
  'A road in the rain',
  'The right of way',
  'The first passenger',
  'A second apple',
  'An open gate',
];
export const finale = chapters.length - 1;
const fields = {
  seen: 0x7fffffff,
  proof: 0x7fffffff,
  tool: 255,
  open: 255,
  promise: 255,
  answer: 255,
  mix: 255,
  count: 255,
  slips: 999,
  touched: 255,
  marks: 255,
};
const limits = {
  company: 2,
  district: 3,
  survey: 7,
  glass: 242,
  frostmark: 15,
  entries: 15,
  arrival: 4,
  owned: 15,
  planted: 8,
  seed: 4,
  hold: 4,
  pollen: 4,
  mats: 15,
  strips: 15,
  tubes: 15,
  filters: 15,
  nets: 15,
  shelter: 15,
  spring: 7,
  vent: 7,
  dead: 3,
  refuge: 15,
  legacy: 4,
  hollow: 7,
  thirst: 3,
  bridge: 3,
  pest: 3,
  marker: 4,
  fence: 3,
  cut: 3,
  tread: 3,
  winch: 3,
  path: 3,
  hedge: 3,
  pledge: 12,
  means: 7,
  credit: 15,
  cycle: 3,
  dusk: 1,
};
const table = (source, count, max, initial = 0) =>
  Array.from({ length: count }, (_, i) => natural(source?.[i], max, initial));
const natural = (v, max, initial = 0) => (Number.isSafeInteger(v) && v >= 0 && v <= max ? v : initial);
function legal(source, fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, max]) => [key, natural(source?.[key], max)]));
}
export function work(raw) {
  return { ...legal(raw, fields), pins: table(raw?.pins, 8, 15) };
}
const upTo = (bits, n) => {
  let v = bits;
  while (n-- > 0) v &= v - 1;
  return v ? 0 : bits;
};
export function basket(c) {
  const fruit = table(c?.yield, 4, 6);
  return {
    yield: fruit,
    wet: table(c?.wet, 4, 5),
    flower: table(c?.flower, 4, 15),
    frost: natural(c?.frost, 15),
    loss: natural(c?.loss, 15),
    total: fruit.reduce((a, b) => a + b, 0),
    bet: natural(c?.bet, 12),
  };
}
// Work belongs to one chapter only. A half-written save can safely lose a
// single jig setting, but must never leave all ways up a pass unavailable.
function restoreWork(s, raw) {
  const w = work(s.step === raw?.step ? raw.work : null);
  if ([2, 9, 10, 24].includes(s.step)) w.open &= 3;
  if (s.step === 2) w.mix = natural(w.mix, 2);
  if (s.step === 4 || s.step === 15) w.pins = w.pins.map((v) => v & 3);
  if (s.step === 5) w.tool = natural(w.tool, 2);
  if (s.step === 13) w.pins = w.pins.map((v) => natural(v, 6));
  if (s.step === 14) w.mix &= 3;
  if (s.step === 21 || s.step === 33) {
    const passenger = s.step === 33;
    const index = s.path - 1;
    const top = passenger && w.pins[index] === 6 && w.tool === 2 && !!(w.proof & (1 << index));
    if (!top) {
      w.proof = 0;
      w.seen &= ~8;
      w.tool = natural(w.tool, 1);
      for (let i = 0; i < 3; i++) w.pins[i] = w.tool ? natural(w.pins[i], 5) : 0;
    }
  }
  if (s.step === 23) w.proof &= 3;
  if (s.step === 28) w.pins = w.pins.map((v) => v % 3);
  if (s.step === 29) w.promise = natural(w.promise, 4);
  return w;
}

export function readThread(source) {
  const raw = source?.version === 1 && source?.begun === true ? source : null;
  const s = { version: 1, begun: !!raw, away: raw?.away === true, ...legal(raw, limits) };
  s.log = [];
  if (Array.isArray(raw?.log))
    for (const item of raw.log.slice(0, finale)) {
      if (!item || !natural(item.out, 255)) break;
      s.log.push({ out: item.out, mark: natural(item.mark, 65535), paid: natural(item.paid, 7) });
    }
  s.step = s.log.length;
  if (s.step >= 33 && !s.path) s.path = 2;
  s.work = restoreWork(s, raw);
  s.slats = table(raw?.slats, 4, 3, 1);
  s.cuts = table(raw?.cuts, 8, 4);
  s.fed = table(raw?.fed, 4, 4);
  s.graft = table(raw?.graft, 4, 4);
  if (s.step < finale || s.cycle < 2) s.company = 0;
  s.spread = table(s.company ? raw?.spread : null, 4, 6);
  s.winds = table(raw?.winds, 4, 2);
  for (const [key, n] of [
    ['mats', 2],
    ['strips', 3],
    ['tubes', 2],
    ['shelter', 1],
  ])
    s[key] = upTo(s[key], n);
  if (!s.seed) s.planted = 0;
  if (s.step >= 6 && !s.planted) {
    s.planted = 6;
    s.seed = 4;
  }
  s.first = s.step > 17 ? basket(raw?.first) : null;
  s.last = s.step > 29 ? basket(raw?.last) : null;
  // The detached world checks support and headroom again on arrival. Saved
  // coordinates are local, so even a bad landing can never reach the campus.
  const p = raw?.perch;
  s.perch =
    Array.isArray(p) &&
    p.length === 6 &&
    p.every(Number.isFinite) &&
    p[0] > 0.58 &&
    p[0] < 55.42 &&
    p[1] > 0.58 &&
    p[1] < 47.42 &&
    p[2] >= 2.4 &&
    p[2] < 16 &&
    Math.abs(p[3]) < 3.15 &&
    Math.abs(p[4]) < 3.15 &&
    [0, 1].includes(p[5])
      ? p.slice()
      : null;
  return s;
}
