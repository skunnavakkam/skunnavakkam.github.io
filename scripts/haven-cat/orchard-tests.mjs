// Exercise the full hill through the very same interactions, including
// rejected choices, current-file guards and a save round trip at each step.
import assert from 'node:assert/strict';
import { readThread, chapters, finale } from '../../static/haven-cat/orchard-state.js';
import { journey, tales } from '../../static/haven-cat/orchard-journey.js';
import { bit, count, flow, harvest, woodState, stage, donor, beds } from '../../static/haven-cat/orchard-year.js';
import { left, LOW, survey } from '../../static/haven-cat/orchard-land.js';
import { uphill } from '../../static/haven-cat/orchard-pass.js';
import { tensions } from '../../static/haven-cat/orchard-blossom.js';
import { portions, council } from '../../static/haven-cat/orchard-dry.js';
import { scenes } from '../../static/haven-cat/dev-orchard.js';

const plain = (source) => JSON.parse(JSON.stringify(source));
const copy = (source) => readThread(plain(source));
const scripts = new Set(),
  interactions = new Set();
let saves = 0,
  lineCount = 0;

function rehearsal(raw) {
  let prompt = null;
  const ctx = {
    P: { form: 'cat', onGround: true, pos: { x: 0, y: 0, z: 0 } },
    state: readThread(raw),
    active: true,
    paid: 0,
    save() {
      ++saves;
      const state = ctx.state;
      assert.deepEqual(copy(state), state, 'Lost state at ' + state.step);
      assert.ok(JSON.stringify(state).length <= 9000);
      assert.equal(ctx.info().complete, state.step === finale);
      assert.equal(ctx.info().history.length, state.step);
      assert.ok(ctx.info().complete || ctx.info().tasks.length, 'Missing goal in ' + state.step);
      assert.ok(ctx.info().tasks.length <= 4);
    },
    earn(coins) {
      assert.ok(coins >= 2 && coins <= 7);
      ctx.paid += coins;
      ctx.save();
    },
    follow() {
      ctx.active = true;
      sync();
    },
    leave() {
      ctx.active = false;
      sync();
    },
    clear() {},
    say(lines, fn) {
      for (const line of lines) {
        assert.ok(Array.isArray(line));
        assert.equal(line.length, 2);
        assert.equal(typeof line[1], 'string');
        assert.doesNotMatch(line[1], /\b(?:NaN|undefined|null)\b/);
        lineCount++;
        scripts.add(line.join(' '));
      }
      fn?.();
    },
    ask(who, q, choices, done) {
      assert.ok(!prompt);
      assert.equal(typeof q, 'string');
      assert.ok(choices.length && choices.length <= 4);
      scripts.add(q);
      prompt = { who, q, choices, done };
    },
    toast(label, detail) {
      assert.equal(typeof label, 'string');
      assert.equal(typeof detail, 'string');
      assert.doesNotMatch(label + ' ' + detail, /\b(?:undefined|NaN|null)\b/);
    },
  };
  const thread = journey(ctx);
  const sync = thread.sync;
  ctx.info = thread.info;
  sync();
  function answer(id) {
    assert.ok(prompt, 'No question for ' + id + ' at ' + ctx.state.step);
    const cur = prompt;
    prompt = null;
    assert.ok(
      cur.choices.some(([key]) => key === id),
      'Wrong answer ' + id + ' for ' + cur.q,
    );
    cur.done(id);
  }
  function get(key) {
    const result = thread.nodes.find((n) => n.key === key);
    assert.ok(result, 'No ' + key + ' in ' + ctx.state.step);
    return result;
  }
  function stand(d, x, z) {
    ctx.P.pos = { x: d === -1 ? x : left(d) + x, z: d === -1 ? z : LOW + z, y: 6 };
  }
  function go(d) {
    if (thread.district === d) return;
    const node = get('trail' + d);
    stand(node.d, ...node.at);
    node.use();
    assert.equal(thread.district, d);
  }
  function find(key) {
    go(get(key).d);
    const node = get(key);
    stand(node.d, ...node.at);
    return node;
  }
  function use(key, reply, form, voice = false) {
    assert.ok(!prompt, 'Outstanding reply before ' + key + ' in ' + ctx.state.step);
    if (form) ctx.P.form = form;
    const node = find(key);
    assert.equal(typeof node.label, 'string');
    interactions.add(ctx.state.step + '-' + key);
    const invoke = voice ? node.call : node.use;
    assert.equal(typeof invoke, 'function', 'No action for ' + key);
    const old = ctx.state.step;
    invoke();
    if (reply) answer(reply);
    if (old !== ctx.state.step) {
      const after = plain(ctx.state);
      const previous = ctx.paid;
      invoke();
      assert.deepEqual(after, ctx.state);
      assert.equal(previous, ctx.paid);
    }
  }
  function move(d, x, z) {
    go(d);
    stand(d, x, z);
    thread.walk();
  }
  const rat = (key, reply) => use(key, reply, 'rat');
  const cat = (key, reply) => use(key, reply, 'cat');
  const call = (key, form) => use(key, null, form, true);
  function loaded() {
    const s = ctx.state;
    ctx.state = copy(s);
    sync();
    return ctx.state;
  }
  return {
    thread,
    ctx,
    use,
    get,
    find,
    answer,
    rat,
    cat,
    call,
    move,
    loaded,
    here: () => ctx.state,
    asked: () => prompt,
    at(i) {
      assert.equal(ctx.state.step, i, chapters[i]);
      assert.equal(ctx.info().title, chapters[i]);
      if (i > 0) assert.equal(ctx.info().history[0].title, chapters[i - 1]);
      const before = plain(ctx.state),
        payment = ctx.paid;
      loaded();
      assert.deepEqual(ctx.state, before);
      assert.equal(ctx.paid, payment);
    },
  };
}

