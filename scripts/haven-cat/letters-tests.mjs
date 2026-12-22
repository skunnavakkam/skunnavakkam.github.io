// Run with node scripts/haven-cat/letters-tests.mjs. No DOM or WebGL needed.
import assert from 'node:assert/strict';
import { openPost } from '../../static/haven-cat/letters-office.js';
import { mailbag, readThread } from '../../static/haven-cat/letters-state.js';
import { itinerary, examine } from '../../static/haven-cat/letters-home.js';
import { crossings } from '../../static/haven-cat/letters-harbor.js';
import { path, alternate, parse } from './letters-journeys.mjs';

const snapshots = [];
const blank = readThread();
for (const hostile of [
  null,
  42,
  {},
  [],
  true,
  { book: { home: { end: 1 } } },
  { version: 1, begun: 'bad', book: {} },
])
  assert.deepEqual(readThread(hostile), blank);
const hostile = readThread({
  version: 1,
  begun: true,
  book: {
    press: { heard: 'name', trial: 99, position: Infinity, spent: 99999 },
    answer: { end: 1 },
    home: { end: 3 },
  },
});
assert.deepEqual(hostile.book.press, blank.book.press);
assert.equal(hostile.book.answer.end, 0);
assert.equal(hostile.book.home.end, 0);

