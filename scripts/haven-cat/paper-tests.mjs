// Node-only checks for the rail network, every programmable itinerary,
// the mechanical experiments and old/partial saves. See paper-browser.mjs
// for the walk with real controls, prompts, physics and save persistence.
import assert from 'node:assert/strict';
import { scenes } from '../../static/haven-cat/dev-paper.js';
import { page, end, ids } from '../../static/haven-cat/paper-book.js';
import { readThread } from '../../static/haven-cat/paper-state.js';
import { X, Z, span, offset, inside, lines, stops, circuit, locate } from '../../static/haven-cat/paper-plan.js';
import { advance, past } from '../../static/haven-cat/paper-drive.js';
import { automaticStep, nextStop, blocked } from '../../static/haven-cat/paper-run.js';
import { punched, timetable } from '../../static/haven-cat/paper-program.js';
import { mesh, seated, startCogs } from '../../static/haven-cat/paper-spring.js';
import { anchor, drums, startKnot, wind, numberOfTurns, closeKnot } from '../../static/haven-cat/paper-rope.js';
import { trip } from '../../static/haven-cat/paper-button.js';
import { breeze, flight, throughArch, runway } from '../../static/haven-cat/paper-air.js';
const near = (x, y) => assert.ok(Math.abs(x - y) < 0.0001, x + ' ≈ ' + y);
const canonical = (s) => assert.deepEqual(readThread(JSON.parse(JSON.stringify(s))), s);

assert.equal(scenes.length, 28);
assert.equal(end, 110);
for (const [i, { title, pose, data }] of scenes.entries()) {
  assert.equal(title, page(data).title);
  assert.equal(i, page(data).chapter);
  canonical(data);
  const [x, z, h, a, r] = data.perch;
  assert.deepEqual(pose, [X + x, h, Z + z, a, r ? 'rat' : 'cat']);
}
for (const bad of [undefined, null, 'constructor', 1.52, 1e12, -1, Infinity, {}, [], Array(4), [1, 0, null]]) {
  const s = readThread(Object.fromEntries(Object.keys(readThread(null)).map((k) => [k, bad])));
  canonical(s);
  assert.equal(s.step, 0);
  assert.equal(s.sent, false);
  assert.equal(s.perch, null);
  assert.deepEqual(s.trail, []);
}
for (let step = 0; step <= end; step++) {
  canonical(
    readThread({
      step,
      perch: [1, 2, 3, null, 0],
      checks: 81,
      cogs: Array(3),
      drums: Array(4),
      wager: 'prototype',
      line: 'constructor',
      s: Infinity,
      trail: ['start', 'north', null, 'coast'],
      sent: true,
      visit: 19,
      rider: 'hare',
    }),
  );
}
assert.deepEqual(past('coast', ['fair', 'north', 'coast', 'north']), ['north']);
assert.deepEqual(past('bay', ['start', 'west']), ['start', 'west']);

const routes = new Set();
for (let forks = 0; forks < 16; forks++) {
  const path = circuit(forks);
  routes.add(path.join(','));
  const s = readThread({ step: end, forks, s: 0.293 });
  let distance = 0;
  const seen = [];
  for (const id of path) {
    const { length } = lines[id];
    assert.equal(s.line, id);
    const place = locate(id, s.s);
    const [u, v, h] = inside(offset(place, 0.471, -1.104, 0.302), place);
    near(u, 0.471);
    near(v, -1.104);
    near(h, 0.302);
    advance(s, length, () => {
      seen.push(id);
    });
    distance += length;
  }
  near(s.s, 0.293);
  assert.equal(s.line, 'start');
  assert.deepEqual(seen, path);
  assert.deepEqual(s.trail, path);
  // Changing the points behind a carriage must not send a reversing
  // carriage off a different branch.
  s.forks ^= 15;
  advance(s, -distance);
  near(s.s, 0.293);
  assert.equal(s.line, 'start');
  assert.deepEqual(s.trail, []);
}
assert.equal(routes.size, 8);
const guard = readThread({ step: ids.rehearse, sent: true });
const cab = locate(guard.line, guard.s);
assert.ok(blocked(guard, offset(cab, 0, 1.31), cab, 0.164, 0.154));
assert.ok(!blocked(guard, offset(cab, 0, -1.31), cab, 0.164, 0.154));
assert.ok(!blocked(guard, offset(cab, 0, 1.31, 0.932), cab, 0.164, 0.154));

