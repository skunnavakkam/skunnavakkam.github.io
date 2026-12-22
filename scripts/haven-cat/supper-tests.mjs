import assert from 'node:assert/strict';
import { readThread, cleanPan, last, dishes } from '../../static/haven-cat/supper-state.js';
import { openKitchen } from '../../static/haven-cat/supper-kitchen.js';
import { balance, weights, trade, griddle, pour, braid } from '../../static/haven-cat/supper-fire.js';
import { pieces, bargain, blocked, turns, firstSitting } from '../../static/haven-cat/supper-chair.js';
import { shares, dinner, spin, start, seat, tier } from '../../static/haven-cat/supper-feast.js';
import { bits, divide, heat, stacks, flipLayers, sealed } from '../../static/haven-cat/supper-rinds.js';
import {
  fight,
  evidence,
  bitterPair,
  crownRules,
  turnOrange,
  pressOrange,
  zest,
} from '../../static/haven-cat/supper-cup.js';
import { parse, cookUntil, burnt, host, breakfast } from './supper-paths.mjs';

let checks = 0;
function cleanLine(s) {
  assert.equal(typeof s, 'string', String(s));
  assert.ok(s.length > 0 && s.length <= 235, s);
  assert.doesNotMatch(s, /undefined|NaN|null|\[object|[:;]/, s);
}
function harness(seed, focus = true, purse = 0) {
  let cash = purse,
    engine;
  let question = null;
  let work;
  let writes = 0;
  const ctx = {
    state: readThread(seed),
    P: { form: 'cat', pos: { x: 0, y: 0, z: 0 } },
    active: focus,
    clear() {},
    say(lines, next) {
      for (const [name, line] of lines) {
        cleanLine(name);
        cleanLine(line);
      }
      next?.();
    },
    toast(title, line) {
      cleanLine(title);
      if (line) cleanLine(line);
    },
    ask(who, line, options, fn) {
      cleanLine(who);
      cleanLine(line);
      assert.ok(options.length >= 2 && options.length <= 4, line);
      const keys = [];
      for (const [id, text, detail] of options) {
        assert.ok(id);
        assert.ok(!keys.includes(id));
        keys.push(id);
        cleanLine(text);
        if (detail) cleanLine(detail);
      }
      assert.equal(question, null);
      question = { keys, fn };
    },
    follow() {
      if (!ctx.state.begun) ctx.state = readThread();
      ctx.active = true;
      engine.sync();
    },
    leave() {
      ctx.active = false;
      engine.sync();
    },
    get cash() {
      return cash;
    },
    spend(n) {
      if (n > cash) return false;
      cash -= n;
      return true;
    },
    earn(n) {
      cash += n;
      ctx.save();
    },
    save() {
      writes++;
      const next = readThread(JSON.parse(JSON.stringify(ctx.state)));
      assert.deepEqual(
        next,
        ctx.state,
        'A change failed to survive round-trip at ' + ctx.state.round + ' ' + work,
      );
    },
  };
  engine = openKitchen(ctx);
  engine.sync();
  function reply(id) {
    assert.ok(question && question.keys.includes(id), work + ' wanted ' + id + ' got ' + question?.keys.join());
    const fn = question.fn;
    question = null;
    fn(id);
  }
  function use(token, allow = false) {
    assert.equal(question, null);
    work = token;
    const { key, sector, form, reply: id } = parse(token);
    const station = engine.nodes.find((n) => n.key === key);
    assert.ok(station, 'Missing ' + token + ' at ' + ctx.state.round);
    const [x, y, z, yaw = 0] = station.at;
    assert.ok([x, y, z].every(Number.isFinite));
    const theta = yaw + ((sector ?? 0) * Math.PI * 2) / (station.paint.arms ?? 4);
    ctx.P.form = form;
    ctx.P.pos = { x: x + 0.44 * Math.sin(theta), y, z: z + 0.44 * Math.cos(theta) };
    cleanLine(station.label);
    const before = writes;
    station.use();
    if (id) reply(id);
    if (question && !allow && ctx.state.round !== last)
      throw Error(token + ' has unhandled dialogue ' + question.keys);
    if (writes > before) {
      const saved = JSON.stringify(ctx.state),
        old = cash;
      station.use();
      assert.equal(JSON.stringify(ctx.state), saved, 'stale action ' + token);
      assert.equal(old, cash);
    }
    const info = engine.info();
    cleanLine(info.title);
    assert.ok(info.tasks.length <= 4);
    info.tasks.forEach((task) => cleanLine(task.title));
    info.notes.forEach(cleanLine);
    info.history.flatMap((h) => h.lines).forEach(cleanLine);
    assert.equal(info.complete, ctx.state.round === last);
    assert.equal(info.history.length, ctx.state.round);
    assert.equal(engine.nodes.length, new Set(engine.nodes.map((n) => n.key)).size);
    checks++;
    return station;
  }
  function reload() {
    ctx.state = readThread(JSON.parse(JSON.stringify(ctx.state)));
    const info = engine.info();
    engine.sync();
    assert.deepEqual(info, engine.info());
  }
  return {
    ctx,
    engine,
    use,
    reply,
    reload,
    get choices() {
      return question?.keys;
    },
    get cash() {
      return cash;
    },
  };
}
function play(model, line, after = null) {
  for (const token of line.trim().split(/\s+/)) {
    after?.(model);
    model.use(token);
    if (!model.choices) model.reload();
  }
}

const h = harness(undefined, false);
h.use('offer.back');
assert.equal(h.ctx.state.begun, false);
h.use('offer.yes');
assert.equal(h.ctx.state.begun, true);
const starts = [];
for (const [i, line] of cookUntil.entries()) {
  starts.push(structuredClone(h.ctx.state));
  play(h, line);
  assert.equal(h.ctx.state.round, i + 1, dishes[i][0]);
  assert.equal(h.ctx.state.meals[i].grade, 3, dishes[i][0]);
}
const alternate = [];
for (const [j, route] of [cookUntil, burnt, host].entries()) {
  const campaign = harness({ begun: true });
  for (const [i, line] of route.entries()) {
    try {
      play(campaign, line);
    } catch (error) {
      console.error({ j, i, line, before: campaign.ctx.state.pan });
      throw error;
    }
    assert.equal(campaign.ctx.state.round, i + 1, dishes[i][0]);
  }
  assert.equal(campaign.cash, 46);
  assert.equal(campaign.ctx.state.meals.at(-1).style, j);
  alternate.push(structuredClone(campaign.ctx.state));
  assert.deepEqual(campaign.choices, ['stay', 'leave']);
  campaign.reply(j === 1 ? 'leave' : 'stay');
  if (j === 1) {
    assert.equal(campaign.ctx.active, false);
    continue;
  }
  play(campaign, breakfast);
  assert.equal(campaign.ctx.state.pan.pleased, 7);
  assert.equal(campaign.ctx.state.pan.served, 3);
  assert.equal(campaign.cash, 46);
}

// Enumerate the small physical systems independently of the hand-written
// routes. A change to one lever can otherwise quietly destroy the puzzle.
function breadth(first, next, done) {
  const q = first.map((s) => [s, 0]),
    visited = new Set();
  for (let i = 0; i < q.length; i++) {
    const [s, n] = q[i],
      key = JSON.stringify(s);
    if (visited.has(key)) continue;
    visited.add(key);
    if (done(s)) return n;
    for (const step of next(s)) if (step !== null) q.push([step, n + 1]);
  }
  return Infinity;
}
const keys = (n) => Array.from({ length: n }, (_, i) => i);
assert.deepEqual(
  keys(8).filter((i) => divide(i).good),
  [3, 4],
);
assert.equal(new Set(stacks).size, 120);
const flips = (i) => [2, 3, 4, 5].map((n) => flipLayers(i, n));
assert.equal(
  breadth([66], flips, (i) => sealed(stacks[i])),
  5,
);
for (let i = 0; i < 120; i++) for (const n of [2, 3, 4, 5]) assert.equal(flipLayers(flipLayers(i, n), n), i);
assert.equal(
  breadth(
    [[0, 3]],
    ([a, b]) => ['flip', 'pull', 'press'].map((v) => heat(a, b, v)),
    (v) => v.join() === '7,5',
  ),
  5,
);
const grated = keys(128).map((code) => {
  let tooth = 0,
    result = 1;
  for (let j = 0; j < 7; j++) {
    tooth = (tooth + 2 + ((code >> j) & 1)) % 9;
    result |= 1 << tooth;
  }
  return result;
});
assert.ok(grated.includes(491));
assert.ok(!grated.slice(0, 64).every((n) => n === 491));
for (const i of [0, 1, 2])
  for (const j of [0, 1, 2]) {
    if (i === j) continue;
    const third = 3 - i - j;
    assert.equal(fight(fight(i, j), third), third);
    assert.equal(fight(fight(i, j), third), fight(third, fight(j, i)));
  }
for (let chef = 0; chef < 4; chef++) {
  const pair = bitterPair(chef),
    anchor = [1, 6, 4, 0][chef];
  assert.equal(bits(pair).length, 2);
  for (let set = 0; set < 8; set++) {
    for (let tests = 0; tests < 256; tests++) {
      const { safe, contrast, certain } = evidence(tests, set, pair);
      if (contrast) assert.ok(safe);
      if (certain) {
        assert.ok(contrast);
        assert.ok([3, 5, 6, 7].every((v) => tests & (1 << v)));
      }
    }
  }
  assert.equal(keys(256).filter((mask) => Object.values(crownRules(mask, anchor)).every(Boolean)).length, 2);
}
for (const [heatTurns, take] of [
  [[false, true], 6],
  [[false, false], 4],
  [[], 0],
]) {
  const p = cleanPan(6);
  for (const r of heatTurns) turnOrange(p, r);
  zest(p, false);
  zest(p, false);
  assert.equal(pressOrange(p), take);
  assert.equal(p.wide, 2);
}
assert.equal(weights.length, 720);
assert.equal(weights.filter((w) => balance(w).every((v) => v === 0)).length, 12);
assert.equal(weights.filter((w) => balance(w).every((v) => v === 0) && w[1] === '7').length, 2);
for (let code = 0; code < 720; code++)
  for (let j = 0; j < 6; j++) for (let l = j + 1; l < 6; l++) assert.equal(trade(trade(code, j, l), j, l), code);
assert.equal(
  breadth(
    [[[0, 0, 0], 0]],
    ([levels, face]) =>
      levels.includes(8)
        ? []
        : [0, 1, 2].map((move) => {
            const r = griddle(levels, face, move);
            return [r.levels, r.face];
          }),
    (s) => s[0].join() === '6,4,2',
  ),
  10,
);
const decant = (n, goal) =>
  breadth(
    [[12, 0, 0, 0]],
    (s) => keys(n).flatMap((i) => keys(n).map((j) => pour(s, i, j))),
    (s) => s.join() === goal,
  );
assert.equal(decant(3, '4,4,4,0'), Infinity);
assert.equal(decant(4, '4,4,4,0'), 6);
assert.equal(decant(4, '3,3,3,3'), 5);
assert.equal(
  keys(64)
    .map((code) => braid(code, 6))
    .filter((w) => w.distinct === 6 && w.ends.join() === '0,1,2').length,
  6,
);
let good = 0;
for (let code = 0; code < 32; code++) {
  const { me, him, left, right } = pieces(code, 5);
  if (me < him) good++;
  assert.equal(me + him, 37);
  assert.equal(left, right);
}
assert.equal(good, 2);
for (let i = 0; i < 2; i++) {
  assert.deepEqual(
    keys(7).filter((n) => bargain(i, n, 0).share),
    [i === 0 ? 2 : 4],
  );
  assert.deepEqual(
    keys(7).filter((n) => bargain(i, n, 1).share),
    [2, 3, 4],
  );
  const order = firstSitting(i);
  const ok = keys(256).filter((code) =>
    turns(code, 4).every((u, index, w) => !blocked(u, w.slice(0, index), order)),
  );
  assert.equal(ok.length, 3);
}
for (const chef of [0, 1, 2, 3]) {
  const good = keys(2048)
    .map((n) => n * 2)
    .filter((n) => bits(n).length === 3)
    .map((mask) => shares(chef, mask))
    .filter((v) => v.good);
  assert.equal(good.length, 2);
  assert.equal(good.filter((v) => v.strict === 4).length, 1);
}
const guestLists = (line) =>
  line.length ? line.flatMap((g, i) => guestLists(line.filter((_, j) => j !== i)).map((l) => [g, ...l])) : [[]];
const all = guestLists([0, 0, 1, 1, 2, 3]);
assert.equal(all.length, 720);
const racks = new Map();
for (let i = 0; i < 729; i++) racks.set(tier(i).join(), i);
assert.equal(racks.size, 28);
for (const v of racks.values())
  for (const tied of [0, 1]) {
    const record = dinner(v, tied);
    const failures = all.filter((guests) => !seat(record.counts, tied, guests).good);
    assert.equal(failures.length, record.bad * 4);
    if (record.disaster) assert.equal(seat(record.counts, tied, record.disaster.order).good, false);
  }
for (const first of [2, 3]) {
  const initial = { front: 0, warmth: start.slice(), served: [], burnt: false };
  const dist = breadth(
    [initial],
    (s) => (s.burnt ? [] : [true, false].map((red) => spin(s, red, first))),
    (s) => s.served.length === 4,
  );
  assert.equal(dist, first === 2 ? 11 : 12);
}

// A save can arrive as imported JSON, not just a fresh run. Malformed
// transient prompts must never replay in a different file or borrow a win.
for (const raw of [
  null,
  14,
  '<img>',
  [],
  undefined,
  Object.create(null),
  { begun: 1, meals: [{ grade: 9 }], round: 20, pan: {} },
]) {
  assert.deepEqual(readThread(raw), readThread());
}
for (let i = 0; i <= last; i++) {
  const base = i === last ? alternate[0] : starts[i];
  const bad = { ...base, pan: { polluted: true, __proto__: { hidden: '<img onerror>' } } };
  for (const key of Object.keys(cleanPan(i))) bad.pan[key] = Number.MAX_SAFE_INTEGER;
  assert.deepEqual(readThread(bad), { ...base, pan: cleanPan(i) });
  const weird = harness({ ...base, meals: base.meals.map((m) => ({ ...m, style: 255, salt: 255 })) });
  const info = weird.engine.info();
  info.notes.forEach(cleanLine);
  info.history.flatMap((h) => h.lines).forEach(cleanLine);
  const saved = harness(base, false);
  assert.equal(saved.engine.nodes.filter((n) => n.use).length, 1);
  saved.use('offer.back');
  assert.equal(saved.ctx.active, false);
  saved.use('offer.yes');
  assert.equal(saved.ctx.active, true);
  assert.deepEqual(saved.ctx.state, base);
}
for (const [i, changes] of [
  [3, { head: 6 }],
  [4, { beat: 7 }],
  [4, { first: 1, second: 2, bet: 2, beat: 4 }],
  [10, { milk: 2 }],
  [10, { milk: 11, hat: 1 }],
  [11, { code: 51 }],
  [12, { code: 3 }],
  [15, { code: 5, length: 2 }],
  [16, { cuts: 4094 }],
  [18, { code: 65535 }],
]) {
  assert.deepEqual(cleanPan(i, changes), cleanPan(i));
}
{
  const k = harness(starts[4]);
  k.use('cup', true);
  assert.deepEqual(k.choices, ['cook0', 'cook1', 'cook2', 'back']);
  k.ctx.state = structuredClone(starts[6]);
  k.engine.sync();
  k.reply('cook1');
  assert.deepEqual(k.ctx.state, starts[6]);
  assert.equal(k.cash, 0);
}
{
  const k = harness(starts[19]);
  play(k, cookUntil[19]);
  k.reload();
  k.reply('leave');
  assert.ok(k.ctx.active, 'A stale callback switched files.');
  assert.equal(k.cash, 8);
}
assert.equal(alternate[1].meals[3].grade, 1);
assert.equal(alternate[1].meals[6].grade, 1);
assert.equal(alternate[1].meals[9].grade, 1);
assert.equal(alternate[1].meals[18].grade, 1);
assert.equal(alternate[2].meals[6].grade, 3);

// Exercise every action label, available response, body and direction from
// each distinct state encountered along three complete stories.
const tried = new Set();
function probe(model) {
  const state = model.ctx.state;
  const sig = JSON.stringify(state);
  if (tried.has(sig)) return;
  tried.add(sig);
  for (const station of model.engine.nodes) {
    if (!station.use) continue;
    for (const rat of [false, true])
      for (const sector of keys(station.paint.arms ?? 1)) {
        const name = station.key + '~' + sector + (rat ? '@r' : '');
        const test = harness(state);
        test.use(name, true);
        for (const id of test.choices ?? []) {
          const route = harness(state);
          route.use(name + '.' + id, true);
        }
      }
  }
}
for (const path of [cookUntil, burnt, host]) {
  const trial = harness({ begun: true });
  for (const phase of path) play(trial, phase, probe);
  trial.reply('stay');
  play(trial, breakfast, probe);
}
console.log('The Long Table passed', checks, 'action and callback checks from', tried.size, 'saved positions.');
console.log(
  'Three endings, all meal puzzles, 720 butter arrangements and',
  all.length * racks.size * 2,
  'door orders.',
);
console.log('Largest completed story', Math.max(...alternate.map((v) => JSON.stringify(v).length)), 'bytes.');