function sim() {
  let screen,
    post,
    last,
    turns = 0,
    paid = 0,
    market = 0;
  const logs = [],
    files = [];
  const ctx = {
    P: { form: 'cat', pos: { x: 0, y: 0, z: 0 } },
    active: false,
    awake: false,
    state: readThread(),
    clear() {},
    follow() {
      if (!ctx.awake) ctx.state = readThread();
      ctx.active = ctx.awake = true;
      post.sync();
      ctx.save();
    },
    leave() {
      ctx.active = false;
      post.sync();
      ctx.save();
    },
    save() {
      const state = JSON.parse(JSON.stringify(ctx.state));
      ctx.state = readThread(state);
      assert.deepEqual(ctx.state, state, 'Save migration mismatch at ' + last);
      const { complete } = mailbag(ctx.state);
      assert.equal(post.info().complete, complete);
      assert.ok(post.info().tasks.length <= 4);
      assert.ok(post.info().progress.length < 85);
      assert.ok(JSON.stringify(state).length < 25000);
      files.push(state);
    },
    earn(n) {
      paid += n;
      ctx.save();
    },
    toast() {},
    say(lines, then) {
      assert.ok(lines.length);
      for (const [name, text] of lines) {
        assert.ok(
          name && text && typeof text === 'string' && !text.includes('undefined'),
          JSON.stringify([name, text, last]),
        );
        logs.push([name, text]);
      }
      then?.();
    },
    ask(name, prompt, replies, respond) {
      assert.ok(!screen, 'Double prompt at ' + last);
      assert.ok(replies.length >= 2 && replies.length <= 4, JSON.stringify(replies));
      assert.ok(name && prompt && typeof prompt === 'string' && !prompt.includes('undefined'));
      for (const [id, text] of replies) assert.ok(id && text && !text.includes('undefined'), last);
      screen = { name, prompt, replies, respond };
    },
  };
  function reload() {
    ctx.state = readThread(JSON.parse(JSON.stringify(ctx.state)));
    post = openPost(ctx);
    post.sync();
    const keys = post.stops().map((stop) => stop.where);
    assert.equal(new Set(keys).size, keys.length, 'Two prompts on the same prop at ' + last);
  }
  reload();
  function pick(digit) {
    assert.ok(screen, 'No choice at ' + last + ' · ' + JSON.stringify(logs.at(-1)));
    const { replies, respond } = screen;
    const choice = replies[digit - 1];
    assert.ok(choice, 'Invalid choice ' + digit + ' at ' + last + ' · ' + JSON.stringify(replies));
    screen = null;
    respond(choice[0]);
    market++;
  }
  function run(step) {
    last = step;
    const { where, form, call, choices } = parse(step);
    if (form) ctx.P.form = form;
    snapshots.push({ state: structuredClone(ctx.state), active: ctx.active });
    const stop = post.stops().find((s) => s.where === where);
    assert.ok(
      stop,
      'Missing ' +
        step +
        ' · ' +
        post
          .stops()
          .map((s) => s.where)
          .join(', '),
    );
    const [x, y, z] = stop.point;
    ctx.P.pos = { x, y, z };
    post.run(stop, call ? 'call' : 'use');
    for (const digit of choices) pick(digit);
    if (screen && screen.replies[0][0] === 'stay') pick(1);
    assert.ok(!screen, 'Unexpected question at ' + last + ' · ' + JSON.stringify(screen?.replies));
    reload();
    turns++;
  }
  function play([id, end, journey]) {
    const before = paid;
    for (const step of journey.split(' ')) run(step);
    assert.equal(
      ctx.state.book[id].end,
      end,
      'Wrong outcome for ' +
        id +
        ' · ' +
        JSON.stringify(ctx.state.book[id]) +
        ' · ' +
        JSON.stringify(logs.slice(-2)),
    );
    assert.equal(paid - before, id === 'home' ? 8 : 2, 'Reward for ' + id);
    const done = ctx.state.book[id];
    if (done.wager > 1) assert.ok(done.truth, 'Unsettled wager for ' + id);
    assert.equal(post.info().history.length, mailbag(ctx.state).total);
    assert.equal(done.time, mailbag(ctx.state).total);
    if (id === 'home') {
      assert.equal(post.info().history[0].title, 'The first collection');
      assert.deepEqual(post.info().tasks, []);
    }
    assert.equal(mailbag(ctx.state).total, Object.values(ctx.state.book).filter((b) => b.end).length);
  }
  function switchAway() {
    const state = JSON.stringify(ctx.state),
      before = post.stops()[0];
    ctx.leave();
    assert.deepEqual(
      post.stops().map((a) => a.where),
      ['post'],
    );
    post.run(before);
    post.run(post.stops()[0]);
    assert.ok(screen);
    const stale = screen;
    screen = null;
    post.sync();
    stale.respond(stale.replies[0][0]);
    assert.equal(ctx.active, false);
    assert.equal(JSON.stringify(ctx.state), state);
    ctx.follow();
  }
  return {
    play,
    ctx,
    run,
    switchAway,
    status: () => ({
      turns,
      paid,
      choices: market,
      lines: logs.length,
      saves: files.length,
      bytes: JSON.stringify(ctx.state).length,
      ...mailbag(ctx.state),
    }),
  };
}
const first = sim();
for (const part of path) {
  first.play(part);
  first.switchAway();
}
console.log('Dead Letters', first.status());
const second = sim();
for (const part of alternate) {
  second.play(part);
  second.switchAway();
}
console.log('Different outcomes', second.status());
// Lose every funded prediction. A lack of stamps must not prevent the
// rescue, the vote or the last receipt, including after a save switch.
const unlucky = structuredClone(path);
const change = (i, a, b) => (unlucky[i][2] = unlucky[i][2].replace(a, b));
change(0, 'dial/1', 'dial/2');
change(1, 'blue/2', 'blue/1');
change(2, 'fan/1', 'fan/2');
change(4, 'sunDesk/2', 'sunDesk/1');
change(6, 'booksEast/2 ', '');
change(7, 'lobbyBoard/2 ', '');
change(8, 'banner/2', 'banner/1');
change(10, 'drive/1 ', '');
change(12, 'sillBayes/1', 'sillBayes/2');
change(13, 'weights/2 ', '');
change(14, 'guitar/1 ', '');
change(15, 'walkway/2 walkway/1 ', 'walkway/2 ');
change(16, 'dock/2 ', '');
change(17, 'weather/2 ', '');
change(18, 'signalMirror/1 ', '');
change(20, 'whiteboard/2 ', '');
change(21, 'screen/1 ', '');
change(22, 'rose/1 ', '');
change(23, 'post/3', 'post/1');
unlucky[23][1] = 1;
const poor = sim();
for (const part of unlucky) poor.play(part);
assert.equal(poor.status().stamps, 0);
assert.equal(poor.status().complete, true);
assert.equal(poor.status().paid, 54);
assert.equal(poor.status().wins, 0);

// Counterexamples and all feasible solutions, independent of the chosen
// walkthrough. Verify both ways of inspecting the ticket rule.
let rosters = 0,
  validRosters = 0;
