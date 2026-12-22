// Search the same state transitions the 3-D machinery uses. This suite
// catches accidental shortcuts, impossible states and inconsistent clues.
// annex-browser.mjs walks the halls and checks physical reach separately.
import assert from 'node:assert/strict';
import * as Post from '../../static/haven-cat/annex-machines.js';
import * as Works from '../../static/haven-cat/annex-waterlogic.js';
import * as Books from '../../static/haven-cat/annex-printlogic.js';
import * as Rain from '../../static/haven-cat/annex-rainlogic.js';
import { floors, origin, roomAt, opening } from '../../static/haven-cat/annex-layout.js';
import { information } from '../../static/haven-cat/annex-journal.js';
import { readThread } from '../../static/haven-cat/annex-state.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
function search(start, edges, won, key = String) {
  const open = [[start, 0]],
    seen = new Set([key(start)]);
  for (const [state, depth] of open) {
    if (won(state)) return depth;
    for (const next of edges(state)) {
      if (next == null || seen.has(key(next))) continue;
      seen.add(key(next));
      open.push([next, depth + 1]);
    }
  }
  return Infinity;
}
function choices(digits, visit, row = []) {
  if (row.length === digits.length) return visit(row);
  for (let i = 0; i < digits[row.length]; i++) choices(digits, visit, [...row, i]);
}
function permutations(set, visit, row = []) {
  if (!set.length) return visit(row);
  for (const n of set)
    permutations(
      set.filter((k) => k !== n),
      visit,
      [...row, n],
    );
}

// Stable identifiers across lifts, passages that meet on both sides,
// and no directions through secret doors until the player finds them.
for (const level of floors.keys()) {
  const reached = new Set([5]);
  for (const id of reached) {
    assert.equal(roomAt(level, ...origin(level, id)), id);
    for (let side = 0; side < 4; side++) {
      const link = opening(level, id, side);
      if (!link) continue;
      const other = link[0] === id ? link[1] : link[0];
      assert.equal(link, opening(level, other, side ^ 2));
      reached.add(other);
    }
  }
  assert.equal(reached.size, 12);
  assert.equal(roomAt(level, origin(level, 3)[0] + 6.5, 6), -1);
}

const fresh = readThread();
assert.equal(JSON.stringify(fresh).length < 4096, true);
assert.deepEqual(readThread({ __proto__: null, unknown: true }), fresh);
assert.deepEqual(readThread(null), fresh);
assert.deepEqual(readThread(JSON.parse(JSON.stringify(fresh))), fresh);
const damaged = readThread({
  type: [0, 1, 2, 3, 4, 10, 4],
  tiles: [11, 11, 0],
  wires: [1, 1, 2],
  line: [1, 2, 1, 9],
  samples: [1, 2, 1],
  bet: 'Brine',
  hymn: [1, 2, 3, 8, 15, 7],
  bottles: [7, 6, 2],
  cart: 13,
  seen: { 0: 4095 },
  plants: [0, 5, 1],
  album: [0, 3, 2, 2],
  weighings: Array(24).fill(1),
  gates: Array(15).fill(2),
  primed: true,
  complete: true,
  observations: [105, 401, 223],
  citation: 8,
  floor: 3,
  draught: 63,
  knots: 8,
  charge: Infinity,
  wet: 1,
});
for (const k of [
  'type',
  'tiles',
  'bet',
  'bottles',
  'cart',
  'seen',
  'plants',
  'album',
  'weighings',
  'citation',
  'floor',
  'charge',
  'wet',
])
  assert.deepEqual(damaged[k], fresh[k], k);
