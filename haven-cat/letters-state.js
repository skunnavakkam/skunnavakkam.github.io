// Only the state reader is needed when opening the library of saves.
// These are limits on saved apparatus positions, never text supplied by the player.
export const rounds = [
  ['Tomorrow’s mail', 'press', 'cup', 'draft', 'answer'],
  ['Guests without addresses', 'weight', 'chairs', 'carbon', 'count'],
  ['A reasonable price', 'courier', 'exchange', 'echo', 'compact'],
  ['The high-water mark', 'spill', 'hoist', 'string', 'channel'],
  ['One more crossing', 'boat', 'bell', 'blind', 'rescue'],
  ['Return address', 'chairsLeft', 'proof', 'promise', 'home'],
];
const fields = {
  press: { heard: 1, paper: 1, spring: 1, position: 5, trials: 15, tray: 1 },
  cup: { heard: 1, under: 1, read: 1, chosen: 3, chalk: 3, returned: 3, caught: 2, mark: 1 },
  draft: { heard: 1, fan: 2, vent: 1, flap: 1, tests: 15, carrier: 2, tail: 1 },
  answer: { heard: 1, sign: 3, decoy: 3, reply: 3, witness: 1 },
  weight: { heard: 1, load: 3, nuts: 2, block: 1, zero: 1, dry: 3, report: 7, measured: 1, witness: 1 },
  chairs: { heard: 1, order: 719, hand: 6, pair: 1, secret: 2, trial: 1 },
  carbon: { heard: 1, sources: 3, red: 11, blue: 11, flip: 3, back: 2, test: 1 },
  count: { heard: 1, west: 4, east: 4, wires: 3, sample: 1, private: 1, mark: 1 },
  courier: { heard: 1, flags: 7, noise: 7, code: 3, rules: 1, fly: 1, trial: 1, owe: 1, leak: 1 },
  exchange: { heard: 7, cart: 3, coat: 3, watch: 4, bond: 1, trial: 1, ready: 1 },
  echo: { heard: 1, left: 6, right: 6, read: 3, call: 3, silence: 2, proof: 3, mix: 1 },
  compact: { heard: 1, terms: 3, bond: 3, seal: 2, risk: 1, offered: 1, sign: 3, trust: 1 },
  spill: { heard: 1, upper: 4, lower: 4, side: 2, flow: 2, seen: 3, seal: 3, trace: 1 },
  hoist: { heard: 1, arm: 4, hanger: 3, load: 2, lock: 2, tested: 3, steady: 3 },
  string: { heard: 1, clip: 3, endStop: 3, wire: 3, tone: 3, reply: 3, record: 1 },
  channel: { heard: 1, link: 3, tag: 2, signal: 15, echo: 1, awake: 1, quiet: 1 },
  boat: { heard: 1, tape: 34359738367, wrong: 1 },
  bell: { heard: 1, horn: 4, wind: 4, wet: 4, reverse: 7, tested: 31, passed: 1 },
  blind: { heard: 1, red: 2, gold: 2, blue: 2, seen: 3, pass: 3 },
  rescue: { heard: 1, terms: 2, witness: 2, tow: 3, brake: 2 },
  chairsLeft: { heard: 1, read: 7, orders: 7, winner: 3, amend: 1 },
  proof: { heard: 1, west: 31, east: 31, quota: 2, tried: 1, clock: 1, passed: 1 },
  promise: { heard: 1, tape: 46655, met: 1, fail: 1 },
  home: { heard: 1, name: 3, due: 3, mode: 3, signed: 3, tested: 1, accepted: 1 },
};
const limits = { end: 3, time: 24, wager: 3, truth: 2, spent: 6 };
// A surcharge records an actual service. Charging it again is impossible
// even when loading a partially edited or malformed imported file.
const paid = {
  weight: (r) => r.witness,
  count: (r) => r.private,
  courier: (r) => 2 * r.owe,
  exchange: (r) => 2 * r.bond,
  compact: (r) => 2 * r.risk,
  spill: (r) => (r.side === 2 ? 2 : 0),
  proof: (r) => 3 * r.clock,
  home: (r) => (r.end === 3 ? 6 : 0),
};

export function record(id, source) {
  const result = {};
  for (const [key, max] of Object.entries({ ...limits, ...fields[id] })) {
    const n = source?.[key];
    result[key] = Number.isSafeInteger(n) && n > 0 && n <= max ? n : 0;
  }
  result.spent = paid[id]?.(result) ?? 0;
  if (!result.end) result.time = 0;
  if (id === 'promise' && result.tape.toString(6).includes('0')) result.tape = 0;
  if (id === 'chairsLeft' && result.orders && !result.winner)
    result.winner = [1, 2, 3].find((n) => result.orders & (1 << (n - 1)));
  return result;
}

export function readThread(raw) {
  const begun = raw?.version === 1 && raw.begun === true;
  const book = {};
  let open = begun;
  for (const [, a, b, c, last] of rounds) {
    for (const id of [a, b, c]) book[id] = record(id, open ? raw?.book?.[id] : null);
    open = open && !!(book[a].end && book[b].end && book[c].end);
    book[last] = record(last, open ? raw?.book?.[last] : null);
    open = open && !!book[last].end;
  }
  return { version: 1, begun, book };
}

export function mailbag({ book }) {
  let total = 0,
    stamps = 3,
    wins = 0;
  for (const v of Object.values(book)) {
    if (v.end) total++;
    if (v.wager > 1) {
      stamps--;
      if (v.wager - 1 === v.truth) {
        stamps += 2;
        wins++;
      }
    }
    stamps -= v.spent;
  }
  // The first three bundles pay a stamp apiece. Nothing vital needs postage.
  const round = rounds.findIndex((r) => !book[r[4]].end);
  const complete = round < 0;
  stamps += Math.min(3, complete ? rounds.length : round);
  const [title, ...cases] = complete ? ['The first collection'] : rounds[round];
  const leads = cases.slice(0, 3).filter((id) => !book[id].end);
  if (!complete && !leads.length) leads.push(cases[3]);
  return { total, stamps: Math.max(0, stamps), wins, round, complete, leads, title };
}
