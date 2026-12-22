// Node only. Reachable mechanism states, lesson generalisation,
// invalid and resumed saves, and no future observations in the book.
import assert from 'node:assert/strict';
import {
  chapters,
  credits,
  ids,
  end,
  animals,
  station,
  pageInfo,
} from '../../static/haven-cat/observatory-book.js';
import { readThread } from '../../static/haven-cat/observatory-state.js';
import { notes } from '../../static/haven-cat/observatory-notes.js';
import { scenes } from '../../static/haven-cat/dev-observatory.js';
import {
  turn,
  ferrySide,
  release,
  eclipse,
  lit,
  mod,
  shift,
  sounds,
  echoes,
  hearing,
  evidence,
  heard,
} from '../../static/haven-cat/observatory-mechanics.js';
import {
  track,
  lastTrace,
  apprentice,
  captured,
  peg,
  keepLesson,
  stars,
  nearerStar,
  constellation,
} from '../../static/haven-cat/observatory-motion.js';
import { X, Z } from '../../static/haven-cat/observatory-plan.js';
const clean = (q) => JSON.parse(JSON.stringify(q));
const copy = (v) => readThread(clean(v));
const equal = assert.deepEqual;
assert.equal(scenes.length, end + 1);
for (const [step, { data, title, place }] of scenes.entries()) {
  assert.equal(data.step, step);
  assert.equal(title, chapters[step].title);
  assert.ok(place);
  const clone = copy(data);
  equal(clone, data);
  clone.brakes[0] = 6;
  clone.pattern.push(4);
  clone.lessons.push([99, 3, 3]);
  clone.perch[0] = 0;
  assert.ok(data.brakes[0] < 3 && data.pattern.length < 8 && !data.pattern.includes(4) && data.perch[0] > X - 25);
  assert.ok(data.lessons.every((t) => t[0] !== 99));
  assert.ok(JSON.stringify(data).length < 1777);
  for (const key of animals) assert.ok(station(data, key).every(Number.isFinite));
  const page = pageInfo(data, (i) => notes(data, i));
  assert.equal(page.complete, step === end);
  assert.equal(!!page.tasks.length, step < end);
  assert.ok(page.tasks.length <= 4);
  for (const {
    at: [x, z],
    search,
    id,
  } of page.tasks)
    assert.ok(id && search > 2 && Math.abs(x - X) < 25 && Math.abs(z - Z) < 22);
  assert.ok(
    page.history.every((h) => chapters.findIndex((c) => c.title === h.title) < step && h.lines.length > 0),
  );
  for (const text of [...page.notes, ...page.history.flatMap((h) => h.lines)])
    assert.ok(text && typeof text === 'string' && !text.includes('undefined'));
  if (step === ids.garden) assert.ok(!page.notes.join(' ').includes('Moth'));
  const out = pageInfo({ ...data, inside: false }, (i) => notes(data, i));
  assert.equal(out.tasks.length, step === end ? 0 : 1);
  if (step !== end) assert.equal(out.tasks[0].id, 'visit');
}
for (const [id, legend] of Object.entries(credits)) {
  const before = copy(scenes[ids.credit].data);
  assert.ok(!notes(before, ids.credit).join(' ').includes(legend));
  const chosen = copy({ ...scenes[ids.finale].data, credit: id });
  assert.equal(chosen.credit, id);
  assert.ok(notes(chosen, ids.credit).join(' ').includes(legend));
}
const bad = [undefined, Symbol(), null, NaN, Infinity, [null], 0, -1, 'NaN', true, {}, Object.create(null)];
for (const raw of bad) {
  equal(readThread(raw), readThread());
  const suspect = Object.fromEntries(Object.keys(readThread()).map((k) => [k, raw]));
  const fixed = readThread(suspect);
  equal(copy(fixed), fixed);
}
for (const perch of [
  Array(7),
  [X, 0, Z, 0, 0, 0, Infinity],
  [X + 900, 0, Z, 0, 0, 0, 0],
  [X, -9, Z, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
]) {
  assert.equal(readThread({ perch }).perch, null);
}
let safe = readThread({
  inside: 1,
  lessons: [[0, 2, 1], [0, 7, 2], [1, 9, 2], [], [6, 1, 1], [7, 2, 3]],
  drawing: [1, 3, 1, 9],
  pattern: [0, null, 4, '0', 1, 1, 2, 3],
  projection: '<script>',
  account: 'other',
  gear: [12, 5],
  brakes: [1, 1, 1, 1],
  turns: [0.5, 4],
  inherit: 123,
});
equal(safe.lessons, [
  [0, 2, 1],
  [7, 2, 3],
]);
equal(safe.drawing, [1, 3]);
equal(safe.pattern, [0, 1, 1, 2]);
equal(safe.gear, [11, 5]);
equal(safe.brakes, [0, 1, 2, 0]);
equal(safe.turns, [0, 4]);
assert.equal(safe.inside, false);
assert.equal(safe.inherit, '');
assert.equal(safe.account, '');
assert.ok(!Object.hasOwn(safe, 'projection'));
safe = readThread({ step: ids.sight, shutter: false, slit: 2 });
assert.ok(safe.shutter && safe.slit === 1);
safe = readThread({ step: ids.seats, upper: true, lower: true });
assert.ok(!(safe.upper && safe.lower));
equal(readThread({ drawing: [0, 1, 2, 3, 0, 5, 6] }).drawing, [0, 1, 2, 3, 0]);
equal(readThread({ drawing: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }).drawing, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
function search(from, actions, move, goal) {
  const queue = [[from, 0]],
    seen = new Map(),
    ready = [];
  while (queue.length) {
    const [p, n] = queue.shift();
    if (seen.has(String(p))) continue;
    seen.set(String(p), n);
    if (goal(p)) ready.push([p, n]);
    for (const a of actions) queue.push([move(p, a), n + 1]);
  }
  return { seen, ready };
}
const controls = ['drive', 'moon'];
for (const [origin, solved] of [
  [[11, 2], eclipse],
  [[3, 8], (q) => eclipse(release(q))],
]) {
  const { seen, ready } = search(origin, controls, turn, solved);
  assert.equal(seen.size, 144);
  assert.equal(ready.length, 1);
  assert.ok(ready[0][1] >= 5);
  for (const key of seen.keys()) {
    const p = key.split(',').map(Number);
    for (const driver of controls) equal(turn(turn(p, driver), driver, true), p);
    equal(turn(turn(p, 'drive'), 'moon'), release(p));
  }
}
equal(ferrySide('drive'), 'west');
equal(ferrySide('moon'), 'east');
equal(mod(-1), 11);
equal(mod(24), 0);
assert.ok(lit([0, 0]) && !lit([0.193, 0]) && !lit([0, -0.19]));
const { seen, ready } = search([0, 1, 2, 0], sounds, shift, (p) => echoes(p).lone);
assert.equal(seen.size, 27);
equal(ready, [[[1, 2, 1, 2], 3]]);
for (const key of seen.keys()) {
  const brakes = key.split(',').map(Number);
  equal(readThread({ brakes }).brakes, brakes);
  for (const k of sounds) equal(shift(shift(shift(brakes, k), k), k), brakes);
}
for (let i = 0; i < 16; i++) assert.equal(evidence(i), i.toString(2).replaceAll('0', '').length >= 3);
equal([0, 1, 2, 3].map(heard), [false, false, true, true]);
const horns = [];
for (let l = 0; l <= 4; l++) for (let r = 0; r <= 4; r++) if (hearing([l, r]).all) horns.push([l, r]);
equal(horns, [
  [2, 2],
  [3, 2],
]);
for (let i = 0; i <= lastTrace; i++) {
  const t = track(i);
  for (const p of [...t.before, t.end]) equal(peg(p), p);
  equal(t.before.at(-1), t.at);
  assert.ok(captured(i, t.end));
  assert.ok(!captured(i, t.at));
  assert.ok(captured(i, [t.end[0] + 1, t.end[1]]));
}
const noExamples = apprentice([]);
const steady = keepLesson([], 0, track(0).end);
const walk = apprentice(steady);
assert.ok(!captured(4, noExamples.steer(4)));
equal(walk.steer(4), track(4).end);
assert.ok(!captured(6, walk.steer(6)));
const lessons = keepLesson(steady, 5, track(5).end),
  student = apprentice(lessons);
assert.equal(student.walk, 1);
assert.equal(student.turn, 1);
for (let i = 0; i <= lastTrace; i++) equal(student.steer(i), track(i).end);
const wrong = keepLesson(steady, 0, [-5, 3]);
equal(wrong, [[0, -5, 3]]);
assert.ok(!captured(4, apprentice(wrong).steer(4)));
equal(steady, [[0, 1, 1]]);
const third = apprentice(keepLesson(steady, 3, track(3).end));
equal(third.steer(11), track(11).end);
for (const [i, p] of stars.entries()) assert.equal(nearerStar(p), i);
assert.equal(constellation([1, 4, 7, 10]), 'the Needle');
assert.notEqual(constellation([1, 4, 7, 10]), constellation([1, 4, 7, 10, 1]));
console.log(
  'Sea Gate passed',
  scenes.length,
  'chapter and save checks, both 144-position gear trains, ' +
    seen.size +
    ' acoustic states and ' +
    (lastTrace + 1) +
    ' crossings.',
);
