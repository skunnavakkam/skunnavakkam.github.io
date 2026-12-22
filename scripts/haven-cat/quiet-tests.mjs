// Pure save and campaign regression tests. No DOM, renderer or player slot.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { outings, readThread } from '../../static/haven-cat/quiet-state.js';
import { stories } from '../../static/haven-cat/quiet-story.js';
import { names, held, R, P, B, escort } from '../../static/haven-cat/quiet-kit.js';
import { nextStage, reconcile, resolve } from '../../static/haven-cat/quiet-rules.js';
import { alleys, distance } from '../../static/haven-cat/quiet-route.js';
import { playingField } from '../../static/haven-cat/quiet-field.js';

const save = (s) => readThread(JSON.parse(JSON.stringify(s)));
function persisted() {
  const defaults = readThread();
  for (const bad of [
    null,
    true,
    -1,
    {},
    [],
    {
      index: 31,
      beat: -1,
      answer: 'mlgx',
      seed: 1000000,
      decisions: { night: 'open', xx: 3 },
      habits: { cat: -1, meow: NaN },
    },
    { marks: 256, clean: 0x40000000, losses: null, answer: 'mmmmm'.repeat(999) },
  ])
    assert.deepEqual(readThread(bad), defaults);
  const one = readThread({
    index: 10,
    beat: 1,
    seed: 33,
    marks: 1,
    decisions: { runner: 'cat' },
    habits: { rat: 1 },
  });
  const two = save(one);
  assert.deepEqual(one, two);
  two.decisions.runner = 'rat';
  two.habits.rat++;
  assert.equal(one.decisions.runner, 'cat');
  assert.equal(one.habits.rat, 1);
  assert.equal(readThread(JSON.parse('{"__proto__":{"index":30}}')).index, 0);
  const bad = readThread({ index: 1, beat: 15, marks: 127, answer: 'lgsss' });
  reconcile(stories, bad);
  assert.equal(bad.beat, 0);
  assert.equal(bad.marks, 0);
  assert.equal(bad.answer, '');
}

const actorId = (a) => a.name ?? a.kind;
function structure(stage) {
  const { items, task, area } = stage;
  const cast = items.filter((i) => i.name).map((i) => i.name);
  assert.equal(new Set(cast).size, cast.length, task + ' has a duplicate actor');
  assert.ok(task.length && area.length === 2 && area.every(Number.isFinite));
  assert.ok(
    items.some((i) => i.label || i.pass) || stage.trail || stage.crossing || stage.window,
    task + ' has no action',
  );
  for (const i of items) {
    assert.ok(i.at?.length >= 2 && i.at.every(Number.isFinite), task + ' malformed place');
    assert.ok(Object.hasOwn(names, i.crest), task + ' unknown crest on ' + actorId(i));
    assert.ok(!i.label || typeof i.label === 'string', task + ' invalid label on ' + actorId(i));
    if (i.ask) assert.ok(i.ask[2].length > 1, task + ' invalid choice');
    for (const name of [
      ...(i.seen ?? []),
      ...(i.hidden ?? []),
      ...(i.every ?? []),
      i.with?.[0],
      i.away?.[0],
      i.separate?.[0],
      i.posted?.[0],
    ].filter(Boolean))
      assert.ok(cast.includes(name), task + ' needs ' + name);
    if (i.signal)
      for (const c of i.answer)
        assert.ok(
          items.some((o) => o.signal === c),
          task + ' missing flag ' + c,
        );
    if (i.path) assert.ok(i.path.length && i.path.every((p) => p.length === 2 && p.every(Number.isFinite)));
    for (const source of [i, ...(i.ask?.[2]?.map((c) => c[1]) ?? []), i.finish].filter(Boolean)) {
      if (source.set) {
        const decisions = save({ decisions: source.set }).decisions;
        for (const [key, value] of Object.entries(source.set))
          assert.equal(decisions[key], value, task + ' missing decision ' + key);
      }
      for (const [who, text] of source.lines ?? [])
        assert.ok(who && typeof text === 'string' && text.length, task + ' empty dialogue');
    }
  }
}