assert.deepEqual(damaged.hymn.slice(0, 6), [1, 2, 3, 8, 0, 0]);
assert.deepEqual(damaged.wires, [1, 0, 2, 0, 0, 0]);
assert.deepEqual(damaged.line.slice(0, 4), [1, 2, 0, 0]);
assert(!damaged.primed && !damaged.complete && damaged.knots < 8 && damaged.draught < 63);
assert.deepEqual(readThread(damaged), damaged);
for (let k = 0; k < 128; k++) {
  const raw = {};
  for (const [i, [field, initial]] of Object.entries(fresh).entries()) {
    raw[field] = Array.isArray(initial)
      ? initial.map((_, j) => ((i * 31 + j * 7 + k) % 71) - 3)
      : typeof initial === 'boolean'
        ? !!((i * k + 3) % 5)
        : (i * 13 + k) % 12;
  }
  const clean = readThread(raw);
  assert.deepEqual(readThread(clean), clean, 'Reading twice changed the save');
  for (let level = 0; level < 4; level++) {
    const page = information({ ...clean, floor: level }, { level });
    assert(page.tasks.length <= 4);
    assert.equal(page.tasks.length === 0, clean.complete);
    assert(page.tasks.every((t) => t.search >= 5 && t.at.every(Number.isFinite)));
    assert(page.notes.every((t) => typeof t === 'string' && !t.includes('undefined')));
  }
}
const unseen = information(fresh, null);
assert.deepEqual(unseen.notes, []);
assert(!JSON.stringify(unseen).match(/Fen|Orlo|storm|slip|portrait|press/i));
assert.equal(information({ ...fresh, met: true }, { level: 0 }).tasks.length, 3);

// Mirrors, camera obscura, sorting vanes, old barometer and speaking tubes.
assert.deepEqual(
  range(16).filter((i) => Post.rayPaths('fernry', i).won),
  [13],
);
assert.deepEqual(
  range(256).filter((i) => Post.rayPaths('iris', i).won),
  [157],
);
assert(Post.rayPaths('fernry', 1).hit & 2);
assert.equal(
  [0, 3, 4, 5, 6].reduce((state, i) => Post.twist('iris', state, i), 0),
  157,
);
assert.deepEqual(
  range(64).filter((i) => Post.paneMask(i) === Post.inverted),
  [11, 52],
);
assert.equal(Post.paneMask(38), Post.stencil);
assert.deepEqual(
  range(64).filter((i) => Post.pneumatic(i).won),
  [61],
);
assert.deepEqual(
  range(32).filter((i) => !Post.deflection(i ^ 5)),
  [27],
);
assert.equal(
  search(
    [8, 0, 0],
    (b) => range(9).map((i) => Post.pour(b, (i / 3) | 0, i % 3).after),
    (b) => b[0] === 4 && b[1] === 4,
  ),
  7,
);
let wires = Array(6).fill(0);
for (const [i, p] of [4, 6, 5, 1, 3, 2].entries()) wires = Post.pair(wires, i, p);
assert.equal(Post.mismatched(wires), -1);
assert.deepEqual(Post.pair(wires, 0, 5), [5, 6, 4, 1, 3, 2]);
assert.equal(
  search([0, 0, 0], (row) => range(3).map((i) => Post.expose(row, i)), Post.clearGlass),
  12,
);

