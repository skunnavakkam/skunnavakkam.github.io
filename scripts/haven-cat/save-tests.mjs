// node scripts/haven-cat/save-tests.mjs
// Exercise the real story and its migrations without a WebGL context or data
// from the browser running the game.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { compileFunction } from 'node:vm';
import { build } from 'esbuild';
import { placeBet, settleBet, pending, freshWallet, returns, net, stakes } from '../../static/haven-cat/mana.js';

const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL('../../static/haven-cat/story.js', import.meta.url))],
  bundle: true,
  format: 'cjs',
  write: false,
  plugins: [
    {
      name: 'no-scene',
      setup(build) {
        build.onLoad({ filter: /\/(world|rooms|player)\.js$/ }, () => ({
          contents: 'export const W = {}, P = {}, blankets = Array(5).fill(null);',
        }));
      },
    },
  ],
});
const instantiate = compileFunction(outputFiles[0].text, ['module', 'localStorage']);
function open(storage, atTitle = false) {
  const module = {};
  instantiate(module, storage);
  if (!atTitle) module.exports.restore();
  return module.exports;
}
const main = 'haven-cat.lights.v2',
  encore = 'haven-cat.encore.v2',
  old = 'haven-cat.lights.v1';
const active = 'haven-cat.active.v2',
  third = 'haven-cat.slot3.v2',
  fourth = 'haven-cat.slot4.v2';
function device(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, string) {
      data.set(key, string);
    },
  };
}
const file = (chapter, flags = {}) => JSON.stringify({ chapter, flags, edition: 3 });

// Reading the menu, importing a backup, or waiting on the title must
// never start or timestamp a second story in the first available slot.
{
  const db = device();
  const g = open(db, true);
  const { files, last, free } = g.titleFiles();
  assert.equal(last, undefined);
  assert.equal(free.slot, 0);
  assert.ok(files.every((f) => f.empty && !f.active));
  assert.equal(db.data.size, 0);
  const source = open(device({ [main]: file(1, { met: true }) }));
  g.importSave(2, source.exportSave());
  assert.deepEqual([...db.data.keys()], [third]);
  const bytes = db.data.get(third);
  assert.equal(g.titleFiles().last.slot, 2);
  assert.equal(g.beginFile(2, false), true);
  assert.equal(g.story.chapter, 1);
  assert.equal(db.data.get(active), '2');
  assert.equal(db.data.get(third), bytes);
  assert.equal(g.beginFile(2, true), false);
  assert.equal(g.beginFile(0, true), true);
  assert.equal(db.data.get(third), bytes);
  assert.equal(db.data.get(active), '0');
}
{
  const future = '{"edition":99}';
  const db = device({ [main]: file(0), [encore]: future, [third]: file(1), [active]: '2' });
  const g = open(db, true);
  assert.equal(g.titleFiles().last.slot, 2);
  assert.equal(g.titleFiles().free.slot, 3);
  // Another tab fills the advertised space before the click arrives.
  db.data.set(fourth, file(2));
  const original = [...db.data];
  assert.equal(g.beginFile(3, true), false);
  assert.equal(g.beginFile(1, false, true), false);
  assert.equal(g.titleFiles().free, undefined);
  assert.deepEqual([...db.data], original);
  assert.equal(g.beginFile(3, false), true);
  assert.equal(g.beginFile(3, false, true), true);
  assert.equal(g.story.chapter, 0);
  assert.equal(db.data.get(encore), future);
  assert.equal(db.data.get(third), file(1));
}