function runCampaign(number, visited, choices) {
  let s = readThread({
    seed: number + 1,
    habits: { cat: number % 4, rat: number % 5, changed: number % 7, meow: number % 3, squeak: number % 4 },
  });
  let pay = 0,
    turns = 0;
  const pick = (list) => list[(number + s.index + s.beat) % list.length];
  while (s.index < outings && turns++ < 360) {
    const scene = nextStage(stories, s);
    const before = s.index + '.' + s.beat;
    visited.add(before);
    structure(scene);
    // A loaded race is always re-armed at its starting flag. All other
    // scenes keep partial signatures, powers of attorney and trial marks.
    const reloaded = save(s);
    reconcile(stories, reloaded);
    if (scene.retry != null) {
      assert.equal(reloaded.beat, scene.retry);
      assert.equal(reloaded.index, s.index);
    } else assert.deepEqual(reloaded, s, before + ' lost a checkpoint');
    const signal = scene.items.find((i) => i.signal);
    const finish = scene.items.find((i) => i.finish);
    let out;
    if (scene.trail) {
      const target = scene.trail.stops.find((stop) => !held(s, stop.id));
      out = { mark: target.id, of: scene.trail.stops.length, ...scene.trail.complete };
    } else if (scene.crossing && (!scene.crossing.exchange || number % 2)) {
      const npc = scene.items.find((i) => i.name === scene.crossing.name);
      assert.ok(npc.path.some((p) => distance(p, scene.crossing.at) < 0.1));
      out = scene.crossing.act;
    } else if (signal) {
      const code = signal.answer[s.answer.length];
      out = scene.items.find((i) => i.signal === code);
    } else if (scene.window && number % 2) out = scene.window.act;
    else if (finish) {
      out = number % 2 ? finish.finish : scene.items.find((i) => i.pass);
    } else {
      const actions = scene.items.filter(
        (i) => i.label && i.role !== 'escort' && !i.play && !i.resetAnswer && !i.pass,
      );
      if (actions.some((i) => i.set?.snare)) {
        const scout = scene.items.find((i) => i.name === P);
        out = actions.find((i) => scout.path.some((p) => distance(i.at, p) < 0.1));
      } else out = pick(actions.filter((i) => i.step !== 'stay'));
      assert.ok(out, before + ' no progression');
      if (out.ask) out = { ...out, ...pick(out.ask[2])[1] };
    }
    assert.ok(out, before + ' no outcome');
    const result = resolve(stories, s, out, out.form ?? (number % 2 === 0 ? 'rat' : 'cat'));
    if (result.pay) pay += result.pay;
    const snapshot = save(s);
    assert.deepEqual(snapshot, s, before + ' did not round-trip');
    for (const [k, v] of Object.entries(s.decisions)) choices.add(k + '=' + v);
    s = snapshot;
  }
  assert.equal(s.index, outings, 'campaign stalled');
  assert.equal(pay, 40, 'duplicate or missing awards');
  assert.equal(nextStage(stories, s), null);
  assert.equal(resolve(stories, s, { step: 1 }, 'rat').pay, undefined);
  assert.ok(JSON.stringify(s).length < 2048);
}