// All three reservoir routes. In the wind room shut louvers pass air
// through to the first open bank. A whole flight cannot be skipped.
assert.equal(
  search(
    Works.freshTiles,
    (order) => range(6).map((i) => Works.shiftRail(order, i)),
    (order) => Works.steam(order).won,
    (order) => order.map((i) => Works.tileFaces[i]).join(),
  ),
  8,
);
assert.equal(
  search(
    0,
    (bits) =>
      range(4)
        .filter((i) => Works.windPorts(bits) & (1 << i))
        .map((i) => bits ^ (1 << i)),
    (bits) => bits === 15,
  ),
  10,
);
assert.equal(
  search(
    [],
    (path) =>
      range(7)
        .filter((i) => Works.destination(Works.traffic(path).boats, i) >= 0)
        .map((i) => [...path, i + 1]),
    (path) => Works.traffic(path).won,
    (path) => Works.traffic(path).boats.join(),
  ),
  15,
);
const walk = [14, 19, 24, 23, 18, 17, 22, 21, 20, 15, 16, 11, 12, 7, 8, 3, 2, 1, 6, 5, 10];
assert.deepEqual(Works.capWalk(walk.map((i) => i + 1)), walk);
assert.equal(walk.length, Works.capCount);
assert.equal(Works.capStep([14], 12), null);
const patterns = [];
choices(
  Works.cards.map((row) => row.length),
  (row) => {
    if (Works.pattern(row).won) patterns.push(row);
  },
);
assert.deepEqual(patterns, [[3, 2, 2, 1, 6, 1]]);
assert.equal(
  search(
    [Works.berth, 0],
    ([cell, goods]) =>
      range(4).map((i) => {
        const move = Works.craneMove(cell, goods, i);
        return [move.cell, move.goods];
      }),
    ([cell, goods]) => cell === Works.berth && goods === 7,
  ),
  21,
);
for (const stage of range(3)) {
  const run = Works.pumpStart(stage);
  assert.equal(Works.pumpTick(run, 0, true), 'miss');
  let result;
  for (const cam of Works.cams[stage]) {
    const time = (cam - run.tick) * Works.periods[stage];
    result = Works.pumpTick(run, time, true);
  }
  assert.equal(result, 'ready');
}
const pump = { dye: true, weave: true, hatch: true, capped: true, head: 0 };
assert.equal(Works.settle(pump, true), 'primed');
pump.capped = false;
assert.equal(Works.settle(pump), 'air');
assert(!pump.charged);
pump.capped = true;
Works.settle(pump, true);
pump.hatch = false;
pump.capped = false;
pump.head = 1;
assert.equal(Works.settle(pump), 'level');
pump.head = 2;
assert.equal(Works.settle(pump), 'clear');

// A witness's conclusions follow from the saved weighings, even after
// reload. Three cleverly arranged trials suffice for all 24 possibilities.
assert(Books.linesOfDescent([2, 3, 0, 2, 3, 7, 5, 1]).won);
const pans = [
  [0, 0, 0, 0, 1, 2, 1, 1, 1, 2, 2, 2],
  [0, 1, 1, 1, 2, 1, 2, 0, 0, 0, 2, 2],
  [1, 2, 0, 1, 2, 0, 1, 2, 0, 2, 1, 0],
];
for (const row of pans) {
  assert(Books.balancedPans(row));
  assert.deepEqual(Books.unpackPan(Books.packedPan(row)), row);
}
assert.equal(new Set(range(24).map((i) => pans.map((row) => Books.tiltOf(row, i)).join())).size, 24);
for (const wager of [0, 1, 2, 3])
  for (const bet of [1, 2]) {
    const s = readThread({ wager, bet, weighings: pans.map(Books.packedPan) });
    assert.equal(Books.alternatives(s), 1 << Books.seedTruth(s));
  }
assert(Books.setType([4, 5, 6, 3, 7, 5, 4, 6, 4].reduce(Books.reverseType, Books.initialType)));
// Cat echoes determine the row and column totals. Even when several
// patterns survive, the observed rat echoes leave just one possible chart.
const rows = range(6).map((i) => Books.listenAt(i * 6).row),
  cols = range(6).map((i) => Books.listenAt(i).column);
const probes = [0, 7, 9, 15, 16, 19, 21, 22, 25, 30],
  charts = [];
