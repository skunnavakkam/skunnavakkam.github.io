// Run with node shore-tests.mjs. No renderer or server needed.
import assert from 'node:assert/strict';
import { scenes } from '../../static/haven-cat/dev-shore.js';
import { readThread, remember, readCourse, readLanding } from '../../static/haven-cat/shore-state.js';
import { daybook } from '../../static/haven-cat/shore-daybook.js';
import { DECK, EAST, NORTH, SOUTH, LENGTH, levels, sand } from '../../static/haven-cat/shore-coast.js';
import { angles, eyeHeight, sight } from '../../static/haven-cat/shore-angles.js';
import { tenants, opening, vacancy } from '../../static/haven-cat/shore-shells.js';
import { holes, aligned, stepAperture, setting } from '../../static/haven-cat/shore-aperture.js';
import {
  readPanes,
  initial,
  exchange,
  whole,
  replica,
  timing,
  passing,
  trace,
  turn,
} from '../../static/haven-cat/shore-film.js';
import { ports, atBerth, portAt, channel, underway } from '../../static/haven-cat/shore-channel.js';
import { wind, outOfTime, moment, highNoon } from '../../static/haven-cat/shore-reel.js';
import {
  settings,
  trace as tests,
  liftHeight,
  reading,
  gusts,
  length,
} from '../../static/haven-cat/shore-governor.js';
import {
  stations,
  currents,
  stationAt,
  adrift,
  motion,
  course,
  height,
  readAir,
} from '../../static/haven-cat/shore-currents.js';
import { current } from '../../static/haven-cat/shore-locks.js';
import { pictureOf, member, pages, readDrawing } from '../../static/haven-cat/shore-atlas.js';
import { lens, marks, pivot, readNegative, readSit, slots, outcome } from '../../static/haven-cat/shore-strip.js';