function fieldMechanics() {
  const boxes = [{ x1: -0.2, x2: 0.2, z1: -1, z2: 1, bot: 0, top: 2 }];
  const map = alleys(boxes, [], []);
  assert.ok(!map.clear([-2, 0], [2, 0]));
  const path = map.route([-2, 0], [2, 0]);
  assert.ok(path.length >= 3 && distance(path.at(-1), [2, 0]) < 0.01);
  let prev = [-2, 0];
  for (const next of path) {
    assert.ok(map.clear(prev, next));
    prev = next;
  }
  assert.ok(alleys([{ ...boxes[0], bot: 0.41 }], [], []).clear([-2, 0], [2, 0]), 'a rat fits under a chair');
  const actor = { kind: 'rat', at: [0, 0], role: 'watch', name: R, path: [[0, 0]], scan: 0, yaw: 0, view: 4.5 };
  const prize = { kind: 'seal', at: [0, 1.1], quiet: true, label: 'Test' };
  const hero = { form: 'rat', pos: { x: 0, z: 1.13, y: 0 }, speed: 0, onGround: true, yaw: Math.PI };
  const s = readThread();
  const field = playingField(alleys([], [], []), () => 1);
  field.deploy({ items: [actor, prize], back: 0 }, true);
  let caught;
  for (let i = 0; i < 50; i++) {
    const ev = field.update(0.05, hero, s);
    if (ev?.alarm) caught = ev;
  }
  assert.equal(caught?.back, 0);
  assert.equal(field.nearest(hero), null);
  hero.pos.z = 9;
  for (let i = 0; i < 100; i++) field.update(0.05, hero, s);
  assert.ok(!field.watched(), 'a hidden rat should lose the watch');
  field.deploy({ items: [{ ...actor, name: B }] }, true);
  hero.pos.z = -2;
  assert.equal(field.call(hero, s), undefined, 'Button does not hear a lure');
  field.deploy({ items: [actor] }, true);
  assert.equal(field.call(hero, s).noise, 'squeak');
  s.index = 5;
  s.habits.squeak = 4;
  const single = field.actorBy(R).investigate;
  field.call(hero, s);
  assert.ok(field.actorBy(R).investigate < single, 'old tricks are less effective');
  const wall = playingField(map, () => 0);
  wall.deploy({ items: [prize] });
  hero.pos.z = 1.1;
  assert.equal(wall.nearest(hero), null, 'a wall blocks actions');
  field.deploy({ items: [prize] });
  assert.equal(field.nearest(hero)?.def, prize);
  hero.onGround = false;
  assert.equal(field.nearest(hero), null);
}
// Picket must make a real turn, even when the player is in sight for
// several seconds. A call is a fixed place. It isn't a moving target.
function lawnBell(hz, form) {
  const s = readThread({ index: 2, beat: 0 });
  const field = playingField(alleys([], [], []), () => 1);
  const p = { form, pos: { x: -11.45, y: 0, z: -3.33 }, onGround: true, speed: 0 };
  const step = () => field.update(1 / hz, p, s);
  field.deploy(nextStage(stories, s), true);
  for (let i = 0; i < hz * 5; i++) assert.equal(step(), undefined);
  assert.equal(field.call(p, s), undefined);
  assert.equal(field.watched(), false, 'No alarms during the briefing');
  s.beat = 1;
  field.deploy(nextStage(stories, s));
  const guard = field.actorBy(P);
  const bell = field.actors.find((a) => a.def.kind === 'bell');
  let seen = 0,
    quiet = 0,
    longest = 0;
  for (let i = 0; i < hz * 18; i++) {
    step();
    if (guard.sees) seen++;
    quiet = field.watched() ? 0 : quiet + 1;
    longest = Math.max(longest, quiet);
    assert.ok(distance(guard.pos, bell.pos) < bell.def.away[1], 'The ordinary patrol stays on post');
  }
  assert.ok(seen > hz && longest > 1.75 * hz, 'Rook’s side of the lawn needs a visible turn');
  p.pos.x = -10.68;
  p.pos.z = -1.54;
  for (let i = 0; i < hz * 10; i++) {
    step();
    assert.equal(field.nearest(p), null, 'Turning away alone cannot free the knot');
  }
  assert.match(field.call(p, s).detail, /right here/);
  p.pos.x = -0.5;
  assert.match(field.call(p, s).detail, /No answer/);
  const tree = [-6.54, 2.21];
  [p.pos.x, p.pos.z] = tree;
  assert.equal(field.call(p, s).noise, form === 'cat' ? 'meow' : 'squeak');
  for (let i = 0; i < 5 * hz; i++) {
    const t = Math.min(1, i / (3 * hz));
    p.speed = t < 1 ? 1.9 : 0;
    p.pos.x = tree[0] + (-10.58 - tree[0]) * t;
    p.pos.z = tree[1] + (-1.45 - tree[1]) * t;
    step();
    assert.deepEqual(guard.interest, tree, 'Sight or footsteps replaced the call');
  }
  assert.ok(distance(guard.pos, tree) < 0.5);
  assert.equal(field.nearest(p), bell);
  resolve(stories, s, bell.def, form);
  assert.equal(s.beat, 2);
  field.deploy(nextStage(stories, s));
  assert.deepEqual(field.actorBy(P).interest, tree, 'The guard must not teleport back at pickup');
  // Walk into his sight with the stolen bell. The failed delivery is
  // playable again from the theft, without redoing the conversation.
  let caught;
  [p.pos.x, p.pos.z] = tree;
  for (let i = 0; i < hz * 2; i++) {
    const event = step();
    if (event?.alarm) {
      caught = event;
      break;
    }
  }
  assert.equal(caught?.back, 1);
  resolve(stories, s, caught, form);
  assert.equal(s.beat, 1);
  assert.equal(s.losses, 1);
  assert.deepEqual(save(s), s);
}