function unroll(seed) {
  const { ctx, cat, rat, call, use, answer, move, here, at, thread } = rehearsal();
  const alt = !!(seed % 2),
    route = seed % 3,
    plant = seed % 8;
  use('crate', 'back');
  assert.equal(here().begun, false);
  use('crate', 'ride');
  at(0);
  const initial = ctx.paid;
  use('Anise');
  if (alt) {
    call('plate', 'cat');
    cat('strap');
  } else {
    rat('plate');
    cat('plate');
    rat('strap');
  }
  at(1);
  use('Plover', alt ? 'share' : 'old');
  use('jug');
  if (alt) rat('cord');
  else cat('screw');
  use('screw');
  rat('tray');
  use('Plover');
  at(2);
  use('Hob');
  use('Plover');
  if (alt) {
    use('sack');
    rat('loop0');
    call('sack');
    cat('loop1');
    call('sack');
  } else {
    cat('loop1');
    cat('loop0');
    rat('loop0');
    rat('loop1');
  }
  use('Hob');
  at(3);
  cat('Plover');
  use('cart');
  use('road' + route);
  use('road' + ((route + 1) % 3));
  if (alt) use('road' + ((route + 2) % 3));
  use('Plover');
  at(4);
  use('Anise');
  for (const i of [0, 1, 2]) {
    rat('root' + i);
    cat('root' + i);
  }
  use('Anise');
  at(5);
  use('Anise');
  use(alt ? 'gift1' : 'gift0');
  use('bed' + plant);
  assert.equal(here().planted, plant + 1);
  const planted = here().seed;
  use('Anise', 'frost');
  at(6);
  use('Anise');
  use(alt ? 'tip0' : 'tip1');
  use('vice');
  if (alt) {
    cat('screw0');
    cat('screw1');
  } else for (let i = 0; i < 3; i++) cat('screw0');
  cat('vice');
  at(7);
  assert.ok(here().hold);
  use('tree0');
  assert.equal(here().hold, 0);
  use('Mica');
  use('husks');
  use('outlet');
  if (alt) rat('pipe');
  else {
    rat('gate1');
    use('outlet');
  }
  use('Mica', alt ? 'line' : 'keep');
  at(8);
  use('Mica', alt ? 'reserve' : 'bet');
  cat('gate0');
  cat('gate3');
  use('Mica');
  at(9);
  assert.equal(flow(here()).left, 1);
  use('Velvet');
  if (alt) call('tap2');
  else for (let j = 1; j < 4; j++) use('tap' + j);
  for (const i of [0, 4]) {
    use('tap' + i);
    use('tap' + i);
  }
  use('Velvet', alt ? 'move' : 'stay');
  at(10);
  use('Mica');
  use('highweb');
  use('lowweb');
  use('drain1');
  use('lowweb');
  use('Mica', alt ? 'hold' : 'cut');
  at(11);
  use('Plover');
  use('strip0at0');
  use('strip1at2');
  use('bowl2');
  if (alt) use('nest2');
  else use('nest0');
  use('Plover', 'spring');
  at(12);
  use('Plover');
  use('cuff0');
  use('cuff2');
  use('Plover');
  at(13);
  use('Anise');
  cat('wrist0');
  rat('wrist1');
  cat('tree0');
  use('wrist2');
  cat(alt ? 'tree1' : 'tree2');
  use('wrist3');
  use('Anise', 'tie');
  at(14);
  use('Plover');
  for (let i = 0; i < 4; i++) use('wrist' + i);
  use('wax0');
  use('balance');
  use('wax0');
  use('Plover', alt ? 'free' : 'keep');
  at(15);
  use('Velvet');
  use('rope' + route);
  for (let i = 0; i < 2; i++) for (let j = tensions[route][i]; j < 4; j++) rat('rope' + route + 'at' + i);
  use('Velvet', 'plant');
  at(16);
  assert.equal(here().bridge, route + 1);
  use('Mica');
  use('cold1');
  use('screen1');
  use('screen3');
  if (alt) {
    use('sheet0');
    use('screen2');
    use('screen2');
  }
  use('Mica', 'frost');
  at(17);
  use('Hob');
  for (let i = 0; i < (alt ? 4 : 2); i++) for (let j = 0; j < 3; j++) use('places' + i);
  use('Hob', 'picnic');
  at(18);
  const crop = plain(here().first);
  assert.equal(
    crop.yield.reduce((a, b) => a + b),
    crop.total,
  );
  use('Anise');
  use('knife');
  for (let i = 0; i < 4; i++) cat('slice' + i);
  use('Anise', crop.total >= crop.bet ? (alt ? 'save' : 'open') : alt ? 'share' : 'ask');
  at(19);
  use('Anise');
  rat('bites');
  use('cloth');
  use('net0');
  use('cloth');
  use('Anise', alt ? 'net' : 'share');
  at(20);
  cat('Plover');
  for (let j = 0; j < 3; j++) {
    cat('weight' + j);
    cat('weight' + j);
  }
  use('handles');
  use('balancecart');
  use('handles');
  use('Plover');
  at(21);
  use('Plover');
  use('cart');
  const trail = uphill[route];
  for (let j = 0; j < trail.length; j++) {
    if (j === 2) {
      if (alt) {
        use('layby' + route);
        call('axle' + route);
      } else if (route === 2) rat('axle2');
      else cat('axle' + route);
    }
    move(3, ...trail[j]);
  }
  at(22);
  cat('Mica');
  if (seed % 3 === 0) {
    cat('prop0');
    cat('prop0');
    cat('prop1');
    cat('prop1');
    cat('prop1');
    use('scar', 'prop');
  } else use('scar', alt ? 'cut' : 'leave');
  at(23);
  cat('Mica');
  cat('pot0');
  for (let i = 0; i < 4; i++) rat('pot1');
  use('Mica', alt ? 'crew' : 'reeds');
  at(24);
  use('Mica');
  if (seed % 3 === 1) {
    use('post');
    if (here().work.open !== 3) use('short');
    if (here().work.open !== 3) use('short');
  } else if (seed % 3 === 0) {
    use('post');
    use('short');
    if (here().work.open !== 3) {
      use('short');
      call('short');
    }
  } else {
    ctx.P.inWater = true;
    cat('cork0');
    rat('cork1');
    ctx.P.inWater = false;
  }
  assert.equal(here().work.open, 3);
  use('box');
  at(25);
  use('Mica');
  use('mat1');
  use('mat2');
  rat('gate0');
  assert.ok(portions(here()).shared || portions(here()).deep, JSON.stringify(portions(here())));
  use('Mica', 'mark');
  at(26);
  use('Velvet');
  for (let i = 0; i < 5; i++)
    if (alt) rat('lantern' + i);
    else cat('lantern' + i);
  use('wing4');
  use('Velvet', seed % 4 === 3 ? 'light' : 'leave');
  at(27);
  use('Anise');
  if (alt) {
    call('rock1');
    call('rock3');
  }
  cat('rock0');
  cat('rock2');
  rat('spoon');
  use('Anise', alt ? 'later' : 'house');
  at(28);
  use('Hob');
  use('Plover');
  use('Mica');
  use('Anise');
  use('bid0');
  use('bid1');
  use('bid2');
  use('bid2');
  assert(council(here(), here().work.pins).ready);
  use('vote', 'yes');
  at(29);
  use('Anise');
  use('leaf0');
  use('leaf1');
  use('estimate');
  use('estimate');
  if (alt) use('estimate');
  use('Anise', 'fruit');
  at(30);
  const last = plain(here().last);
  assert.equal(
    last.yield.reduce((a, b) => a + b),
    last.total,
  );
  assert.deepEqual(here().first, crop);
  use('Hob');
  for (const n of [0, 1]) {
    cat('bay' + n);
    rat('bay' + n);
  }
  use(alt ? 'seal0' : 'seal1');
  use('Hob', 'sign');
  at(31);
  use('Mica');
  for (let j = 0; j < 3; j++) {
    use('float' + j);
    use('flood' + j);
    if (alt) call('flood' + j);
    else if (j === 1) rat('flood1');
    else {
      cat('flood' + j);
      if (j === 2) cat('flood2');
    }
    use('basket' + j);
  }
  use('Mica', 'ready');
  at(32);
  assert.equal(here().survey, 7);
  use('Hob');
  use('road' + route);
  if (!alt) call('road' + route);
  use('road' + route);
  use('Hob', 'build');
  at(33);
  assert.equal(here().path, route + 1);
  cat('Hob');
  use('cart');
  for (let j = 0; j < trail.length; j++) {
    if (j === 2 && route === 1 && here().cut === 3) {
      use('layby1');
      call('axle1');
    }
    move(3, ...trail[j]);
  }
  use('well');
  use('Hob');
  at(34);
  use('Anise');
  use('second', alt ? 'bite' : 'offer');
  answer('stay');
  at(35);
  assert.equal(ctx.info().tasks.length, 0);
  assert(ctx.info().complete);
  assert.equal(here().seed, planted);
  assert.equal(here().planted, plant + 1);
  const paid = ctx.paid;
  if (alt) call('picnic');
  else use('picnic');
  at(35);
  assert.equal(here().company, 1);
  assert.deepEqual(here().spread, harvest(here()).yield);
  for (const guest of ['Anise', 'Hob', 'Velvet', 'Plover', 'Mica']) use(guest);
  use('extra');
  at(35);
  assert.equal(here().company, 2);
  for (let i = 0; i < 5; i++) {
    const current = here().cycle;
    use(i % 2 ? 'blanket3' : 'blanket0', 'yes');
    assert.equal(here().cycle, (current + 1) % 4);
    assert.equal(here().company, 0);
    const trees = woodState(here(), beds[plant][0]);
    assert(trees.newTrees['bed' + plant].size > 0.62);
  }
  assert.deepEqual(here().last, last);
  assert.equal(ctx.paid, paid);
  const stash = ctx.state;
  use('lower', 'ride');
  assert.equal(thread.district, -1);
  assert.equal(stash.away, false);
  use('crate', 'ride');
  assert.ok(thread.district >= 0);
  assert.equal(here().step, finale);
  assert.equal(
    ctx.paid - initial,
    here().log.reduce((sum, o) => sum + o.paid, 0),
  );
  return { crop: crop.total, last: last.total, route: here().path };
}
const summary = Array.from({ length: 12 }, (_, i) => unroll(i));
assert.equal(tales.length, finale);
assert.equal(new Set(summary.map((x) => x.route)).size, 3);
console.log({
  summary,
  saves,
  lineCount,
  interactions: interactions.size,
  words: [...scripts].join(' ').split(/\s+/).length,
});

