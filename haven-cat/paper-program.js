// The paper tape is read by the four switch boxes. A point that isn't
// touched doesn't turn. The rehearsal and fair car use the very same
// routing decisions as the little train on the drawing in the Foundry.
import { points, circuit, lines } from './paper-plan.js';

export const charge = 5,
  green = 3;
export const teeth = { foundry: 4, market: 3, hall: 2, gate: 1 };
export const recovery = {
  sail: { roses: 5, greek: 1 },
  bag: { roses: 2, greek: 4 },
};
const double = ['LL', 'RR', 'LR', 'RL'];
const long = ['LLLL', 'RRRR', 'LLRR', 'LRLR', 'LRRL', 'RLLR', 'RLRL', 'RRLL'];
export const reels = [long, double, double, long];
export const locked = [1, 1, 1, 1];
export function readDrum(raw, live = true) {
  if (!Array.isArray(raw) || raw.length !== 4) return locked.slice();
  return reels.map((r, i) => {
    const n = raw[i];
    return Number.isInteger(n) && n >= 0 && n < (live ? r.length : 2) ? n : locked[i];
  });
}
export function notch(s, i, small = false, live = true) {
  const n = live ? reels[i].length : 2;
  return (s.drums[i] + (small ? n - 1 : 1)) % n;
}
export function script(drums) {
  return drums.map((n, i) => reels[i][n]);
}
export function timetable({ drums, wager, rig }) {
  const tape = script(drums),
    index = [0, 0, 0, 0],
    rides = [];
  const visits = new Set();
  const fill = recovery[rig];
  let level = charge,
    stranded = -1;
  for (let i = 0; i < 4; i++) {
    const before = index.slice();
    let mask = 0;
    for (let j = 0; j < 4; j++) if (tape[j][index[j]] === 'R') mask |= 1 << j;
    const path = circuit(mask);
    let corner,
      garden,
      total = 0;
    const stops = [];
    for (const id of path) {
      const edge = lines[id];
      total += edge.length;
      const k = points.indexOf(edge.to);
      if (k !== -1) {
        index[k] = (index[k] + 1) % tape[k].length;
        continue;
      }
      if (teeth[edge.to]) corner = edge.to;
      if (edge.to === 'greek' || edge.to === 'roses') garden = edge.to;
      stops.push(edge.to);
    }
    visits.add(corner);
    const cost = teeth[corner] + Number(garden === 'roses'),
      wind = fill[garden];
    const start = level;
    if (level < cost) stranded = stranded === -1 ? i : stranded;
    level = stranded !== -1 ? 0 : Math.min(charge, level - cost + wind);
    rides.push({ before, path, mask, corner, garden, total, stops, cost, wind, start, level });
  }
  const corners = rides.map((row) => row.corner);
  const roses = rides.filter((row) => row.garden === 'roses').length;
  let issue = null;
  if (visits.size < 4) issue = 'repeat';
  else if (corners[0] !== wager) issue = 'first';
  else if (corners.indexOf('foundry') > corners.indexOf('gate')) issue = 'order';
  else if (roses !== 2) issue = 'roses';
  else if (rides[3].garden !== 'greek') issue = 'close';
  return {
    tape,
    rides,
    corners,
    variety: visits.size === 4,
    issue,
    stranded,
    level,
    ready: !issue && stranded === -1 && level >= green,
  };
}
// Used on a save from a different build, or with a missing strip once
// the first four journeys have already been punched. Never auto-tunes
// a player's experiment.
export function punched({ wager, rig }) {
  if (wager === 'hall') return [5, 2, 2, rig === 'sail' ? 2 : 3];
  return [2, 3, 3, rig === 'sail' ? 2 : 5];
}