function darwin(hz, form, door) {
  const s = readThread({ index: 3, decisions: { door }, habits: { [form]: 5 } });
  const field = playingField(alleys([], [], []), () => 1);
  const p = { form, pos: { x: -10.5, y: 0, z: 5.15 }, onGround: true, speed: 0 };
  const step = () => field.update(1 / hz, p, s);
  const stage = nextStage(stories, s);
  field.deploy(stage, true);
  const runner = field.actorBy(P);
  // A frontal charge hides the ribbon. Sneaking up to the same rat
  // as soon as the coast clears should work without waiting in place.
  step();
  assert.ok(runner.tucked);
  assert.equal(field.nearest(p), null);
  p.pos.x = -11.7;
  p.pos.z = 3.13;
  for (let i = 0; i < hz; i++) step();
  assert.ok(!runner.tucked);
  p.pos.x = runner.pos[0] - 0.51 * Math.sin(runner.yaw);
  p.pos.z = runner.pos[1] - 0.51 * Math.cos(runner.yaw);
  step();
  assert.equal(field.nearest(p), runner, 'A clean catch should work on the first frame');
  const caught = save(s);
  resolve(stories, caught, runner.def, form);
  const questions = (state) => nextStage(stories, save(state)).items.find((i) => i.ask).ask[2];
  assert.equal(questions(caught).length, 2);
  // No flash of a flag or conversation across a wall counts as seeing
  // Button. Both the sender and her reply must be visible.
  const blind = playingField(alleys([], [], []), (x, y) => (y > 0.7 ? 0 : 1));
  blind.deploy(stage, true);
  field.deploy(stage, true);
  [p.pos.x, p.pos.z] = door === 'lawn' ? [-12.62, 7.56] : [-11.5, 8.1];
  const taps = [];
  for (let i = 0; i < hz * 14; i++) {
    assert.equal(blind.update(1 / hz, p, s)?.act, undefined, 'Observed a reply through the wall');
    const event = step();
    if (event?.taps) taps.push([event.taps.reply, i / hz]);
    if (!event?.act) continue;
    assert.ok(event.act.passive);
    resolve(stories, s, event.act, form);
    break;
  }
  assert.deepEqual(
    taps.map(([reply]) => reply),
    [false, true],
    form + ' on ' + door + ' missed the exchange',
  );
  assert.ok(taps[1][1] - taps[0][1] >= 0.55);
  assert.equal(s.beat, 0);
  assert.equal(s.decisions.knocks, 'seen');
  field.deploy(nextStage(stories, s));
  for (let i = 0; i < hz; i++) {
    const event = step();
    assert.equal(event?.act, undefined, 'Repeated observation');
    assert.equal(event?.taps, undefined, 'Repeated sound');
  }
  resolve(stories, s, runner.def, form);
  const choices = questions(s);
  assert.equal(choices.length, 3);
  resolve(stories, s, choices[2][1], form);
  assert.equal(s.beat, 2);
  assert.equal(save(s).decisions.knocks, 'asked');
}

