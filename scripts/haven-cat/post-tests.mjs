import assert from 'node:assert/strict';
import {
  caseAt,
  none,
  full,
  testable,
  reading,
  recall,
  compare,
  supported,
  trials,
} from '../../static/haven-cat/post-weigh.js';
import { readThread } from '../../static/haven-cat/windows-state.js';
// A possible approach uses three fixed, balanced weighings. Each column
// has a different pattern, even if all its signs are reversed.
const rows = ['000022221111', '011100021222', '101202102012'];
const states = new Set();
for (let j = 0; j < 32; j++) states.add(caseAt(j));
assert.equal(states.size, 24);
for (const row of rows) assert.ok(testable(row), row);
for (const e of states) {
  const state = {};
  let book = recall(state, e);
  assert.equal(book.mask, full);
  assert.equal(supported(book, e), 'open');
  book.row = '100000000000';
  assert.equal(compare(book, state, e), null);
  assert.equal(book.count, 0);
  for (const row of rows) {
    state.load = book.row = row;
    const sign = compare(book, state, e);
    assert.equal(sign, reading(row, e));
    const data = readThread({ work: state, episode: 60 });
    assert.deepEqual(recall(data.work, e), book);
    if (book.count === 1) assert.equal(trials(book.mask).length, 8);
  }
  assert.equal(supported(book, e), 'proved', e);
  assert.equal(trials(book.mask).length, 1);
  assert.equal(supported(book, (e + 1) % 24), 'wrong');
  for (let j = 0; j < 22; j++) compare(book, state, e);
  assert.equal(book.recent.length, 4);
  assert.equal(book.count, 25);
  assert.deepEqual(recall(JSON.parse(JSON.stringify(state)), e), book);
}
const damaged = recall({ plate0: '222222222222', load: '11212121notvalid', dips: -84 }, 1);
assert.equal(damaged.count, 0);
assert.equal(damaged.row, none);
assert.equal(damaged.mask, full);
console.log('Postal balance passed all 24 cases, interruptions, repeated weighings and an invalid tray.');