for (let a = 0; a < 32; a++)
  for (let b = 0; b < 32; b++)
    for (let q = 2; q <= 4; q++)
      for (let clock = 0; clock < 2; clock++) {
        const actual = examine({ west: 15 ^ a, east: 30 ^ b, quota: q - 2, clock });
        const len = (n) => n.toString(2).replaceAll('0', '').length;
        const expected = len(a) + len(b) <= 8 && len(a) > q && len(b) > q && 2 * q - len(a | b) >= (clock ? 1 : 2);
        assert.equal(!actual, expected, 'Roster check ' + [a, b, q, clock]);
        rosters++;
        if (expected) validRosters++;
      }
let schedules = 0,
  shortest = 7;
for (let n = 0; n < 15625; n++) {
  const steps = [...n.toString(5).padStart(6, '0')].map((x) => 1 + Number(x));
  let possible = [1, 2, 3, 4, 5],
    tape = 0;
  for (const stop of steps) {
    tape = 6 * tape + stop;
    possible = [
      ...new Set(
        possible
          .filter((i) => i !== stop)
          .flatMap((i) => [i - 1, i + 1])
          .filter((i) => i >= 1 && i <= 5),
      ),
    ];
    const model = itinerary(tape);
    assert.equal(
      model.possible,
      possible.reduce((mask, i) => mask | (1 << (i - 1)), 0),
    );
    if (!model.possible) {
      schedules++;
      shortest = Math.min(shortest, model.used);
      break;
    }
  }
}
assert.equal(shortest, 6);
assert.ok(schedules > 1);
let crossingsCount = 0;
function voyage(tape = 0) {
  const { far, number } = crossings(tape);
  if (far === 31) {
    assert.equal(number, 7);
    crossingsCount++;
    return;
  }
  if (number === 7) return;
  for (let i = 1; i <= 31; i++) {
    const next = tape * 32 + i;
    if (crossings(next).number === number + 1) voyage(next);
  }
}
voyage();
assert.equal(crossingsCount, 7);
console.log('No-stamp ending passed.', { rosters, validRosters, schedules, shortest, crossingsCount });

// Exercise every reply offered on every visible stop of both routes in
// each animal form. Rebuild the stage before each branch so a write cannot
// influence its siblings. Exercise deliberate failure and cancel actions.
let branches = 0,
  longest = 0,
  largest = 0;
const firstStates = new Set();
for (const { state, active } of snapshots) {
  const key = JSON.stringify(state);
  if (firstStates.has(key)) continue;
  firstStates.add(key);
  const index = openPost({ state, active });
  index.sync();
  for (const { where, call } of index.stops())
    for (const form of ['cat', 'rat'])
      for (const type of call ? ['use', 'call'] : ['use']) {
        function branch(selections = []) {
          let screen, stage;
          const check = (text) => {
            assert.ok(
              typeof text === 'string' && text.length && !text.includes('undefined') && !text.includes('NaN'),
              String(text) + ' at ' + where,
            );
            longest = Math.max(longest, text.length);
          };
          const ctx = {
            state: { ...state, book: { ...state.book } },
            active,
            P: { form, pos: { x: 0, y: 0, z: 0 } },
            clear() {},
            toast() {},
            save() {},
            earn() {},
            say(lines, done) {
              for (const [speaker, text] of lines) {
                check(speaker);
                check(text);
              }
              done?.();
            },
            ask(speaker, question, answers, respond) {
              check(speaker);
              check(question);
              assert.ok(answers.length >= 2 && answers.length <= 4);
              for (const [, text] of answers) check(text);
              largest = Math.max(largest, question.length + answers.reduce((n, [, text]) => n + text.length, 0));
              screen = { answers, respond };
            },
            leave() {
              ctx.active = false;
              stage.sync();
            },
            follow() {
              ctx.active = true;
              stage.sync();
            },
          };
          stage = openPost(ctx);
          stage.sync();
          const stop = stage.stops().find((x) => x.where === where);
          stage.run(stop, type);
          for (const chosen of selections) {
            const { answers, respond } = screen;
            screen = null;
            respond(answers[chosen][0]);
          }
          branches++;
          if (screen)
            for (let i = 0; i < screen.answers.length - 1; i++) {
              assert.ok(selections.length < 6, 'Cyclic offer at ' + where);
              branch([...selections, i]);
            }
        }
        try {
          branch();
        } catch (error) {
          console.error('Failed at', where, form, type, index.info().title);
          throw error;
        }
      }
}
console.log('All live response branches checked.', { branches, longest, largest });