function tactics() {
  const map = alleys([], [], []);
  const s = readThread({ index: 18 });
  const wing = playingField(map, () => 1);
  const watch = { kind: 'rat', role: 'watch', name: R, at: [0, 0], path: [[0, 0]], scan: 0, yaw: 0, accept: 'g' };
  const player = { pos: { x: 0, z: 1.6, y: 0 }, form: 'rat', speed: 0.57, onGround: true };
  wing.deploy({ items: [watch], sash: 'g' }, true);
  for (let i = 0; i < 16; i++) wing.update(0.05, player, s);
  assert.equal(wing.watched(), false, 'a matching uniform works from a distance');
  player.speed = 1.8;
  wing.update(0.05, player, s);
  assert.ok(wing.watched(), 'running spoils the disguise');
  wing.deploy({ items: [watch], sash: 'g' }, true);
  player.speed = 0;
  player.pos.z = 0.56;
  wing.update(0.05, player, s);
  assert.ok(wing.watched(), 'a nose can defeat the uniform');

  // A companion told to stay has to wait even when a decoy is used.
  player.pos.z = -1.4;
  wing.deploy({ items: [watch, escort(P, [0.1, -1.09])] }, true);
  wing.hold(wing.actorBy(P));
  assert.equal(wing.call(player, s).noise, 'squeak');
  assert.equal(wing.actorBy(P).stop, true);

  // Stop two can be witnessed first. A contact already in the notebook
  // cannot be counted twice on the next visit.
  const lesson = {
    name: R,
    marks: 0,
    stops: [
      { id: 0, stop: 1, crest: 'l', detail: 'First' },
      { id: 1, stop: 0, crest: 'm', detail: 'Second' },
    ],
  };
  wing.deploy({ items: [watch], trail: lesson }, true);
  const observation = wing.update(0.05, player, s);
  assert.equal(observation.mark, 1);
  assert.equal(wing.actorBy(R).signal, 'm');
  lesson.marks |= 2;
  assert.equal(wing.update(0.05, player, s), undefined);

  // Direction, height and location matter. Use both axes for the window test.
  const w = { room: 'Darwin Den', nx: 1, nz: 0, x: 0, z: 0, sill: 0.886, width: 1.392, rail: 1.774 };
  const door = playingField(map, () => 1, [w]);
  const stage = { items: [], window: { room: w.room, act: { set: { passage: 'short' } } } };
  function cross(x, y, z = 0, pane = w) {
    door.deploy(stage, true);
    Object.assign(player, { form: 'cat', onGround: false });
    Object.assign(player.pos, { x: x * pane.nx, y, z: z + x * pane.nz });
    door.update(0.05, player, s);
    player.pos.x = -player.pos.x;
    player.pos.z = z - x * pane.nz;
    return door.update(0.05, player, s)?.act;
  }
  assert.equal(cross(-0.1, 1), undefined);
  assert.equal(cross(0.1, 0.12), undefined);
  assert.equal(cross(0.1, 1, 1), undefined);
  assert.equal(cross(1, 1), undefined);
  assert.ok(cross(0.1, 1)?.fly);
  w.nx = 0;
  w.nz = -1;
  assert.ok(cross(0.1, 1)?.fly);
}
export function quietTests() {
  assert.equal(stories.length, outings);
  persisted();
  fieldMechanics();
  tactics();
  for (const hz of [20, 30, 60])
    for (const form of ['cat', 'rat']) {
      lawnBell(hz, form);
      for (const door of ['lawn', 'porch']) darwin(hz, form, door);
    }
  const visited = new Set(),
    choices = new Set();
  for (let i = 0; i < 36; i++) runCampaign(i, visited, choices);
  const total = stories.reduce((n, story) => n + story.beats.length, 0);
  assert.equal(visited.size, total, 'at least one scene cannot be reached');
  for (const member of [
    'knocks=seen',
    'knocks=asked',
    'law=sealed',
    'law=open',
    'sacrifice=cover',
    'sacrifice=win',
    'sacrifice=yield',
    'runner=cat',
    'runner=rat',
    'side=court',
    'side=garden',
    'writ=face',
    'writ=join',
    'lead=slow',
    'lead=quick',
  ])
    assert.ok(choices.has(member), member);
  return { outings, stages: total, decisions: choices.size };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(quietTests());
