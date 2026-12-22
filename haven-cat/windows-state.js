// Serialize decisions and observations. Text, locations, actors and puzzle
// definitions always come from the game, never from an imported save.
// The browser provides the chapter index once its scene modules load.
// Storage tools can still read a backup without a browser or a renderer.
let chapters;
export function registerChapters(list) {
  chapters = list;
}
const integer = (x, n = 1000000) => (Number.isSafeInteger(x) && x >= 0 && x <= n ? x : 0);
function values(raw, limit) {
  const data = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return data;
  for (const [key, v] of Object.entries(raw).slice(0, limit)) {
    if (!/^[a-z]\w{0,48}$/i.test(key) || key in Object.prototype) continue;
    if (
      typeof v === 'boolean' ||
      (Number.isSafeInteger(v) && Math.abs(v) <= 1e8) ||
      (typeof v === 'string' && /^[\w,.-]{0,128}$/.test(v))
    )
      data[key] = v;
  }
  return data;
}
export function readThread(raw) {
  if (raw && (!Number.isSafeInteger(raw.episode) || raw.episode < 0 || raw.episode > (chapters?.length ?? 500)))
    throw Error('Missing chapters. Refresh the game.');
  const bets = [];
  if (Array.isArray(raw?.bets))
    for (const b of raw.bets.slice(0, 80)) {
      if (
        !Number.isInteger(b?.episode) ||
        b.episode < 0 ||
        b.episode >= (chapters?.length ?? 500) ||
        !Number.isInteger(b.side) ||
        b.side < 0 ||
        b.side > 4 ||
        ![0, 4, 20, 40].includes(b.cost) ||
        ![null, true, false].includes(b.win) ||
        bets.some((a) => a.episode === b.episode)
      )
        continue;
      bets.push({ episode: b.episode, side: b.side, cost: b.cost, win: b.win });
    }
  const episode = integer(raw?.episode, 500);
  let stage = integer(raw?.stage, 500),
    work = values(raw?.work, 256);
  // Earlier versions required two stops in these rooms. Keep any evidence
  // already collected and start at the glass if the old file qualifies.
  if (
    (episode === 1 && stage === 2 && work.done0) ||
    (episode === 2 && stage === 1 && (work.done0 || work.done1))
  ) {
    stage++;
    work = {};
  }
  return {
    episode,
    stage,
    trip:
      raw?.trip && typeof raw.trip === 'object' && raw.episode >= 41
        ? {
            perch:
              Array.isArray(raw.trip.perch) && raw.trip.perch.length === 7 && raw.trip.perch.every(Number.isFinite)
                ? raw.trip.perch.slice()
                : null,
          }
        : null,
    // Changes that survive a chapter, scratch work, and proofs for the journal.
    decisions: values(raw?.decisions, 1900),
    work,
    notes: Array.isArray(raw?.notes)
      ? Array.from(new Set(raw.notes.filter((x) => typeof x === 'string' && /^[\w.-]{1,42}$/.test(x)))).slice(
          -1800,
        )
      : [],
    bets,
    seed: integer(raw?.seed, 0x7fffffff) || 1,
  };
}