function verifyBook() {
  const invalid = [
    undefined,
    null,
    false,
    0,
    '',
    [],
    {},
    { version: 1, begun: false, step: 35, log: scenes[35].data.log },
    { version: '1', begun: true, log: [{ out: 99 }] },
  ];
  for (const raw of invalid) assert.deepEqual(readThread(raw), readThread());
  const junk = {
    ...scenes[25].data,
    perch: [100, 0, 1, 0, 0, 0],
    log: [{ out: 1 }, { out: 0 }, { out: 55 }],
    step: 3,
    work: { seen: 123 },
    cuts: [-1, 222, '4', null, [], {}, false, true],
    storm: {},
    data: '<html>',
    mats: 7,
    strips: 15,
    tubes: 15,
    shelter: 9,
  };
  const clean = readThread(junk);
  assert.equal(clean.perch, null);
  assert.equal(clean.log.length, 1);
  assert.equal(clean.step, 1);
  assert.equal(clean.work.seen, 0);
  assert.deepEqual(clean.cuts, Array(8).fill(0));
  for (const k of ['mats', 'strips', 'tubes', 'shelter']) assert.equal(clean[k], 0);
  assert.equal(clean.data, undefined);
  assert.equal(clean.storm, undefined);
  for (const key of ['seen', 'touched', 'proof', 'open']) {
    const s = readThread({ ...scenes[31].data, work: { [key]: NaN } });
    assert.equal(s.work[key], 0);
  }
  const extreme = { ...scenes[35].data, log: Array(500).fill({ out: 253, mark: 2 ** 32, paid: 10 }) };
  const odd = {
    pins: Array(8).fill(15),
    open: 255,
    seen: 65535,
    marks: 255,
    proof: 65535,
    promise: 255,
    tool: 255,
    mix: 255,
  };
  const state = (n) => ({ ...extreme, log: extreme.log.slice(0, n), step: n, work: odd });
  for (const [i, scene] of scenes.entries()) {
    assert.equal(scene.title, chapters[i]);
    assert.equal(scene.data.step, i);
    assert.deepEqual(copy(scene.data), scene.data);
    assert.ok(scene.data.perch, scene.title);
    for (const data of [scene.data, state(i)]) {
      for (let district = 0; district < 4; district++) {
        const { ctx, thread } = rehearsal({ ...data, district });
        assert.equal(thread.district, district);
        assert.equal(new Set(thread.nodes.map((o) => o.key)).size, thread.nodes.length, 'Repeated key in ' + i);
        for (const o of thread.nodes) {
          if (o.use) assert.equal(typeof o.label, 'string', 'Missing label in ' + i + ' on ' + o.key);
          assert.ok(o.at.every(Number.isFinite));
          assert.ok(o.at[0] >= 0 && o.at[0] <= 56 && o.at[1] >= 0 && o.at[1] <= 48);
          assert.ok(Number.isInteger(o.d) && o.d >= 0 && o.d < 4);
        }
        for (const task of ctx.info().tasks) {
          assert.ok(task.at.length === 2 && task.at.every(Number.isFinite));
          assert.ok(task.at[0] >= left(district) && task.at[0] < left(district) + 56);
          assert.ok(task.at[1] >= LOW && task.at[1] < LOW + 48);
        }
        assert.doesNotMatch(JSON.stringify(ctx.info()), /\b(?:undefined|NaN|null)\b/);
        assert.ok(ctx.info().notes.every((x) => typeof x === 'string'));
        ctx.save();
      }
    }
  }
  // An invalid dropped test bag is replaced by a new matched set, not a
  // permanent state with no way to finish the four-branch comparison.
  const broken = state(14);
  broken.log[13] = { out: 4, mark: 0b001001001001 };
  const { use, at } = rehearsal(broken);
  for (let i = 0; i < 4; i++) use('wrist' + i);
  use('Plover', 'keep');
  at(15);
  for (const i of [21, 33]) {
    const rig = readThread(state(i));
    assert.equal(rig.work.proof, 0);
    assert.equal(rig.work.tool, 0);
    assert.equal(rig.work.pins[rig.path - 1], 0);
  }
  const keep = rehearsal(scenes[1].data);
  keep.use('Plover');
  const pending = keep.asked();
  const before = keep.here();
  const other = readThread(scenes[25].data);
  keep.ctx.state = other;
  keep.thread.sync();
  pending.done('old');
  assert.deepEqual(before, scenes[1].data);
  assert.deepEqual(other, scenes[25].data);
  const changed = rehearsal(scenes[32].data);
  changed.use('road1');
  changed.use('road1');
  changed.use('Hob');
  const promise = changed.asked();
  changed.loaded();
  promise.done('build');
  changed.at(32);
  assert.equal(changed.ctx.paid, 0);
}

