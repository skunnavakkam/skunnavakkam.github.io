// State migration, changing habitats and real alternative ways through the
// crossings. These tests need no DOM, graphics driver or running server.
import assert from 'node:assert/strict';
import { readThread, info, status, stepOf, stages, done } from '../../static/haven-cat/fieldguide-state.js';
import { plot, range, bask, shift, reeds, opening, oldCoat } from '../../static/haven-cat/fieldguide-habitat.js';
import {
  side,
  nerves,
  crossingFrame,
  crossingSpot,
  bank,
  shelterIndex,
  shelterBetween,
} from '../../static/haven-cat/fieldguide-instinct.js';
import { openOrder, frequent, routeOrder, hostIndex, petal } from '../../static/haven-cat/fieldguide-seasonal.js';
import {
  greenStem,
  branch,
  departure,
  hollow,
  windSide,
  emptyReed,
  firstChoice,
} from '../../static/haven-cat/fieldguide-beds.js';

const blank = readThread();
for (const raw of [
  null,
  undefined,
  'bad',
  true,
  [],
  Infinity,
  {
    seed: NaN,
    step: done + 1,
    byline: -1,
    proof: true,
    site: 4,
    word: '3',
    first: [2],
    arrange: 0.15,
    guess: null,
    mistakes: 99,
  },
]) {
  assert.deepEqual(readThread(raw), blank);
}
assert.equal(stepOf('constructor'), -1);
assert.equal(stepOf('toString'), -1);
assert.equal(stepOf('done'), done);
assert.equal(stages.length, done + 1);
assert.equal(new Set(stages.map((s) => s.name)).size, 25);
assert.equal(new Set(stages.map((s) => s.act)).size, 5);
let previous = -1;
for (const [step, entry] of stages.entries()) {
  assert.equal(stepOf(entry.id), step);
  assert.ok(entry.chapter === previous || entry.chapter === previous + 1);
  previous = entry.chapter;
  for (const site of [1, 2, 3]) {
    const raw = {
      step,
      seed: 381461,
      site,
      watch: site === 1 ? 1 : 2,
      first: 4,
      second: 2,
      guess: site,
      proof: 1,
      from: 2,
      extra: { random: true },
    };
    const s = readThread(raw);
    assert.deepEqual(status(s), entry);
    assert.equal(s.extra, undefined);
    assert.deepEqual(readThread(JSON.parse(JSON.stringify(s))), s);
    assert.ok(JSON.stringify(s).length < 512);
    const data = info(s);
    assert.equal(data.title, entry.name);
    assert.equal(data.complete, step === done);
    assert.equal(data.tasks.length, step === done ? 0 : entry.id === 'plot' ? 3 : 1);
    assert.equal(new Set(data.tasks.map((t) => t.id)).size, data.tasks.length);
    assert.ok(data.notes.length > 0 && data.notes.length < 5);
    for (const task of data.tasks) {
      assert.ok(task.title && task.search >= 3 && task.at.length === 2 && task.at.every(Number.isFinite));
      assert.doesNotMatch(task.title, /minigame|hint|score|easy|normal|hard mode/i);
      const here = plot(site);
      const within = (point) => range(point, task.at) < task.search;
      if (entry.area === 'plot')
        assert.ok([here.origin, here.destination, here.coat, here.left, here.right].every(within));
      if (entry.id === 'origin') assert.ok(within(oldCoat));
      if (entry.id === 'promise') assert.ok(opening.every(within));
      if (entry.id === 'wait') assert.ok(reeds.every(within));
    }
  }
}
for (const site of [1, 2, 3]) {
  const b = plot(site);
  assert.ok(range(hollow(b), departure(b)) > 1.41);
  assert.ok(branch(b)[2] > 0.31);
  assert.ok(range(greenStem(b, 2), greenStem(b, 1)) > 0.475);
}

const visitors = new Set(),
  beds = new Set(),
  orders = new Set(),
  empties = new Set(),
  first = new Set(),
  wind = new Set();
for (let seed = 1; seed < 1025; seed++) {
  const state = readThread({ seed, guess: 1 });
  const ids = routeOrder(state),
    twice = frequent(state),
    stems = openOrder(state);
  assert.equal(ids.filter((k) => k === twice).length, 2);
  assert.equal(ids.filter((k) => k !== twice).length, 1);
  assert.deepEqual([...stems].sort(), [0, 1, 2]);
  const bloom = (i, time) => petal(state, 'bloom', stems[i], time);
  assert.ok(bloom(0, 0) > bloom(1, 0) && bloom(1, 0) > bloom(2, 0));
  assert.ok(bloom(0, 6) > 0.981 && bloom(1, 6) < 0.461);
  assert.ok(bloom(0, 17.8) === 1 && bloom(2, 17.8) === 1);
  visitors.add(ids.join(''));
  orders.add(stems.join(''));
  beds.add(hostIndex(state));
  empties.add(emptyReed(state));
  first.add(firstChoice(state));
  wind.add(windSide(state));
}
assert.deepEqual(
  [visitors, orders, beds, empties, first, wind].map((t) => t.size),
  [6, 6, 3, 3, 2, 2],
);
const cat = shift(bask, 1.13, 0);
assert.ok(nerves(cat, true, null).seen);
assert.ok(!nerves(cat, true, null, 1, 2).seen);
assert.ok(nerves(cat, true, null, 1, 1).seen);
assert.ok(!nerves(cat, false, null).seen);
function cross(seed, tactic, fps, previous) {
  const second = !!previous;
  const state = readThread({ seed, first: previous?.tactic, direction: previous?.direction });
  const i = side(state, second),
    sign = i ? -1 : 1;
  const b = shelterIndex(state, second);
  assert.ok(shelterBetween(crossingSpot(i, 0.45), bank(b)));
  assert.ok(!shelterBetween(crossingSpot(1 - i, 0.45), bank(b)));
  if (tactic === 2) state.bark = b + 1;
  const p = shift(bask, (tactic === 1 ? 0.842 : 2.21) * sign, 0.019);
  const sim = {};
  let retreats = 0;
  for (let j = 0; j < fps * 23; j++) {
    const cat = tactic !== 4;
    const call = tactic >= 3 ? { age: (j / fps) % 1.137, cat, p } : null;
    const out = crossingFrame(sim, state, { p, cat, noise: 0, call }, 1 / fps, second);
    if (out.failed) retreats++;
    assert.ok(out.walk >= 0 && out.walk <= 1 && out.at.every(Number.isFinite));
    if (out.ready) {
      assert.equal(out.tactic, tactic);
      assert.equal(retreats, 0);
      return out;
    }
  }
  assert.ok(retreats > 0);
  return null;
}
for (const fps of [20, 30, 60, 100]) {
  for (const seed of [7, 9]) {
    assert.equal(cross(seed, 0, fps), null, 'Standing outside must not resolve the crossing.');
    for (const tactic of [1, 2, 3, 4]) {
      const firstTrip = cross(seed, tactic, fps);
      assert.ok(firstTrip);
      const secondTrip = cross(seed, tactic, fps, firstTrip);
      if (tactic === 2) {
        assert.equal(secondTrip, null, 'The lizard learns to wait beyond the shelter.');
        assert.ok(cross(seed, 1, fps, firstTrip));
      } else assert.ok(secondTrip);
    }
  }
}
console.log('Field Guide state, ' + done + ' checkpoints, six moth routes and four crossing tactics passed.');