const close = (x, y, eps = 0.0001) => assert.ok(Math.abs(x - y) < eps, x + ' differs from ' + y);
function combinations(counts) {
  return counts.reduce((rows, n) => rows.flatMap((v) => Array.from({ length: n }, (_, i) => [...v, i])), [[]]);
}
function saveFiles() {
  const defaults = readThread();
  for (const raw of [null, undefined, false, true, 17, [], [true], {}, 'Saturday'])
    assert.deepEqual(readThread(raw), defaults);
  const invalid = readThread({
    met: 2,
    tide: 9,
    iris: 9,
    crew: -1,
    air: [0],
    landing: [NaN],
    course: [5, 1, Infinity],
    gears: 40,
    aperture: [1, 4, 5],
    shells: [3, -1],
    reel: [7],
    settings: [3, -1],
    negative: [{}],
    album: [[0, 0]],
    sandwich: 'Teacher',
    player: 'not here',
    buddy: 'Iris',
    panes: [1, 1],
  });
  assert.deepEqual(invalid, { ...defaults, aperture: [1, 0, 0] });
  for (const [fn, good] of [
    [readLanding, [78, DECK, 7.81, 0, 1.31, -0.22, 0.3]],
    [readAir, [135, -17, height(2), 2, 1]],
    [readCourse, [61, 13, 0.6]],
    [readDrawing, [3, 0, 78, 3.052, 7.421, -1.5708, 0, 35]],
    [readSit, [76.564, 2.879, 6.236, 1.132, 0]],
  ]) {
    assert.deepEqual(fn(good), good);
    assert.notEqual(fn(good), good);
    for (let j = 0; j < good.length; j++) {
      const sparse = good.slice();
      delete sparse[j];
      assert.equal(fn(sparse), null);
      for (const bad of [undefined, null, NaN, Infinity, -Infinity, '0', [], {}, 999999]) {
        const broken = good.slice();
        broken[j] = bad;
        assert.equal(fn(broken), null);
      }
    }
  }
  for (const order of ['appeal', 'guarantee', 'execute']) {
    const s = readThread();
    remember(s, {
      bookOrder: order,
      pudding: true,
      replacement: 'split',
      tuckJob: 'child',
      fundRide: true,
      seaVote: true,
    });
    assert.deepEqual(s, {
      ...defaults,
      met: true,
      order,
      pudding: true,
      shift: 'split',
      job: 'child',
      fare: true,
      vote: true,
    });
  }
  const seen = new Set();
  for (const scene of scenes) {
    const { title, data, pose } = scene;
    assert.ok(!seen.has(title), title + ' reused');
    seen.add(title);
    const s = readThread(data);
    assert.deepEqual(s, { ...defaults, ...data }, title + ' drops a choice');
    assert.deepEqual(readThread(JSON.parse(JSON.stringify(s))), s, title + ' cannot be restored');
    const { tasks, notes } = daybook(s, s.away ? { period: 'Saturday' } : null);
    assert.ok(tasks.length > 0, title + ' has no direction');
    for (const t of tasks) {
      assert.ok(t.title && t.search > 0);
      assert.ok(t.at.every(Number.isFinite));
      if (s.away) assert.ok(t.at[0] > EAST && t.at[0] < EAST + LENGTH && t.at[1] > NORTH && t.at[1] < SOUTH);
    }
    assert.ok(notes.every((line) => typeof line === 'string' && !line.includes('undefined')));
    const [x, y, z, dir, body] = pose;
    if (s.away) assert.ok(readLanding([x - EAST, y, z, Number(body === 'rat'), dir, 0, 0.1]), title);
    else assert.ok(x < EAST);
    s.reel[0] = -99;
    s.settings[1] = -99;
    assert.notEqual(data.reel?.[0], -99);
    assert.notEqual(data.settings?.[1], -99);
  }
}
function light() {
  for (const [j, a] of angles.entries()) {
    const form = j === 2 ? 'rat' : 'cat';
    const [x, y, z] = a.eye,
      h = y - eyeHeight[form];
    const shot = sight(j, x, h, z, form);
    assert.ok(shot.matched);
    close(shot.dx, 0);
    close(shot.dy, 0);
    assert.ok(!sight(j, x + 1.1, h, z, form).matched);
  }
  assert.deepEqual(combinations(holes).filter(aligned), [setting]);
  let aperture = [0, 0, 0];
  for (const i of [2, 1, 0]) {
    for (let j = 0; j < setting[i]; j++) aperture = stepAperture(aperture, i);
  }
  assert.ok(aligned(aperture));
  assert.deepEqual(readPanes([0, 1, 2, 3, 4, 5, 5]), initial);
  let panes = readPanes();
  for (let i = 0; i < panes.length; i++) panes = exchange(panes, i, panes.indexOf(i));
  assert.ok(whole(panes) && !whole(initial));
  const solved = [];
  for (let i = 0; i < 20; i++) {
    if (replica(i)) solved.push(i);
    const { velocity } = timing(i);
    close(passing(i, 1).boat - passing(i, 0).boat, velocity);
    assert.ok(Number.isFinite(trace(i)));
    for (let j = 0; j < 3; j++) assert.ok(turn(i, j) >= 0 && turn(i, j) < 20);
  }
  assert.deepEqual(solved, [15]);
}
function rockPools() {
  const graph = tenants.map(() => new Set());
  for (const [i, state] of tenants.entries()) {
    for (let hood = 0; hood < 8; hood++) {
      const step = vacancy(i, hood);
      if (!step) continue;
      assert.equal(opening(hood, step.source), step.target);
      assert.equal(opening(hood, step.target), step.source);
      const next = state.slice();
      next[step.id] = step.target;
      assert.deepEqual(next, tenants[step.next]);
      assert.ok(next[0] - next[1] > state[0] - state[1]);
      graph[i].add(step.next);
    }
  }
  // Both first arrivals work. No intermediate arrangement is a dead end.
  function routes(i) {
    if (i === 5) return 1;
    const ways = Array.from(graph[i], routes).reduce((a, b) => a + b, 0);
    assert.ok(ways > 0);
    return ways;
  }
  assert.equal(routes(0), 2);
}
function islands() {
  for (const level of levels) {
    const clear = channel([], { value: level });
    for (const [j, p] of ports.entries()) {
      assert.equal(portAt(p.x, p.z), j);
      assert.ok(clear(p.x, p.z), 'Boat stranded at ' + p.name);
      assert.ok(sand(p.x, p.z) < level);
      for (const rat of [false, true]) {
        const marked = atBerth(j, level, rat);
        assert.deepEqual(readLanding(marked), marked);
        assert.equal(marked[3], Number(rat));
        assert.equal(portAt(marked[0], marked[2]), j);
        assert.ok((marked[0] - p.edge) * (p.edge - p.x) > 0, 'The foot of the gangway must be on the pier.');
      }
    }
  }
  const ship = { x: 0, z: 0, dir: 0, rate: 0, turn: 0 };
  for (let i = 0; i < 240; i++) underway(ship, { x: 0, z: -1, run: true }, 1 / 30, (_x, z) => z >= -3);
  assert.ok(ship.z >= -3 && ship.z < -2.88);
  for (let i = 0; i < 120; i++) underway(ship, { x: 0, z: 1 }, 1 / 30, () => true);
  assert.ok(ship.z > 0);
  const rolls = combinations([6, 6, 6, 6]);
  assert.deepEqual(
    rolls.filter((r) => outOfTime(r) < 0),
    [highNoon],
  );
  for (let v of rolls) {
    for (let i = 0; i < 4; i++) v = wind(v, i, (8 - moment(v, i)) % 6);
    assert.deepEqual(v, highNoon);
  }
  assert.equal(liftHeight(6, false, 'rat'), 2);
  assert.equal(liftHeight(7, true, 'rat'), 5);
  for (let i = 0; i <= 7; i++) {
    assert.ok(liftHeight(i, false, 'rat') < 5);
    assert.ok(reading(i, true, 'cat') < 5);
  }
  const accepted = [];
  for (const dials of combinations(settings)) {
    const { first, samples, results } = tests(dials);
    assert.equal(samples.length, length * gusts.length);
    assert.ok(samples.every((q) => Number.isFinite(q.shaft) && q.shaft >= 0));
    if (first < 0) {
      assert.ok(results.every((r) => r.cause === 'fair'));
      accepted.push(dials);
    }
  }
  assert.deepEqual(accepted, [[1, 1, 1, 2]]);
  assert.equal(tests([0, 0, 0, 0], true).first, -1);
}
function post() {
  const flight = { period: 'Low tide' };
  const scene = readThread(scenes.find((v) => v.data.mail === 1).data);
  const unread = (s) => daybook({ ...scene, ...s }, flight);
  assert.equal(unread({ mail: 0 }).title, 'Sunday');
  assert.equal(unread({}).title, 'Gull Post');
  assert.equal(unread({ course: [133.57, -16.93, 0] }).title, 'Sunday');
  assert.equal(unread({ mail: 4, stamps: 7 }).title, 'Sunday');
  for (let stamps = 0; stamps < 8; stamps++) {
    const { tasks } = unread({ air: [117, -13, 13.616, 0, 1], stamps });
    if (stamps === 7) assert.equal(tasks[0].id, 'post');
    else
      for (let j = 1; j < 4; j++)
        assert.equal(
          tasks.some((t) => t.id === 'address' + j),
          !(stamps & (1 << (j - 1))),
        );
  }
  for (const [j, q] of stations.entries()) assert.equal(stationAt(q), j);
  for (const [i, [, dx, dz]] of currents.entries()) {
    const b = adrift([74, -4, height(i), i, 0], 0);
    for (let j = 0; j < 90; j++) motion(b, {}, 1 / 30);
    close(b.vx, dx, 0.01);
    close(b.vz, dz, 0.01);
    assert.deepEqual(course(adrift(course(b), 0)), course(b));
    b.rest = 1;
    for (let j = 0; j < 65; j++) motion(b, {}, 1 / 30);
    close(b.vx, 0);
    close(b.vz, 0);
  }
  const b = adrift([74, 0, height(0), 0, 1], 0);
  assert.ok(motion(b, { z: -1 }, 1 / 30));
  assert.equal(b.n, 1);
  assert.equal(b.rest, 0);
  assert.ok(!motion(b, { z: -1 }, 1 / 30));
  assert.equal(b.n, 1);
  for (let j = 0; j < 1500; j++) motion(b, { z: -1 }, 1 / 30);
  assert.equal(b.n, 4);
  assert.ok(readAir(course(b)));
}
function afternoon() {
  const solved = [],
    mistakes = new Set();
  for (const g of combinations([3, 3, 3, 3])) {
    const { stuck, amount } = current(g);
    close(amount[9] + amount[10] + amount[11], 1);
    if (stuck) mistakes.add(stuck);
    else solved.push(g.join(''));
  }
  assert.deepEqual(solved, ['1010', '1211', '2102', '2121']);
  assert.deepEqual([...mistakes].sort(), ['dry', 'low', 'tilt']);
  const roof = [78, 3.052, 7.421, -1.5708, 0, 35],
    ride = [75.214, 3.074, 39.789, -2.761, -0.122, 35];
  const sketch = pictureOf(roof),
    van = pictureOf(ride);
  assert.deepEqual(sketch.slice(0, 2), [3, 0]);
  assert.deepEqual(van.slice(0, 2), [0, 1]);
  assert.deepEqual(pictureOf(roof, () => false).slice(0, 2), [0, 0]);
  let album = member(member([], sketch), van);
  assert.deepEqual(pages(album), [sketch, van]);
  assert.deepEqual(member(album, van), album);
  for (let i = 1; i <= 8; i++) album = member(album, [i, 0, ...roof]);
  assert.equal(album.length, 6);
  assert.deepEqual(pages(album)[1], van);
}
function portrait() {
  const line = lens();
  assert.ok(line.sample.every((k) => k < line.W * line.H));
  for (let i = 0; i < 2; i++) {
    const strip = readNegative();
    assert.equal(outcome(strip), 'west');
    for (const [j, [x, z, y, dir]] of marks.entries()) strip[j * (slots - 1)] = [x, y, z, dir, i ^ j];
    assert.equal(outcome(strip), 'both');
    assert.deepEqual(readNegative(strip), strip);
    strip[4] = [pivot[0], DECK, pivot[2] - 0.48, 0, 0];
    assert.equal(outcome(strip), 'middle');
    strip[4] = null;
    strip.at(-1)[4] ^= 1;
    assert.equal(outcome(strip), 'alone');
    strip[slots - 1] = null;
    assert.equal(outcome(strip), 'east');
  }
}
for (const fn of [saveFiles, light, rockPools, islands, post, afternoon, portrait]) fn();
console.log(
  'Apricot Pier checks passed. ' +
    scenes.length +
    ' rehearsals and seven groups of save, navigation and puzzle checks.',
);
