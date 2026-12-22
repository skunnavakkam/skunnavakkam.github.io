import assert from 'node:assert/strict';
import {
  readThread,
  act,
  index,
  cast,
  chapters,
  progress,
  passenger,
  stranded,
  holds,
  clueCount,
} from '../../static/haven-cat/steps-state.js';
import { duties } from '../../static/haven-cat/steps-duties.js';
import { info, objective } from '../../static/haven-cat/steps-docket.js';
import { X, bounds, fence } from '../../static/haven-cat/steps-chart.js';
import { scenes } from '../../static/haven-cat/dev-steps.js';
const identical = (x) => assert.deepEqual(readThread(JSON.parse(JSON.stringify(x))), x);
assert.equal(scenes.length, 28);
assert.equal(Object.keys(index).length, scenes.length);
for (const bad of [
  null,
  [],
  5,
  'text',
  { chapter: -1 },
  { chapter: 82 },
  { chapter: NaN },
  { chapter: 1.2 },
  { chapter: Infinity },
])
  assert.deepEqual(readThread(bad), readThread());
const broken = readThread({
  chapter: index.shade,
  complete: true,
  clips: 3,
  perch: [0, 0, 0, 0, 0, 0, 0],
  moving: { wrong: [1, 1, 1, 1], tiller: [1, 1, Infinity, 1] },
  load: true,
  drop: [1, 2, 3, 0],
  west: true,
  east: true,
  spar: true,
  screen: true,
  valley: true,
  wait: true,
  retired: true,
});
assert.deepEqual(broken, readThread({ chapter: index.shade }));
assert.equal(readThread({ chapter: index.ridge, west: true, east: true }).west, false);
assert.equal(readThread({ chapter: index.porch, moving: { joey: [-20, 36, 3.24, 0.4] } }).moving.joey, undefined);
assert.equal(readThread({ chapter: index.trail, trail: true, wait: true, exchange: true }).wait, false);
const selection = {
  chapter: index.trail,
  trail: true,
  wait: true,
  exchange: true,
  moving: { tiller: [3.184, 23.899, 6.24, -1.4] },
};
const waiting = readThread(selection);
identical(waiting);
assert(waiting.wait);
selection.moving.tiller[0] = 4;
assert.equal(waiting.moving.tiller[0], 3.184);
for (let i = 0; i < scenes.length; i++) {
  const { pose, title, place, data } = scenes[i];
  identical(data);
  assert(data.away && place.length && title === chapters[i][1]);
  assert.equal(data.chapter, i);
  const [x, y, z, yaw, form] = pose;
  assert(
    x > bounds.left && x < bounds.left + bounds.width && y > 0 && z > bounds.top && z < bounds.top + bounds.depth,
  );
  assert(Math.abs(yaw) <= Math.PI);
  assert.deepEqual(data.perch.slice(0, 5), [x, y, z, Number(form === 'rat'), yaw]);
}
for (let i = 0; i < 16; i++) {
  const marks = readThread({ traces: i });
  assert.equal(clueCount(marks), i.toString(2).replaceAll('0', '').length);
}
for (let k = 0; k < 64; k++) {
  const lookout = !!(k & 1),
    canvas = !!(k & 2),
    exchange = !!(k & 4),
    witness = !!(k & 8),
    retired = !!(k & 16),
    spar = !!(k & 32) && !canvas;
  const events = {
    first: { lookout },
    cloth: { canvas },
    shade: { curtain: true },
    banks: { exchange },
    ridge: spar ? { spar } : { east: true, west: true },
    twine: { traces: 6 },
    compact: { witness },
    post: { retired },
  };
  const s = readThread({ away: true });
  for (const [i, [key, title]] of chapters.entries()) {
    assert.equal(act(s), key);
    identical(s);
    const page = info({ state: s }, true),
      atHome = info({ state: s }, false);
    assert.equal(page.title, title);
    assert.equal(page.complete, key === 'done');
    if (!page.complete) {
      const task = objective(s);
      assert(task?.title && task.search > 0 && task.at[0] > X - 26 && task.at[0] < X + 26);
      assert.equal(page.tasks.length, 1);
      assert.deepEqual(atHome.tasks[0].at, fence);
    } else assert(!page.tasks.length && !atHome.tasks.length);
    const castHere = duties(s);
    for (const id of cast) {
      const p = castHere[id];
      if (['host', 'guest', 'runt'].includes(id) && i < index.below) assert.equal(p, null);
      else assert(p?.length === 4 && p.every(Number.isFinite), id + ' at ' + key);
    }
    if (i >= index.count) {
      assert(s.broken && (s.spar || (s.east && s.west)));
      assert.equal(s.spar, spar);
    }
    if (i >= index.pass) {
      assert.equal(s.screen, witness);
      assert.equal(s.valley, !witness);
    }
    if (key === 'sweep') {
      assert.equal(stranded(s), exchange ? 'tansy' : 'knox');
      assert.equal(castHere[stranded(s)][2], 4.122);
    }
    if (key === 'post') assert.equal(holds(s), witness ? 'tansy' : 'host');
    if (passenger(s)) {
      const held = readThread({ ...s, load: true });
      assert(held.load && !held.drop);
      identical(held);
      progress(held);
      assert(!held.load && !held.drop);
    }
    progress(s, events[key]);
  }
  assert(s.complete && s.chapter === index.done && s.retired === retired);
  assert.equal(s.lookout, lookout);
  const end = structuredClone(s);
  progress(s, { lookout: !lookout });
  assert.deepEqual(s, end);
  assert(JSON.stringify(s).length < 2800);
}
console.log('The Hundred Steps passed state, branches, journal, cast and 28 scene checks.');