let partial = 0;
function fillRow(r, positions, left) {
  if (r === 6) {
    partial++;
    if (probes.every((i) => Books.listenAt(i, positions).neighbours === Books.listenAt(i).neighbours))
      charts.push(positions);
    return;
  }
  for (let mask = 0; mask < 64; mask++) {
    const present = range(6).filter((i) => mask & (1 << i));
    if (present.length !== rows[r] || present.some((i) => !left[i])) continue;
    fillRow(
      r + 1,
      [...positions, ...present.map((i) => 6 * r + i)],
      left.map((n, i) => n - ((mask >> i) & 1)),
    );
  }
}
fillRow(0, [], cols);
assert(partial > 1);
assert.deepEqual(charts, [Books.leaks]);
const verses = [];
permutations(Books.measures, (s) => {
  const song = s[0].slice();
  for (const row of s.slice(1)) {
    if (song.at(-2) !== row[0] || song.at(-1) !== row[1]) return;
    song.push(...row.slice(2));
  }
  verses.push(song);
});
assert.deepEqual(verses, [Books.air]);
const paths = [];
choices(Array(10).fill(3), (row) => {
  if (Books.exposed(row)) paths.push(row);
});
assert.deepEqual(paths, [[1, 0, 1, 1, 2, 1, 2, 1, 0, 2]]);
assert.equal(
  search([0, 0, 0, 0], (row) => range(5).map((i) => Books.heatTransfer(row, i)), Books.fired),
  17,
);
for (const [ballast, sling, safe, wet, paws] of [
  [[1, 2, 0], false, false, false, -1],
  [[0, 0, 2], false, true, true, -1],
  [[1, 0, 1], true, false, false, 4],
  [[0, 2, 0], true, true, false, -4],
  [[0, 2, 0], true, true, true, -4],
])
  assert.equal(Books.displacement({ ballast, sling, safe, wet }, paws).difference, 0);

// The rain office. One-variable comparisons must actually explain an
// outcome. The empty, repaired walk has to pass at full pressure.
const test = Rain.release(fresh, true, true, false);
assert(Rain.compare(test, Rain.release(fresh, false, true, false)).ok);
assert(Rain.compare(test, Rain.release(fresh, true, false, false)).ok);
assert(!Rain.compare(test, Rain.release(fresh, false, false, true)).ok);
assert(Rain.observation(Rain.release({ ...fresh, cargo: 3 }, false, false, true)).held);
assert(Rain.observation(Rain.release({ ...fresh, charge: 1, bypass: true }, false, false, true)).held);
const keys = [];
choices(Array(8).fill(4), (row) => {
  if (Rain.cutKey(row).ready) keys.push(row);
});
assert.deepEqual(keys, [[3, 0, 0, 3, 3, 3, 2, 1]]);
assert.equal(
  search(
    [1, 0],
    ([room, bits]) => {
      const steps = [];
      const lever = Rain.changeAt.indexOf(room);
      if (lever !== -1) steps.push([room, bits ^ (1 << lever)]);
      for (const [u, v, k] of Rain.leaves) {
        if (!Rain.openLeaf(bits, k)) continue;
        if (room === u) steps.push([v, bits]);
        if (room === v) steps.push([u, bits]);
      }
      return steps;
    },
    ([room]) => room === 15,
  ),
  28,
);
const loops = [];
permutations(
  range(8).map((i) => i + 1),
  (route) => {
    if (Rain.pulleyRun(route).ready) loops.push(route);
  },
);
assert.deepEqual(loops, [
  [5, 3, 4, 2, 1, 8, 7, 6],
  [6, 7, 8, 1, 2, 4, 3, 5],
]);
assert.deepEqual(range(Rain.gearCycle).filter(Rain.forecastReady), [2927]);
assert.equal(
  search(Rain.treeStart, (p) => range(12).map((i) => Rain.pushPlanter(p, i >> 2, i % 4)), Rain.cartsReady),
  21,
);
const strips = [];
function fillStrip(gates) {
  const q = Rain.sluices(gates);
  if (q.step !== gates.length) return;
  if (q.ready) {
    strips.push(gates);
    return;
  }
  for (let well = 1; well <= 3; well++) fillStrip([...gates, well]);
}
fillStrip([]);
assert.equal(
  Rain.tides.reduce((total, v) => v + total),
  52,
);
assert.equal(strips.length, 8);
for (const gates of strips) {
  const closed = readThread({ verified: true, gates, primed: true, complete: true, met: true });
  assert(closed.primed && closed.complete);
  assert.equal(information(closed, null).tasks.length, 0);
}
console.log('Verified 48 chambers, both rescue paths, persisted evidence and the storm gate.');
