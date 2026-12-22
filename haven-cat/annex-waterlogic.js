// A pocket-sized radiator. Socket bits run clockwise from north. Water
// stops at the very first unjoined pipe, even when the outlet looks good.
export const tileFaces = [10, 3, 9, 12, 10, 10, 10, 6, 10];
export const freshTiles = tileFaces.map((_, i) => i);
export function shiftRail(tileOrder, rail) {
  const slots = rail < 3 ? [3 * rail, 3 * rail + 1, 3 * rail + 2] : [rail - 3, rail, rail + 3];
  const moved = tileOrder.slice();
  for (let j = 0; j < 3; j++) moved[slots[(j + 1) % 3]] = tileOrder[slots[j]];
  return moved;
}
export function steam(order) {
  const wet = [];
  let x = 0,
    y = 0,
    arrival = 3;
  for (let count = 0; count < 10; count++) {
    if (x > 2 || x < 0 || y > 2 || y < 0) break;
    const p = 3 * y + x;
    if (wet.includes(p)) break;
    const tile = tileFaces[order[p]];
    if (!(tile & (1 << arrival))) break;
    wet.push(p);
    const exit = Math.log2(tile ^ (1 << arrival));
    x += [0, 1, 0, -1][exit];
    y += [-1, 0, 1, 0][exit];
    arrival = exit ^ 2;
  }
  return { wet, out: x === 3 && y === 2, won: wet.length === 9 && x === 3 && y === 2 };
}

// One main draught goes straight up at the first bank. The return passes
// closed louvers until the first open one sends it into the *next* bank.
export function windPorts(vents) {
  for (let i = 0; i < 4; i++) if (vents & (1 << i)) return (1 | (2 << i)) & 15;
  return 1;
}
// Each launch has an immutable hull number. Outbound launches travel
// east, returns west. A cradle lifts a launch over one oncoming boat.
export function destination(boats, i) {
  const hull = boats[i],
    gap = boats.indexOf(0);
  if (!hull) return -1;
  const dir = hull < 4 ? 1 : -1;
  if (i + dir === gap) return gap;
  const other = boats[i + dir];
  if (i + 2 * dir === gap && other && other < 4 !== hull < 4) return gap;
  return -1;
}
export function traffic(hauls) {
  const boats = [1, 2, 3, 0, 4, 5, 6];
  let turns = 0;
  for (const n of hauls) {
    if (!n) break;
    const i = n - 1,
      j = destination(boats, i);
    if (j < 0) break;
    boats[j] = boats[i];
    boats[i] = 0;
    turns++;
  }
  return { boats, turns, won: boats.slice(0, 3).every((v) => v >= 4) && boats.slice(4).every((v) => v && v < 4) };
}

// Traces can be pooled. Each of the two returning feeds contributes one
// measure of ink if it belongs to the sample. The log stores samples, not
// the answers, so old observations always agree with a fresh experiment.
export function ink(mask) {
  return ((mask >> 1) & 1) + ((mask >> 5) & 1);
}
export const taps = (mask) =>
  Array.from('ABCDEFG')
    .filter((_, i) => mask & (1 << i))
    .join(' ');
export const tintNames = ['Clear', 'Pale blue', 'Deep indigo'];

export const dryCells = [0, 4, 9, 13];
export const sourceCap = 14;
export const returnCap = 10;
export const capCount = 25 - dryCells.length;
export function capStep(path, next) {
  if (path.length === 0) return next === sourceCap ? [sourceCap] : null;
  const before = path[path.length - 1];
  if (next === before) return path;
  if (path.length >= 2 && path[path.length - 2] === next) return path.slice(0, -1);
  if (path.includes(next) || dryCells.includes(next) || before === returnCap) return null;
  const d = Math.abs((before % 5) - (next % 5)) + Math.abs(Math.floor(before / 5) - Math.floor(next / 5));
  return d === 1 ? [...path, next] : null;
}
export function capWalk(stored) {
  let path = [];
  for (const n of stored) {
    if (!n) break;
    const next = capStep(path, n - 1);
    if (!next || next.length !== path.length + 1) break;
    path = next;
  }
  return path;
}