{
  const db = device();
  const g = open(db);
  assert.deepEqual(
    g.listSaves().map((s) => s.empty),
    [false, true, true, true],
  );
  assert.equal(db.data.size, 0);
  assert.equal(g.renameSave(1, 'unused'), false);
  for (const index of [-1, 1.5, '1', undefined, 4]) assert.equal(g.switchStory(index), false);
  g.story.chapter = 1;
  Object.assign(g.flags, { met: true, cheese2: true, pantry: true, nap4: true });
  g.save();
  g.renameSave(0, '  Pip\n\u202e  ');
  const bytes = db.data.get(main);
  const row = g.listSaves()[0];
  assert.equal(row.name, 'Pip');
  assert.ok(row.savedAt > 0 && row.savedAt <= Date.now());
  assert.equal(row.title, g.chapters[1].title);
  assert.equal(g.switchStory(3, 'Dot'), true);
  assert.equal(db.data.get(main), bytes);
  assert.equal(db.data.has(encore) || db.data.has(third), false);
  assert.equal(g.listSaves()[3].name, 'Dot');
  assert.deepEqual(g.flags, {});
  g.flags.notice = true; // switching also captures outstanding changes
  g.switchStory(0);
  assert.deepEqual(g.inv, { cheese: 1, delivered: 0 });
  assert.equal(g.flags.cheese1, undefined); // edition 3 keeps partial pantry progress
  assert.equal(g.flags.nap4, true);
  assert.equal(g.flags.notice, undefined);
  g.switchStory(3);
  assert.deepEqual(g.flags, { notice: true });
  assert.equal(open(db).story.slot, 3);
  g.newGame();
  assert.equal(g.listSaves()[3].name, 'Dot');
  assert.deepEqual(g.flags, {});
  assert.equal(db.data.get(main), bytes);
  assert.equal(g.renameSave(0, '🐈'.repeat(30)), true);
  assert.equal(g.listSaves()[0].name, '🐈'.repeat(24));
  assert.equal(g.story.slot, 3);
  assert.equal(open(db).story.slot, 3);
}

{
  const v1 = JSON.stringify({ chapter: 2, flags: { b1: true, b2: true, b5: true, paid: true, tested: true } });
  const v2 = JSON.stringify({ chapter: 1, flags: { pantry: true, nap0: true } });
  const db = device({ [old]: v1, [encore]: v2 });
  const g = open(db);
  assert.equal(open(device({ [main]: 'null', [old]: v1 })).flags.bowling, true);
  for (const id of ['bowling', 'echo', 'cups', 'relay', 'pair', 'heater', 'single', 'visit', 'quorum'])
    assert.equal(g.flags[id], true, id);
  assert.equal(g.inv.delivered, 3);
  g.switchStory(1);
  assert.equal(g.inv.cheese, 3);
  assert.equal(g.flags.nap0, true);
  assert.equal(open(db).story.slot, 1);
  assert.equal(db.data.has(main), false);
  g.switchStory(0);
  assert.equal(db.data.get(old), v1);
  assert.equal(db.data.get(encore), v2);
  db.data.set(main, file(5, { fire: true, stage: true, paid: true }));
  const h = open(db);
  assert.equal(h.story.chapter, 5);
  assert.equal(h.flags.bowling, undefined);
  h.switchStory(1);
  h.switchStory(0);
  assert.equal(open(db).story.chapter, 5);
  assert.equal(h.flags.nap0, undefined);
  assert.equal(h.listSaves()[0].title, 'Dawn at Lighthaven');
  assert.equal(open(device({ [encore]: v2 })).story.slot, 1);
  assert.equal(open(device({ [main]: v2, [active]: '3' })).story.slot, 0);
  const stale = device({ [main]: v2, [active]: '3' });
  open(stale).importSave(3, h.exportSave());
  assert.equal(open(stale).story.slot, 0);
}

{
  const db = device({ [main]: file(2, { met: true, betRat: true }) });
  const g = open(db);
  g.renameSave(0, 'A house cat');
  const backup = g.exportSave();
  const original = db.data.get(main);
  for (const bad of [
    '',
    '[]',
    'null',
    ' '.repeat(65537),
    file(3),
    ...[{ chapter: -1 }, { chapter: 6 }, { edition: 4 }, { flags: { cheat: true } }, { flags: { met: {} } }].map(
      (change) => JSON.stringify({ ...JSON.parse(backup), ...change }),
    ),
  ])
    assert.throws(() => g.importSave(2, bad));
  assert.throws(() => g.importSave(0, backup));
  assert.equal(db.data.has(third), false);
  assert.throws(() => g.exportSave(2));
  g.importSave(2, backup);
  assert.equal(g.story.slot, 0);
  assert.equal(open(db).story.slot, 0);
  assert.equal(g.exportSave(2), backup);
  assert.throws(() => g.importSave(2, backup));
  g.switchStory(2);
  g.newGame();
  assert.equal(open(db).story.slot, 2);
  assert.equal(db.data.get(main), original);
}

