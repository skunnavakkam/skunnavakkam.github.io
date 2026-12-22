// Real E3 -> E4 migration, two separate partially solved apparatuses,
// backup inspection and round trips between active files via the picker.
import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';

const browser = await launch(),
  errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1042, height: 690 } });
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await continueSave(p);
  const move = async (index, code = 'KeyE', tile = null) => {
    await p.evaluate(
      ({ index, code, tile }) => {
        const g = __game,
          { P } = g,
          r = g.continuation.active.run;
        const { point } = r.sites[index];
        P.pos.set(point.x + 0.24, point.y, point.z);
        if (tile) {
          const { n, cell } = r.step.problem.carpet;
          P.pos.set(
            point.x + (tile[0] - (n - 1) * 0.5) * cell,
            point.y,
            point.z + (tile[1] - (n - 1) * 0.5) * cell,
          );
        }
        P.vel.set(0, 0, 0);
        P.vy = 0;
        P.onGround = true;
        g.step(20, 1 / 30, false);
        if (!g.near) throw Error('No prompt for step ' + r.e + '.' + r.s);
        g.action(code);
        g.step(28, 1 / 30, true);
      },
      { index, code, tile },
    );
  };
  const state = () =>
    p.evaluate(() => {
      const g = __game,
        r = g.continuation.active.run;
      return {
        slot: g.story.slot,
        cash: g.story.wallet.cash,
        e: r.e,
        s: r.s,
        work: r.w,
        form: g.P.form,
        position: g.P.pos.toArray().map((x) => +x.toFixed(4)),
      };
    });
  const reload = async () => {
    const earlier = await state();
    await p.reload();
    await p.waitForFunction(() => !!window.__game, null, { timeout: 45000 });
    assert.deepEqual(await state(), earlier);
  };
  const slot = async (i) => {
    await p.keyboard.press('p');
    await p.locator('[data-slot="' + i + '"] button.sf-main').click();
    await p.evaluate(() => __game.step(14, 1 / 30, true));
  };
  await p.evaluate(exercise, { until: 9, stage: 3 });
  await move(0, 'KeyT', [1, 0]);
  await move(0, 'KeyE', [1, 0]);
  const paper = await state();
  assert.equal(paper.work.ink[1], 'r');
  await reload();
  const issues = await p.evaluate(async () => {
    const store = await import('./story.js');
    const file = JSON.parse(store.exportSave());
    const old = JSON.stringify(file);
    if (file.edition !== 4 || !file.seconds || !file.book.routes.windows.work.ink) throw Error('Invalid format');
    const reject = [];
    for (const key of ['episode', 'focus', 'chapter', 'ed']) {
      const bad = JSON.parse(old);
      if (key === 'episode') bad.book.routes.windows.episode = 500;
      else if (key === 'focus') bad.book.focus = ['windows'];
      else if (key === 'ed') bad.edition = 3;
      else bad.chapter = 3;
      try {
        store.importSave(3, JSON.stringify(bad));
        reject.push(key);
      } catch {}
    }
    store.importSave(2, old);
    return reject;
  });
  assert.deepEqual(issues, []);
  await p.keyboard.press('n');
  assert.ok(await p.locator('#notesLog[open]').isVisible());
  await p.locator('#memories > summary').click();
  const search = p.locator('#recollection input');
  await search.fill('feather');
  assert.ok((await p.locator('#recollection mark').count()) > 0);
  await search.fill('Tuck');
  assert.equal(await p.locator('#recollection mark').count(), 0, 'notes contain a future name');
  await search.press('Escape');
  assert.equal(await search.inputValue(), '');
  assert.ok(await p.locator('#recollection .volumeName').count());
  await p.keyboard.press('Escape');
  await slot(1);
  assert.deepEqual(await p.evaluate(() => [__game.story.chapter, __game.cam.anchored, __game.story.book]), [
    0,
    false,
    null,
  ]);
  await slot(2);
  assert.deepEqual(await state(), { ...paper, slot: 2 });
  await p.evaluate(exercise, { until: 13, stage: 2, variant: 1 });
  await move(0);
  const lever = await state();
  assert.notEqual(lever.work.ringing, 8);
  assert.equal(lever.work.pulls, 1);
  await reload();
  await slot(0);
  assert.deepEqual(await state(), paper);
  await slot(2);
  assert.deepEqual(await state(), lever);
  await p.evaluate(exercise, { until: 14 });
  assert.equal((await state()).e, 14);
  await reload();
  await slot(0);
  assert.deepEqual(await state(), paper);
  assert.deepEqual(errors, []);
  console.log(
    'Partial prints, bell circuit, backup, perch, form, save picker, reload and independent progress passed.',
  );
} finally {
  await browser.close();
}
