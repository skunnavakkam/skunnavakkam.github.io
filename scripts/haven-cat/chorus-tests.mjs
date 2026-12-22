import assert from 'node:assert/strict';
import { songs, chart, imprint } from '../../static/haven-cat/chorus-music.js';
import { roundSession, wheelPlayer } from '../../static/haven-cat/chorus-round.js';
import { readThread, last, validLoop } from '../../static/haven-cat/chorus-state.js';
import { concert } from '../../static/haven-cat/chorus-story.js';
import { take } from '../../static/haven-cat/chorus-take.js';
import {
  jars,
  pour,
  wheel,
  turn,
  splice,
  allowed,
  takeNight,
  critique,
  pulse,
  pluck,
  flex,
  seats,
  objection,
  composeAnswer,
  evidence,
} from '../../static/haven-cat/chorus-rules.js';
import { calls, parse, route } from './chorus-routes.mjs';

const records = new Map();
const snapshot = (state) => JSON.stringify(state);
let probes = 0;
function index(state) {
  const im = snapshot(state);
  assert.equal(snapshot(readThread(JSON.parse(im))), im);
  records.set(im, state.step);
}

function walk(n, p, form) {
  const [x, y, z] = n.at;
  p.form = form;
  p.pos = { x, y, z };
}
function make(seed, options = {}) {
  let action, scene;
  const state = readThread(seed);
  const actor = { form: 'cat', onGround: true, pos: { x: 17.9, y: 0, z: 31.4 } };
  const out = { writes: 0, award: 0, lines: [], picks: [] };
  const ctx = {
    state,
    active: options.active ?? true,
    P: actor,
    save() {
      out.writes++;
      index(ctx.state);
    },
    earn(n) {
      out.award += n;
      ctx.save();
    },
    clear() {},
    follow() {
      ctx.state = readThread(ctx.state);
      ctx.active = true;
      scene.sync();
    },
    leave() {
      ctx.active = false;
      scene.sync();
    },
    ask(who, text, answers, done) {
      assert.ok(who && text && answers.length > 1);
      out.picks.push(...answers.map(([key]) => key));
      let chosen = options.pick ?? action?.reply ?? answers[0][0];
      if (!answers.some(([id]) => id === chosen)) chosen = answers[0][0];
      out.choose = done;
      if (!options.stale) done(chosen);
    },
    say(lines, done) {
      for (const [who, text] of lines) {
        assert.ok(who && text);
        assert.doesNotMatch(text, /undefined|NaN/);
        out.lines.push(text);
      }
      out.cb = done;
      if (!options.stale) done?.();
    },
    toast(a, b) {
      assert.ok(a);
      assert.doesNotMatch(a + ' ' + (b ?? ''), /undefined|NaN/);
    },
  };
  const hooks = {
    build(nodes) {
      assert.equal(nodes.length, new Set(nodes.map((n) => n.key)).size);
      for (const n of nodes) {
        assert.ok(n.at?.length >= 3 && n.at.every(Number.isFinite), n.key);
        if (n.use) {
          assert.ok(n.label, 'Missing prompt ' + n.key);
          assert.doesNotMatch(n.label, /undefined|NaN/);
        }
      }
    },
    sing(key, spec, done) {
      out.spec = spec;
      out.sing = done;
      if (options.stale) return;
      if (spec.loop) done({ played: action.reply ?? '' });
      else if (spec.song === undefined) done({ played: action?.reply ?? '0'.repeat(spec.length) });
      else {
        const trial = take(spec.song, spec.phrase, spec.kept, spec.repair, spec.question);
        if (!options.fail)
          for (const note of trial.hits) {
            trial.down(note.lane, note.time + 0.013);
            trial.up(note.lane, note.time + Math.max(0.089, note.length));
          }
        done(trial.finish());
      }
    },
    listen(keys) {
      assert.match(keys, /^[0-3]*$/);
    },
    pluck(pitch, n) {
      assert.ok(pitch && Number.isFinite(n));
    },
  };
  scene = concert(ctx, hooks);
  scene.sync();
  function use(token) {
    action = parse(token);
    const { key, rat } = action;
    probes++;
    const form = rat ? 'rat' : 'cat';
    if (key.startsWith('call')) {
      const [x, z] = calls[+key.at(-1)];
      actor.form = form;
      actor.pos = { x, y: 0.041, z };
      scene.call();
    } else {
      const n = scene.nodes.find((n) => n.key === key);
      assert.ok(n?.use, ctx.state.step + ' missing ' + token);
      walk(n, actor, form);
      if (key.startsWith('floor')) {
        const p = actor.pos;
        actor.pos = { x: -21, y: 0.012, z: 40.482 };
        scene.walk(1 / 45);
        actor.pos = p;
        scene.walk(1 / 45);
      } else n.use();
    }
    const page = scene.info();
    assert.equal(page.complete, ctx.state.step === last);
    assert.ok(page.progress);
    assert.equal(page.history.length, ctx.state.step);
    if (ctx.active && !page.complete) assert.ok(page.tasks.length > 0 && page.tasks.length <= 4);
    assert.doesNotMatch(JSON.stringify(page), /undefined|NaN/);
    return out;
  }
  return { ctx, out, scene, use };
}