{
  const db = device({ [main]: '{', [encore]: file(0, { met: true }), [third]: '{"edition":4}' });
  const g = open(db);
  assert.equal(g.story.slot, 1);
  assert.equal(g.switchStory(0), false);
  assert.equal(g.renameSave(2, 'broken'), false);
  assert.equal(g.listSaves()[2].unavailable, true);
  assert.throws(() => g.importSave(0, g.exportSave()));
  g.switchStory(3);
  g.save();
  assert.equal(db.data.get(main), '{');
  const full = device({ [main]: '{', [encore]: '{', [third]: '{', [fourth]: '{' });
  const blocked = open(full);
  blocked.save();
  assert.equal(blocked.story.writing, false);
  assert.equal(full.data.get(main), '{');
}

for (const denied of ['getItem', 'setItem']) {
  const db = device();
  db[denied] = () => {
    throw Error('Storage disabled');
  };
  const g = open(db);
  g.flags.met = true;
  g.save();
  g.switchStory(1);
  g.renameSave(1, 'No disk');
  g.switchStory(0);
  assert.equal(g.flags.met, true);
  assert.equal(g.listSaves()[1].name, 'No disk');
  assert.equal(g.story.writing, false);
  assert.equal(db.data.size, 0);
  assert.equal(JSON.parse(g.exportSave()).flags.met, true);
}

{
  const db = device();
  const a = open(db),
    b = open(db);
  a.flags.notice = true;
  a.save();
  b.flags.nap1 = true;
  b.save();
  assert.equal(b.story.writing, false);
  assert.deepEqual(open(db).flags, { notice: true });
  assert.deepEqual(JSON.parse(b.exportSave()).flags, { nap1: true });
}
{
  for (const amount of stakes)
    for (const side of ['load', 'rat']) {
      const w = freshWallet();
      const b = placeBet(w, 'blackout', side, amount);
      assert.equal(w.cash, 100 - amount);
      assert.equal(returns(b), side === 'load' ? amount * 5 : amount * 1.25);
      assert.equal(placeBet(w, 'blackout', 'rat', 4), null);
      assert.equal(settleBet(w, 'blackout'), b);
      const balance = 100 + (side === 'load' ? amount * 4 : -amount);
      assert.equal(w.cash, balance);
      assert.equal(net(b), balance - 100);
      assert.equal(placeBet(w, 'blackout', 'load', 4), null);
      assert.equal(settleBet(w, 'blackout'), null);
      assert.equal(w.cash, balance);
    }
  const db = device({ [main]: file(2, { betRat: true, notice: true }) });
  let g = open(db);
  assert.deepEqual(g.story.wallet, freshWallet());
  g.switchStory(1);
  const wallet = g.story.wallet;
  for (const amount of [-1, 0, 1, 5, 25, 100, 400, 4.2, NaN, null, '20'])
    assert.equal(placeBet(wallet, 'leaves', 'ginkgo', amount), null);
  assert.equal(placeBet(wallet, 'leaves', 'rat', 20), null);
  assert.equal(placeBet(wallet, 'bad', 'maple', 4), null);
  assert.equal(wallet.cash, 100);
  placeBet(wallet, 'blackout', 'load', 40);
  const leaf = placeBet(wallet, 'leaves', 'maple', 40);
  assert.equal(wallet.cash, 20);
  assert.equal(placeBet(wallet, 'leaves', 'maple', 4), null);
  g.switchStory(0);
  assert.equal(g.story.wallet.cash, 100);
  assert.equal(g.listSaves()[1].mana, 20);
  g.renameSave(1, 'Racing');
  g.switchStory(1);
  g = open(db);
  assert.equal(g.story.wallet.cash, 20);
  assert.deepEqual(pending(g.story.wallet, 'leaves'), leaf);
  const raw = g.exportSave();
  for (const change of [
    { cash: -1 },
    { cash: null },
    { cash: 2.5 },
    { bets: [{ ...leaf, stake: 1000 }] },
    { bets: [leaf, leaf] },
    { bets: [{ ...leaf, draw: null }] },
    { bets: [{}] },
  ]) {
    const data = JSON.parse(raw);
    Object.assign(data.wallet, change);
    assert.throws(() => g.importSave(3, JSON.stringify(data)));
  }
  g.importSave(3, raw);
  assert.equal(g.exportSave(3), raw);
  g.switchStory(3);
  settleBet(g.story.wallet, 'leaves');
  assert.equal(g.story.wallet.cash, leaf.draw === 'maple' ? 100 : 20);
  assert.equal(g.listSaves()[1].mana, 20);
  settleBet(g.story.wallet, 'blackout');
  assert.equal(g.story.wallet.cash, leaf.draw === 'maple' ? 300 : 220);
  g.save();
  g = open(db);
  assert.equal(settleBet(g.story.wallet, 'leaves'), null);
  assert.equal(settleBet(g.story.wallet, 'blackout'), null);
  const stable = g.story.wallet;
  for (let i = 0; i < 100; i++) {
    const bet = placeBet(stable, 'leaves', 'maple', 4);
    bet.draw = i % 2 ? 'ginkgo' : 'maple';
    settleBet(stable, 'leaves');
  }
  assert.equal(stable.bets.length, 4);
  assert.equal(stable.bets.at(-1).market, 'blackout');
  stable.cash = 0;
  assert.equal(placeBet(stable, 'leaves', 'maple', 4), null);
  g.save();
  assert.equal(open(db).story.wallet.cash, 0);
  g.newGame();
  assert.deepEqual(g.story.wallet, freshWallet());
}
{
  const db = device({ [main]: file(1), [encore]: file(2), [active]: '0' });
  const front = open(db);
  const background = open(db);
  front.switchStory(1);
  background.story.seconds = 93;
  background.checkpoint();
  assert.equal(open(db).story.slot, 1, 'a hidden tab must not steal the active file');
  assert.equal(JSON.parse(db.data.get(main)).seconds, 93);
}
{
  const legacy = JSON.stringify({ chapter: 1, flags: { b1: true } });
  const db = device({ [old]: legacy });
  const g = open(db);
  g.checkpoint();
  assert.equal(db.data.has(main), false, 'inspecting a legacy file must not rewrite it');
  g.story.seconds = 77.9;
  g.switchStory(1);
  assert.equal(g.listSaves()[0].seconds, 77);
  g.switchStory(0);
  g.story.landing = [0.736, 0, 4.13, 1, 1.57, 2.694, 0.114];
  g.checkpoint();
  const frozen = db.data.get(main);
  assert.deepEqual(open(db).story.landing, g.story.landing);
  g.checkpoint();
  assert.equal(db.data.get(main), frozen);
  assert.equal(db.data.get(old), legacy);
  for (const empty of [device(), device({ [main]: 'null' })]) {
    open(empty).importSave(2, g.exportSave());
    assert.equal(open(empty).story.slot, 0, 'import before first save should not activate the imported file');
  }
  g.newGame();
  assert.equal(open(db).story.landing, null);
}

