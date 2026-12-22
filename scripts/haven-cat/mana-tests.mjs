// Drive the real conversations on disposable pages. No user save is read.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { installTrials } from './trials.mjs';

async function fixture(page) {
  await page.evaluate(() => {
    const game = window.__game;
    const { step, P, action, dialog, flags } = game;
    const wait = (n = 1) => step(n, 1 / 30, false);
    const go = (x, z) => {
      P.pos.set(x, 0, z);
      P.vel.set(0, 0, 0);
      P.yaw = 0;
      P.onGround = true;
      P.vy = 0;
      wait(18);
    };
    const key = (code) => {
      action(code);
      wait(2);
    };
    function chat() {
      for (let i = 0; dialog.open && !dialog.options && i < 30; i++) key('KeyE');
      if (dialog.open && !dialog.options) throw Error('Stuck in conversation');
    }
    function use(title) {
      if (!game.near?.includes(title)) throw Error('Missing ' + title + ' at ' + P.pos.toArray());
      key('KeyE');
      chat();
    }
    function choose(name) {
      const i = dialog.options?.findIndex(([id]) => name === id);
      if (!(i >= 0)) throw Error('No choice ' + name + ' in ' + JSON.stringify(dialog.options));
      key('Digit' + (i + 1));
      chat();
    }
    const board = () => {
      flags.met = true;
      go(3.201, 17.068);
      use('board');
    };
    const pond = () => {
      go(4, 41.95);
      use('koi');
    };
    const report = () => {
      Object.assign(flags, { paid: true, tested: true });
      game.startQuest(2);
      go(15.421, 33.321);
      use('Lumen');
      choose('overload');
    };
    Object.assign(window, { test: { wait, go, key, chat, use, choose, board, pond, report } });
  });
}
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1040, height: 680 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await manualTime(page);
  const reload = async () => {
    await page.goto(url);
    await page.waitForFunction(() => !!window.__game, null, { timeout: 45000 });
    await fixture(page);
  };
  const ledger = () => page.evaluate(() => __game.story.wallet);
  await reload();
  const empty = { cash: 100, bets: [] };
  assert.deepEqual(await ledger(), empty);
  await page.evaluate(() => {
    const { board, choose, key } = test;
    board();
    choose('betLoad');
    key('Escape');
  });
  assert.deepEqual(await ledger(), empty);
  assert.equal(await page.evaluate(() => !!__game.flags.notice), false);
  await page.evaluate(() => {
    const { board, choose } = test;
    board();
    choose('betRat');
    choose('back');
    choose('betOpen');
  });
  assert.equal(await page.evaluate(() => !!__game.flags.notice), true);
  assert.deepEqual(await ledger(), empty);
  await page.evaluate(() => test.board());
  await page.locator('[data-reply=betLoad]').click();
  assert.match(await page.locator('[data-reply=stake20]').innerText(), /100 back/);
  await page.locator('[data-reply=stake20]').click();
  await page.evaluate(() => {
    test.wait();
    test.board();
  });
  assert.equal((await ledger()).cash, 80);
  assert.equal((await ledger()).bets.length, 1);
  assert.equal(await page.evaluate(() => !!__game.flags.betOpen), false);
  await page.keyboard.press('b');
  assert.match(await page.locator('#ledger').innerText(), /Pending/);
  await page.keyboard.press('b');
  await reload();
  assert.equal((await ledger()).cash, 80);
  await page.evaluate(() => test.report());
  assert.equal((await ledger()).cash, 180);
  assert.equal((await ledger()).bets[0].result, 'load');
  await page.evaluate(() => {
    test.wait(80);
    test.chat();
  });
  assert.equal((await ledger()).cash, 190);
  await page.evaluate(() => {
    const { pond, choose, wait } = test;
    pond();
    choose('watch');
    wait(200);
    pond();
    choose('maple');
    choose('back');
    choose('leave');
  });
  assert.equal((await ledger()).cash, 190);
  await page.evaluate(() => {
    test.pond();
    test.choose('maple');
    test.choose('stake40');
  });
  const placed = await ledger();
  assert.equal(placed.cash, 150);
  const leaf = placed.bets[0];
  assert.equal(leaf.result, null);
  assert.ok(['maple', 'ginkgo'].includes(leaf.draw));
  await page.keyboard.press('p');
  await page.locator('[data-slot="1"] button.sf-main').click();
  assert.deepEqual(await ledger(), empty);
  await page.keyboard.press('p');
  await page.locator('[data-slot="0"] button.sf-main').click();
  const after = await ledger();
  assert.equal(after.cash, leaf.draw === 'maple' ? 230 : 150);
  assert.equal(after.bets[0].result, leaf.draw);
  assert.equal(after.bets[0].draw, undefined);
  await reload();
  assert.deepEqual(await ledger(), after);
  await page.evaluate(() => {
    test.pond();
    test.choose('ginkgo');
    test.choose('stake4');
  });
  const before = await ledger();
  await reload();
  assert.equal((await ledger()).cash, before.cash + (before.bets[0].draw === 'ginkgo' ? 8 : 0));
  await page.evaluate(() => {
    __game.reset();
    __game.story.wallet.cash = 0;
    test.board();
    if (!__game.flags.notice || __game.dialog.open) throw Error('Broke cat blocked');
    test.pond();
    test.choose('watch');
    test.wait(240);
  });
  assert.deepEqual(await ledger(), { cash: 0, bets: [] });
  await page.evaluate(installTrials);
  await page.evaluate(async () => {
    const g = __game,
      { wait, go, board, choose, use } = test;
    g.reset();
    Object.assign(g.flags, { met: true, notice: true, paid: true, account: true, stage: true });
    g.startQuest(5);
    board();
    if (g.dialog.open) throw Error('Unplayed piano was exposed');
    go(1.943, 12.567);
    use('keys');
    const { pianoKeys } = await import('./instruments.js');
    const idle = () => pianoKeys.every((k) => !k.pivot.rotation.x);
    if (!idle()) throw Error('Keyboard moves without an input');
    for (const keys of ['D', 'F', 'J', 'K', 'DJ', 'FK', 'DFJK']) {
      for (const letter of keys)
        for (const type of ['keydown', 'keyup'])
          document.body.dispatchEvent(
            new KeyboardEvent(type, { code: 'Key' + letter, cancelable: true, bubbles: true }),
          );
      wait(2);
      for (const [i, k] of pianoKeys.entries())
        if (k.pivot.rotation.x > 0.06 !== keys.includes('DFJK'[i])) throw Error('Wrong key for ' + keys);
      wait(10);
      if (!idle()) throw Error('Keyboard stuck after ' + keys);
    }
    await playRound('rhythm');
    if (g.story.wallet.cash !== 104) throw Error('Missing performance reward');
    board();
    choose('stake20');
    if (g.story.wallet.cash !== 84) throw Error('Incorrect encore stake');
    go(1.943, 12.567);
    use('keys');
    await playRound('rhythm', 30, true, true, 1);
    if (g.story.wallet.cash !== 84 || g.story.wallet.bets[0].result !== 'short')
      throw Error('Missed encore did not settle');
    board();
    choose('stake20');
    go(1.943, 12.567);
    use('keys');
    await playRound('rhythm', 30, true, false, 1);
    if (g.story.wallet.cash !== 108 || g.story.wallet.bets[0].result !== 'piano')
      throw Error('Successful encore did not pay once');
  });
  assert.deepEqual(errors, []);
  console.log(
    'Betting passed for skip, cancel, payouts, interrupted races, file switches, reload, empty wallets, piano inputs and the encore.',
  );
} finally {
  await browser.close();
}