for (let i = 0; i < songs.length; i++) {
  const song = songs[i];
  const { notes, calls: demo } = chart(i);
  assert.equal(song.bars.length, 4 * song.fold);
  assert.ok(song.duration > 39 && notes.length >= 55);
  for (const n of [...notes, ...demo])
    assert.ok(n.lane >= 0 && n.lane < 4 && n.pitch >= 60 && n.pitch <= 75 && n.time + n.length < song.duration);
  assert.ok(notes.every((n, j) => !j || n.time - notes[j - 1].time > 0.183));
  const trial = take(i, imprint);
  assert.equal(trial.finish().ready, false);
  for (const note of notes) {
    assert.equal(trial.down(note.lane, note.time + 0.043).pitch, note.pitch);
    trial.up(note.lane, note.time + Math.max(0.113, note.length - 0.01));
  }
  assert.equal(trial.finish().ready, true);
  const brute = take(i, imprint);
  for (const n of notes)
    for (let k = 0; k < 4; k++) {
      brute.down(k, n.time);
      brute.up(k, n.time + 0.069);
    }
  assert.equal(brute.finish().ready, false);
  for (let keep = 0; keep < 15; keep++) {
    const fresh = take(i, imprint, keep, true);
    assert.equal(fresh.stop - fresh.first, song.fold);
    for (const note of fresh.hits) {
      fresh.down(note.lane, note.time);
      fresh.up(note.lane, note.time + Math.max(0.081, note.length));
    }
    assert.equal(fresh.finish().kept, keep | (1 << (fresh.first / song.fold)));
  }
  if (song.voice === 'bow') {
    const cut = take(i, imprint);
    for (const note of notes) {
      cut.down(note.lane, note.time);
      cut.up(note.lane, note.time + 0.04);
    }
    assert.equal(cut.finish().ready, false);
  }
}
assert.notDeepEqual(chart(8, imprint, imprint).calls, chart(8, imprint, '00102031').calls);
assert.notDeepEqual(chart(8, '01231230', imprint).notes, chart(8, imprint, imprint).notes);

function all(rows) {
  if (!rows.length) return [''];
  return [...rows].flatMap((v) => all(rows.replace(v, '')).map((w) => v + w));
}
assert.deepEqual(
  all('012345').filter((row) => !splice(row).jam),
  ['415032'],
);
assert.deepEqual(
  all('0123').filter((row) => !objection(row)),
  ['1320'],
);
assert.deepEqual(
  all('012345').filter((row) => {
    let p = '';
    for (let j = 0; j < 6; j += 2) p = takeNight(p, row[j]);
    return row === p && allowed(row) < 0;
  }),
  ['123504'],
);
const allValues = (max, accept) => Array.from({ length: max }, (_, i) => i).filter(accept);
assert.deepEqual(
  allValues(16, (v) => seats(v) === 9),
  [7],
);
assert.deepEqual(
  allValues(32, (v) => pulse(v) === '12123'),
  [26],
);
assert.deepEqual(
  allValues(64, (v) => pluck(v) === '021310'),
  [42],
);
assert.equal(allValues(256, (v) => evidence(v).every(Boolean)).length, 16);
assert.equal(
  allValues(65536, (v) => {
    const trial = critique(v.toString(4).padStart(8, '0'));
    return trial.complete && trial.apart;
  }).length,
  384,
);
assert.equal(allValues(65536, (v) => !composeAnswer(v.toString(4).padStart(8, '0'))).length, 36);
const reachable = (initial, neighbors) => {
  const states = new Set([initial]);
  for (const s of states) for (const n of neighbors(s)) if (n != null) states.add(n);
  return states;
};
for (let i = 0; i < 6; i++)
  for (const little of [true, false]) {
    for (let mask = 0; mask < 64; mask++) assert.equal(flex(flex(mask, i, little), i, little), mask);
  }
for (const little of [true, false])
  assert.equal(reachable(0, (v) => Array.from({ length: 6 }, (_, i) => flex(v, i, little))).size, 64);
const water = reachable(0, (v) => Array.from({ length: 8 }, (_, i) => pour(v, i % 4, i > 3)));
assert.equal(new Set([...water].map((v) => jars(v).join(''))).size, 85);
assert.ok(water.has(96));
const tracks = reachable(0, (v) => Array.from({ length: 6 }, (_, i) => turn(v, i % 3, i >= 3)));
assert.equal(new Set([...tracks].map((v) => wheel(v).join(''))).size, 280);
assert.ok(tracks.has(1));

