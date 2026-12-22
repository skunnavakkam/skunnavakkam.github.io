// The observer makes a difference. The pump uses a snapshot at the
// second stroke of the piston. The paper receipt has one mark per sensor.
export const onGantry = (x, y, z) => Math.abs(x) < 0.877 && Math.abs(z) < 2.814 && Math.abs(y - 0.932) < 0.086;
export function release(s, cat, aboard, remote) {
  const load = (aboard ? (cat ? 4 : 1) : 0) + s.cargo;
  const held = s.bypass || load >= 3;
  return (
    1 +
    (cat ? 2 : 0) +
    (aboard ? 4 : 0) +
    (remote ? 8 : 0) +
    16 * s.charge +
    (held ? 32 : 0) +
    (s.bypass ? 64 : 0) +
    128 * s.cargo
  );
}
export function observation(code) {
  return {
    cat: !!(code & 2),
    aboard: !!(code & 4),
    remote: !!(code & 8),
    strong: !!(code & 16),
    held: !!(code & 32),
    after: !!(code & 64),
    cargo: code >> 7,
  };
}
export function describe(code) {
  const o = observation(code);
  return [
    o.remote ? 'Relay' : 'Local',
    o.strong ? 'Full' : 'Half',
    o.cat ? 'Cat' : 'Rat',
    o.aboard ? 'on the walk' : 'off the walk',
    o.cargo ? 'Lead ' + o.cargo : 'No lead',
    o.held ? 'Held' : 'Spilled',
  ].join(' · ');
}
export function compare(a, b) {
  if (!a || !b) return { ok: false, line: 'We need two receipts.' };
  if (((a ^ b) & 32) === 0) return { ok: false, line: 'Both trials gave the same result.' };
  if ((a | b) & 64) return { ok: false, line: 'They changed the valve after the first set of trials.' };
  const changes = (a ^ b) & ~32;
  if (changes === 4 || changes === 2)
    return {
      ok: true,
      line:
        changes === 4
          ? 'Same tap. Same weather. Same visitor. All that changed was where you stood.'
          : 'You were in the same place for both releases. The basin held for the cat. It spilled for the rat.',
    };
  return { ok: false, line: 'More than one difference. Which one mattered? I couldn’t say.' };
}

// The copper return sheet is read through the back, in the same order.
// The cutter's teeth can only punch on the five raised rosettes.
export const stamps = [6, 9, 17, 24, 33];
export const platen = 34;
export const pressStop = 13;
export function cutKey(tape) {
  let x = platen % 6,
    y = Math.floor(platen / 6);
  const path = [platen],
    punched = [];
  for (let pass = 0; pass < 3; pass++) {
    for (const n of tape) {
      x += (pass === 1 ? -1 : 1) * [0, 1, 0, -1][n];
      y += [-1, 0, 1, 0][n];
      if (x < 0 || x >= 6 || y < 1 || y > 5) return { path, punched, wall: true };
      const v = y * 6 + x;
      if (stamps.includes(v) && !punched.includes(v)) punched.push(v);
      path.push(v);
    }
  }
  return { path, punched, ready: path.at(-1) === pressStop && punched.length === stamps.length };
}

// A raised leaf always has its mate grounded somewhere else in the bridge.
// The moving shutters never alter the pressure plates themselves.
export const changeAt = [7, 5, 3, 12];
export const leaves = [
  [0, 1, 0],
  [1, 2, -4],
  [2, 3, 0],
  [4, 5, 0],
  [5, 6, 3],
  [6, 7, 2, true],
  [8, 9, 3],
  [9, 10, -3],
  [10, 11, -4],
  [12, 13, 3],
  [13, 14, -3],
  [14, 15, -3],
  [0, 4, -3],
  [1, 5, 0],
  [2, 6, 1],
  [3, 7, -4],
  [4, 8, 3, true],
  [5, 9, 3],
  [6, 10, 2],
  [7, 11, 2],
  [8, 12, -1],
  [9, 13, 4, true],
  [10, 14, 3],
  [11, 15, -2],
];
export function openLeaf(bits, k) {
  return !k || !!(bits & (1 << (Math.abs(k) - 1))) === k > 0;
}

// One mark on the cord represents one metre in the real garden. Visitors
// can read the span between any pair of stations in the surveyor's book.
export const masts = [
  ['Gazebo', -3.38, 15.43],
  ['Cantor', -20.1, 22.8],
  ['Darwin', -14.35, 13.55],
  ['Eigenspace', -14.79, -13.26],
  ['Corner', -16.83, 4.86],
  ['Aumann', 9.8, 6.8],
  ['Bayes', 6.07, 32.8],
  ['Fire pit', 20.5, 37.5],
  ['Garden', -13, 45],
];
export const cordLength = 178;
export function strand(a, b) {
  return Math.round(Math.hypot(masts[a][1] - masts[b][1], masts[a][2] - masts[b][2]));
}
export function pulleyRun(line) {
  const chain = [0, ...line.filter(Boolean)];
  let used = 0;
  for (let i = 1; i < chain.length; i++) used += strand(chain[i - 1], chain[i]);
  const end = chain.at(-1),
    loop = used + strand(end, 0);
  return { chain, used, loop, end, ready: chain.length === masts.length && loop <= cordLength };
}

export const weatherDials = [
  ['Kite', 5, 2, 1, 0xf0b456],
  ['Cloud', 7, 1, 5, 0x92dcd3],
  ['Stream', 11, 1, 35, 0x81addc],
  ['Pool', 13, 2, 385, 0xdb978b],
];
export const gearCycle = 5 * 7 * 11 * 13;
export const dialValue = (time, i) => {
  const [, period, phase] = weatherDials[i];
  return (time + period - phase) % period;
};
export const forecastReady = (time) => weatherDials.every((_, i) => !dialValue(time, i));

export const treeStart = [16, 20, 19];
export const salineBeds = [9, 14, 27, 31, 34, 2, 0, 35, 4];
export const freshBeds = [28, 29, 10];
export const cartsReady = (positions) => freshBeds.every((n, i) => n === positions[i]);
export const neighbours = [-6, 1, 6, -1];
export function pushPlanter(positions, i, direction) {
  const n = positions[i],
    step = neighbours[direction];
  const blocked = (k) =>
    k < 0 || k > 35 || Math.abs((k % 6) - (n % 6)) > 1 || salineBeds.includes(k) || positions.includes(k);
  if (blocked(n + step) || blocked(n - step)) return null;
  const next = positions.slice();
  next[i] += step;
  return next;
}

// Every surge buys one mark of drainage at each occupied well, then
// sends the whole rise down one chute. It takes one stroke to reset.
export const tides = [4, 3, 2, 4, 4, 4, 4, 4, 5, 3, 2, 2, 3, 5, 3];
export const waters = ['Garden', 'Mill', 'Bath'];
export const limits = [6, 8, 7];
export function sendWater(levels, well, step) {
  const volume = tides[step];
  return levels.map((n, i) => Math.max(0, n - 1) + (well === i ? volume : 0));
}
export function sluices(gates) {
  const history = [[2, 5, 4]];
  let last = -1;
  for (const [k, t] of gates.entries()) {
    if (k >= tides.length || !Number.isInteger(t) || t < 1 || t > 3 || t - 1 === last) break;
    const next = sendWater(history[k], t - 1, k);
    if (next.some((n, i) => n > limits[i])) break;
    history.push(next);
    last = t - 1;
  }
  const step = history.length - 1;
  return { history, step, levels: history[step], last, ready: step === tides.length };
}
