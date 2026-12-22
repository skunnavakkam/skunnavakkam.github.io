// This module is also used by the file picker, before any WebGL objects exist.
// Keep only decisions, evidence and learned habits. A patrol restarts at its
// post on load. Never save timers, model ids, functions or world coordinates.
export const outings = 30;
const pacts = {
  entry: ['school', 'street'],
  door: ['lawn', 'porch'],
  report: ['keep', 'share'],
  ink: ['name', 'blur'],
  knocks: ['seen', 'asked'],
  runner: ['cat', 'rat'],
  race: ['street', 'school'],
  forecast: ['lawn', 'porch'],
  snare: ['lamp', 'ivy', 'rail'],
  note: ['copy', 'tear'],
  kitchen: ['string', 'weight'],
  hand: ['sign', 'voice'],
  copy: ['public', 'private'],
  teacher: ['button', 'rook'],
  side: ['court', 'garden'],
  passage: ['long', 'short'],
  bet: ['moon', 'gate', 'leaf', 'star'],
  night: ['swear', 'refuse'],
  second: ['moon', 'gate', 'leaf', 'star'],
  prediction: ['moon', 'gate', 'leaf', 'star'],
  trick: ['honest', 'both'],
  scarf: ['red', 'blue'],
  sacrifice: ['yield', 'win', 'cover'],
  judge: ['cress', 'picket'],
  carrier: ['one', 'both'],
  truth: ['full', 'kind'],
  watch: ['street', 'hall'],
  favor: ['ask', 'save', 'tell'],
  rescue: ['lift', 'wait'],
  writ: ['join', 'face'],
  law: ['open', 'sealed'],
  lead: ['quick', 'slow'],
  witness: ['red', 'blue'],
};
const number = (n, max) => (Number.isSafeInteger(n) && n >= 0 && n <= max ? n : 0);
export function readThread(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const decisions = {};
  for (const [name, choices] of Object.entries(pacts)) {
    const value = r.decisions?.[name];
    if (choices.includes(value)) decisions[name] = value;
  }
  return {
    index: number(r.index, outings),
    beat: number(r.beat, 15),
    meeting: r.index === 3 && r.beat === 1 ? number(r.meeting, 128) : 0,
    seed: number(r.seed, 65535),
    marks: number(r.marks, 255),
    answer: typeof r.answer === 'string' && /^[mgls]{0,8}$/.test(r.answer) ? r.answer : '',
    decisions,
    clean: number(r.clean, 0x3fffffff),
    losses: number(r.losses, 9999),
    spotted: number(r.spotted, 999),
    habits: {
      cat: number(r.habits?.cat, 999),
      rat: number(r.habits?.rat, 999),
      meow: number(r.habits?.meow, 999),
      squeak: number(r.habits?.squeak, 999),
      changed: number(r.habits?.changed, 999),
    },
  };
}