function runRoute({ drums, rig, wager }) {
  let q = readThread({ step: ids.tour, drums, rig, wager });
  const sheet = timetable(q);
  for (let visit = 0; visit < 12; visit++) {
    q = readThread({ ...q, visit });
    const goal = nextStop(sheet, visit);
    let speed = 0;
    for (let k = 0; k < 2801; k++) {
      const move = automaticStep(q, goal, speed, 1 / 30, k % 2);
      speed = move.velocity;
      advance(q, move.distance, (id) => id === goal);
      if (k % 41 === 0) canonical(q);
      if (move.last) break;
    }
    near(speed, 0);
    near(span(locate(q.line, q.s), stops[goal].at), 0);
  }
}
for (const [wager, rig, count] of [
  ['market', 'sail', 4],
  ['market', 'bag', 2],
  ['hall', 'sail', 4],
  ['hall', 'bag', 3],
]) {
  const ready = [];
  const choices = { wager, rig };
  for (let i = 0; i < 1024; i++) {
    const drums = [i % 8, (i >> 3) & 3, (i >> 5) & 3, i >> 7];
    const s = { ...choices, drums };
    if (!timetable(s).ready) continue;
    ready.push(drums);
    runRoute(s);
  }
  assert.equal(ready.length, count);
  assert.ok(ready.some((r) => String(r) === String(punched(choices))));
  assert.deepEqual(readThread({ step: ids.post, ...choices }).drums, punched(choices));
  assert.deepEqual(readThread({ step: ids.testStrip, ...choices }).drums, [1, 1, 1, 1]);
}

const aligned = [];
for (let i = 0; i < 343; i++) {
  const turns = [i % 7, Math.floor(i / 7) % 7, Math.floor(i / 49)];
  let cogs = startCogs;
  for (const [n, k] of turns.entries()) {
    for (let j = 0; j < k; j++) {
      const next = mesh(cogs, n, false);
      assert.deepEqual(mesh(next, n, true), cogs);
      cogs = next;
    }
  }
  if (seated(cogs)) aligned.push(turns);
}
assert.deepEqual(aligned, [[4, 5, 3]]);
const blanket = [];
for (let i = 0; i < 24; i++) if (trip(i % 4, Math.floor(i / 4) % 3, i >= 12).win) blanket.push(i);
assert.deepEqual(blanket, [10, 14]);
function peak(form) {
  const m = flight(runway[3], form, 2),
    pos = runway.slice();
  for (let n = 0; n < 180; n++) {
    const { dx, dy, dz } = breeze(m, pos, form, 0, 0, 1 / 60);
    pos[0] += dx / 60;
    pos[1] += dz / 60;
    pos[2] += dy / 60;
  }
  assert.deepEqual(m.seen, ['East']);
  return m.peak;
}
assert.ok(peak('rat') > 6.42 && peak('cat') < 6.42);
for (const [x, h, pass] of [
  [6.247, 1, true],
  [6.247, 2.148, false],
  [5, 0, false],
  [8, 1, false],
]) {
  assert.equal(throughArch([x, -2.75, h], [x, -2.3, h]), pass);
}

// The cord must wind exactly as the player's paws did, even while
// tension shortens the visible path around the three capstans.
const route = [
  anchor,
  [-1.72, 2.67],
  [-1.72, -0.21],
  [-0.277, -0.21],
  [-0.25, 0.33],
  [0.336, 0.973],
  [1.915, 2.624],
  [2.141, -0.416],
  [0.813, -0.317],
  [0.812, 0.384],
  [0.149, 1.3],
  anchor,
];
const knot = startKnot();
assert.equal(wind(knot, drums[0]), false);
for (const path of [route, [...route].reverse()]) {
  for (const p of path) {
    const q = knot.last;
    for (let j = 1; j <= 40; j++) {
      assert.ok(wind(knot, [q[0] + (j * (p[0] - q[0])) / 40, q[1] + (j * (p[1] - q[1])) / 40]));
      for (const [i, o] of drums.entries()) {
        const total = knot.foot.slice(1).reduce((n, v, k) => n + numberOfTurns(o, knot.foot[k], v), 0);
        near(total, knot.turns[i]);
      }
    }
  }
  assert.equal(closeKnot(knot).ready, path === route);
}
assert.equal(knot.foot.length, 2);
console.log(
  'Paper passed all 8 routes, 4096 timetable combinations, 13 viable full journeys, the spring, two gliders, the cord and 28 developer saves.',
);