for (const line of [
  '',
  '...',
  '.'.repeat(16),
  'X'.repeat(16),
  '0'.repeat(15) + '7',
  '1'.repeat(16) + '\n',
  [],
  {},
])
  assert.equal(validLoop(line), '');
for (const access of [1, 2, 3])
  for (let owner = 1; owner <= 4; owner++) {
    const live = roundSession({ owner, access });
    for (let i = 0; i < 16; i++) live.down(i % 4, 0.3125 * i + 0.012);
    assert.equal(live.line, '0123012301230123');
    const heard = [];
    live.due(0, 5, (...n) => heard.push(n));
    assert.equal(heard.length, 0, 'No doubling while playing');
    for (let i = 0; i < 64; i++) live.due(5 + 0.3125 * i, 5 + 0.3125 * (i + 1), (...n) => heard.push(n));
    assert.equal(heard.length, 64);
    assert.ok(heard.every((n) => Number.isFinite(n[1]) && n[3] > 0));
    const host = Array.from({ length: 12 }, (_, i) => wheelPlayer(owner, access, i));
    assert.equal(new Set(host).size, [0, 1, 4, 6][access]);
    live.wipe();
    assert.equal(live.line, '');
    live.undo();
    assert.equal(live.line, '0123012301230123');
    live.undo();
    assert.equal(live.line, '012301230123012.');
    live.down(1, 5);
    assert.equal(live.line, '112301230123012.');
  }
let completed;
for (const which of ['public', 'circle', 'solo']) {
  let t = make(undefined, { active: false });
  t.use('hook/join');
  assert.equal(t.ctx.state.begun, true);
  let earned = 0;
  for (const [i, actions] of route(which, which === 'public').entries()) {
    for (const token of actions) {
      assert.equal(t.ctx.state.step, i, 'Before ' + token);
      t.use(token);
      earned += t.out.award;
      t = make(JSON.parse(snapshot(t.ctx.state)));
    }
    assert.equal(t.ctx.state.step, Math.min(last, i + 1), 'after ' + actions.join(' '));
  }
  assert.equal(t.ctx.state.sleeves[21].choice, ['', 'solo', 'circle', 'public'].indexOf(which));
  assert.equal(t.ctx.state.sleeves[2].line, '00102031');
  assert.equal(t.ctx.state.sleeves[22].line, '01231230');
  assert.equal(t.ctx.state.hidden, 2);
  assert.equal(t.ctx.state.coda, '00132013');
  assert.equal(t.ctx.state.round, '0.1.2233.2102.3.');
  assert.ok(t.scene.info().complete);
  assert.equal(earned, 63);
  completed = t.ctx.state;
}

// Every reachable action is safe to leave, save and reload, including
// choices, blocked actions, failed attempts and a slot switch mid-response.
const checkpoints = Array.from(records.keys());
for (const im of checkpoints) {
  const seed = JSON.parse(im);
  const initial = make(seed);
  for (const node of initial.scene.nodes.filter((n) => n.use)) {
    for (const option of [{}, { fail: true }, { stale: true }, { pick: 'back' }]) {
      const t = make(seed, option);
      t.use(node.key);
      if (option.stale) {
        const before = t.out.writes;
        t.ctx.state = readThread();
        t.scene.sync();
        t.out.cb?.();
        t.out.sing?.({ ready: true, played: '00000000' });
        t.out.choose?.(t.out.picks[0]);
        assert.equal(t.out.writes, before);
      }
    }
  }
}
for (let step = 0; step <= last; step++) {
  for (const value of [
    null,
    false,
    -20,
    NaN,
    {},
    [],
    Infinity,
    4,
    255,
    15,
    '242',
    '00000000',
    '\u0000',
    '<embed>',
  ]) {
    const bench = Object.fromEntries(
      ['mask', 'seen', 'kept', 'slips', 'order', 'teeth', 'water', 'notes', 'choice', 'offer'].map((k) => [
        k,
        value,
      ]),
    );
    const raw = {
      step,
      begun: true,
      sleeves: Array.from({ length: step }, () => ({ line: value, choice: value })),
      bench,
    };
    const t = make(raw);
    assert.doesNotMatch(JSON.stringify(t.scene.info()), /undefined|NaN|<embed>/);
    assert.equal(t.ctx.state.step, step);
  }
}
console.log(
  'The Back Row passed',
  probes,
  'action checks,',
  checkpoints.length,
  'saved positions and all three key decisions.',
);
console.log(
  'Ten arrangements, 150 pickup points, all 65,536 phrases, 720 cylinder orders, 85 water and 280 wheel positions.',
);
console.log('Completed story', snapshot(completed).length, 'bytes.');