// Each jacquard card sets a full throw of the shuttle. The punched rows
// on a card always obey the weft. The warp is established by the player.
export const weft = ['1', '2', '3', '4', '1 1', '4'];
export const warp = ['1', '2 1', '4 1', '3 1', '1 1', '1'];
export const stitch = (mask, i) => (mask >> (5 - i)) & 1;
function runs(row) {
  return row
    .join('')
    .split(/0+/)
    .filter(Boolean)
    .map((word) => word.length)
    .join(' ');
}
export const cards = weft.map((clue) =>
  Array.from({ length: 64 }, (_, k) => k).filter((m) => runs(weft.map((_, j) => stitch(m, j))) === clue),
);
export function pattern(state) {
  const rows = state.map((n, i) => cards[i][n % cards[i].length]);
  const matched = warp.map((goal, i) => runs(rows.map((row) => stitch(row, i))) === goal);
  return { rows, matched, won: matched.every(Boolean) };
}

// The travelling windlass has no brakes. A stone abutment or the rail
// buffer actually stops it. Cargo hangs above three places on the track.
export const abutments = [2, 6, 15, 23];
export const bobbins = [1, 19, 20];
export const berth = 10;
export const courses = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export function coast(from, course) {
  let x = from % 5,
    z = Math.floor(from / 5);
  const [dx, dz] = courses[course];
  for (let n = 0; n < 5; n++) {
    const u = x + dx,
      v = z + dz;
    if (u < 0 || u > 4 || v < 0 || v > 4 || abutments.includes(u + 5 * v)) break;
    x = u;
    z = v;
  }
  return x + 5 * z;
}
export function craneMove(from, goods, dir) {
  const cell = coast(from, dir);
  const pack = bobbins.indexOf(cell);
  if (pack >= 0) goods |= 1 << pack;
  return { cell, goods, delivered: cell === berth && goods === 7 };
}

// The cams are physical pins at twelfths of one turn. A push can engage
// each pin at most once. A miss gives back pressure, never erases a chamber.
export const cams = [
  [0, 3, 6, 9],
  [0, 2, 5, 6, 8, 11],
  [0, 1, 3, 5, 6, 7, 9, 11],
];
export const periods = [0.523, 0.483, 0.431];
export const windows = [0.236, 0.211, 0.188];
export function nextCam(stage, index) {
  const row = cams[stage];
  return 12 * Math.floor(index / row.length) + row[index % row.length];
}
export function pumpStart(stage) {
  return { stage, index: 0, hits: 0, tick: -2, flash: 0, hit: false };
}
export function pumpTick(run, dt, push = false) {
  const { stage } = run,
    period = periods[stage],
    limit = windows[stage];
  run.tick += dt / period;
  run.flash = Math.max(0, run.flash - dt);
  const event = (good) => {
    run.hits = Math.max(0, run.hits + (good ? 1 : -1));
    run.hit = good;
    run.flash = 0.186;
  };
  const lead = () => period * (nextCam(stage, run.index) - run.tick);
  while (lead() < -limit) {
    run.index++;
    event(false);
  }
  if (!push) return;
  if (Math.abs(lead()) <= limit) {
    run.index++;
    event(true);
    return run.hits >= cams[stage].length ? 'ready' : 'hit';
  }
  event(false);
  return 'miss';
}

// Atmospheric pressure can sustain a full siphon, but cannot draw a
// disconnected column of water over its crown. The standpipe setting
// also determines how far down the supply tank can drain.
export const levels = [2.117, 1.276, 0.313];
export function settle(s, stroke = false) {
  if (s.clear) return 'done';
  if (stroke) {
    if (!s.hatch) return 'shut';
    if (!s.capped) return 'spill';
    if (!s.weave || !s.dye) return 'joint';
    s.charged = true;
    return 'primed';
  }
  if (!s.charged) return 'dry';
  if (s.capped) return s.hatch ? 'primed' : 'held';
  if (s.hatch) {
    s.charged = false;
    return 'air';
  }
  if (s.head === 0) {
    s.charged = false;
    return 'back';
  }
  if (s.head === 1) {
    s.partial = true;
    return 'level';
  }
  return 'clear';
}