function ecology() {
  const countFlow = (n) => [0, 1, 2, 3].map((i) => (n >>> (2 * i)) & 3);
  const dry = scenes[25].data;
  const winter = scenes[8].data;
  const streams = new Map();
  let distributions = 0;
  for (let spring = 0; spring <= 7; spring++) {
    const possible = { shared: 0, deep: 0, both: 0 };
    for (let n = 0; n < 256; n++)
      for (let mats = 0; mats <= 15; mats++) {
        if (count(mats) > 2) continue;
        const slats = countFlow(n);
        const year = { ...dry, spring, mats, slats };
        const { open, left, available, wet } = flow(year);
        assert.equal(available, 4 + count(spring & 6) + Number(!(spring & 1)));
        assert.equal(left + open.reduce((a, b) => a + b), available);
        assert.ok(open.every((v, i) => v >= 0 && v <= slats[i]));
        assert.ok(
          wet.every(
            (v, i) => v === open[i] + Number(bit(mats, i)) + Number(i === 1 && bit(spring, 0) && !open[i]),
          ),
        );
        const q = portions(year);
        if (q.deep) possible.deep++;
        if (q.shared) possible.shared++;
        if (q.deep && q.shared) possible.both++;
        distributions++;
      }
    // By this chapter one or two extra sources are open. Crew and the hard
    // underwater release allow a larger set of possible watering plans.
    if (spring & 2) assert.ok(possible.shared || possible.deep);
    streams.set(spring, possible);
  }
  assert.ok(streams.get(7).both > 0 && streams.get(7).both > streams.get(3).both);
  for (const spring of [0, 1]) {
    let solutions = 0;
    for (let n = 0; n < 256; n++) {
      const q = flow({ ...winter, spring, slats: countFlow(n) });
      if (q.left && q.wet.every((w, i) => w >= [2, 1, 1, 2][i])) solutions++;
    }
    assert.ok(solutions > 0);
  }
  const regular = {
    ...scenes[17].data,
    fed: [0, 0, 0, 0],
    graft: [0, 0, 0, 0],
    strips: 0,
    tubes: 0,
    bridge: 0,
    frostmark: 0,
    refuge: 0,
    dead: 2,
  };
  assert.equal(harvest(regular).total, 0);
  const open = { ...regular, tubes: 9, strips: 11, bridge: 1, graft: [4, 4, 2, 1] };
  const crop = harvest(open);
  assert.ok(crop.total > 12);
  for (let i = 0; i < 4; i++) {
    assert.equal(donor(regular, i).mask, 0);
    assert.ok(donor(open, i).mask & 6);
    assert.equal(harvest({ ...open, slats: [0, 0, 0, 0], spring: 0 }).yield[i], 0);
    assert.ok(harvest({ ...open, frostmark: 15 }).yield[i] < crop.yield[i]);
    assert.ok(woodState({ ...open, first: crop }, i, stage(scenes[18].data)).apples);
  }
  // A family unable to pay for all three provisions can still reach a
  // majority. Preserving darkness, wetlands, wood and support changes who.
  let full = 0,
    coalitions = 0;
  for (let credit = 0; credit <= 7; credit++)
    for (let means = 0; means <= 1; means++)
      for (const hollow of [0, 2])
        for (let cut = 1; cut <= 3; cut++) {
          const state = { ...scenes[28].data, credit, means, hollow, cut };
          let solutions = 0;
          for (let i = 0; i < 27; i++) {
            const p = council(state, [i, Math.floor(i / 3), Math.floor(i / 9)]);
            if (!p.ready) continue;
            assert.ok(p.used <= p.total && count(p.seats) >= 3);
            solutions++;
            if (p.seats === 15) full++;
            else coalitions++;
          }
          assert.ok(solutions > 0);
        }
  assert.ok(full > 0 && coalitions > 0);
  const land = [0, 1, 2, 3].map(survey);
  for (const scene of scenes) {
    const { perch, district } = scene.data;
    const ground = land[district].ground(...perch);
    assert.ok(perch[2] + 0.05 >= ground && perch[2] - ground < 1.8);
  }
  console.log({ distributions, full, coalitions });
}