{
  const { bindings, readBook } = await import('../../static/haven-cat/after-state.js');
  const routes = { windows: { episode: 41, work: { ink: 'rrb' }, decisions: { hello: 'sing' } } };
  let visits = 0;
  for (const [id, read] of Object.entries(bindings)) {
    if (id === 'windows') continue;
    const { scenes } = await import('../../static/haven-cat/dev-' + id + '.js');
    for (const { title, data } of scenes) {
      const state = read(data);
      assert.deepEqual(read(JSON.parse(JSON.stringify(state))), state, id + ' / ' + title);
      visits++;
    }
    routes[id] = scenes.at(-1).data;
  }
  const book = readBook({ focus: 'observatory', routes });
  const complete = { edition: 4, chapter: 5, flags: { stage: true }, book, seconds: 94654 };
  const newer = JSON.stringify({ ...complete, book: { ...book, routes: { ...routes, future: {} } } });
  const db = device({ [main]: JSON.stringify(complete), [encore]: newer });
  const g = open(db);
  assert.equal(g.listSaves()[1].unavailable, true);
  assert.equal(g.switchStory(1), false);
  g.importSave(2, g.exportSave());
  g.switchStory(2);
  assert.deepEqual(open(db).story.book, book);
  assert.equal(g.story.seconds, complete.seconds);
  g.newGame();
  g.switchStory(0);
  assert.deepEqual(g.story.book, book);
  assert.equal(db.data.get(encore), newer);
  console.log(visits + ' side-story snapshots, combined backup, interrupted play and newer file safety passed.');
}
console.log(
  'Saves passed for four slots, names, reset, migration, dawn, backups, quota, stale tabs, bets and balances.',
);