verifyBook();
ecology();

// A pessimistic route may end with very little fruit. Keep every response,
// even a total crop failure, playable through the dry year and after.
for (const total of [0, 1, 4, 5]) {
  const first = { ...scenes[18].data.first, bet: 4, yield: [0, total, 0, 0], total };
  const r = rehearsal({ ...scenes[18].data, first });
  r.use('Anise');
  r.use('knife');
  r.cat('slice0');
  r.cat('slice1');
  r.use('Anise', total >= 4 ? 'save' : total ? 'ask' : 'share');
  r.at(19);
  assert.equal(r.here().credit & 1, Number(total > 4));
}
{
  const s = { ...scenes[35].data, slats: [0, 0, 0, 0], spring: 0, mats: 0, tubes: 0, strips: 0, refuge: 0 };
  const r = rehearsal(s);
  r.use('picnic');
  assert.deepEqual(r.here().spread, [0, 0, 0, 0]);
  r.use('extra');
  for (const name of ['Anise', 'Mica', 'Plover', 'Velvet', 'Hob']) r.use(name);
  r.at(35);
}
{
  const r = rehearsal(scenes[33].data);
  r.use('Hob');
  r.use('cart');
  const index = r.here().path - 1;
  r.move(3, ...uphill[index][0]);
  r.loaded();
  r.use('cart', 'back');
  assert.equal(r.here().work.pins[index], 1);
  r.use('cart', 'park');
  assert.equal(r.here().work.pins[index], 0);
  r.at(33);
}
// A pollen-bearing visitor can still take a swim or wash the dust off.
for (const form of ['cat', 'rat']) {
  const r = rehearsal({ ...scenes[13].data, hold: 4 });
  r.use('tree1', undefined, form);
  assert.equal(r.here().pollen, 3);
  r.ctx.P.inWater = true;
  r.thread.walk();
  assert.equal(r.here().pollen, 0);
  assert.equal(r.here().hold, 4);
  r.ctx.P.inWater = false;
  r.use('wash');
  r.at(13);
  assert.equal(r.here().hold, 0);
}
console.log('Saved and restored', saves, 'interactions without losing any state.');
