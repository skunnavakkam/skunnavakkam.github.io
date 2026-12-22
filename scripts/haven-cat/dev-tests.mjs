// Click through the rehearsal directory as a player would. A real save
// in each slot must survive a full round trip, including the active key.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
const browser = await launch();
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1191, height: 763 } });
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e);
  });
  await manualTime(p);
  const before = Object.fromEntries(
    ['lights', 'encore', 'slot3', 'slot4'].map((k, i) => [
      'haven-cat.' + k + '.v2',
      JSON.stringify({ ...dawn, name: 'Protected ' + i }),
    ]),
  );
  before['haven-cat.active.v2'] = '2';
  before['haven.sound'] = 'on';
  await p.addInitScript((seed) => {
    if (!localStorage.length) for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, value);
  }, before);
  const root = new URL(url);
  root.search = '?dev';
  await p.goto(root.href);
  p.setDefaultTimeout(12000);
  const wait = () => p.waitForFunction(() => !!window.__game, null, { timeout: 50000 });
  const state = () =>
    p.evaluate(() => {
      const g = __game;
      g.step(13, 1 / 30, false);
      return [g.P.form, g.near, !!g.currentEvent(), g.dialog.open, !!g.cam.device, g.story.book?.focus];
    });
  const intact = async () => assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), before);
  const jump = async (id) => {
    const parts = id.split('/');
    if (!(await p.locator('#devPanel').isVisible())) await p.keyboard.press('F2');
    await p.locator('[data-group="' + parts[0] + '"]').click();
    const row = p.locator('[data-scene="' + id + '"]').first();
    if (!(await row.isVisible()) && parts[0] === 'windows')
      await p.locator('[data-expand^="windows/' + parts[1] + '/"]').click();
    await row.click();
    const status = await state();
    await intact();
    return status;
  };
  await wait();
  assert.ok(await p.locator('#devPanel').isVisible());
  for (const [id, h] of [
    ['linden', 0.081],
    ['post', 0.081],
    ['bakery', 0.081],
    ['bookshop', 0.081],
    ['flowers', 0.081],
    ['cage', 0.113],
    ['escape', 18.06],
    ['homeward', 18.06],
  ]) {
    await jump('places/' + id);
    const street = await p.evaluate(() => [__game.continuation.indoor, __game.P.pos.x, __game.P.pos.y]);
    assert.ok(street[0] && street[1] > 900 && Math.abs(street[2] - h) < 0.05, JSON.stringify([id, street]));
  }
  assert.match((await jump('places/cage'))[1], /Ride to the top/);
  await p.keyboard.press('e');
  await state();
  assert.match((await jump('windows/43/0'))[1], /cat behind/);
  assert.match((await jump('windows/44/2'))[1], /brown glass/);
  assert.equal((await jump('orchard/14'))[5], 'orchard');
  assert.equal((await jump('orchard/36'))[5], 'orchard');
  assert.match((await jump('windows/51/1'))[1], /hanging keys/);
  await p.keyboard.press('e');
  assert.ok((await state())[4]);
  assert.ok(await p.locator('#bench').isVisible());
  assert.match((await jump('windows/52/5'))[1], /paper rolls/);
  await p.keyboard.press('e');
  assert.ok((await state())[4]);
  assert.match((await jump('windows/53/4'))[1], /red handle/);
  assert.ok(await p.locator('#bench').isHidden());
  assert.match((await jump('windows/55/2'))[1], /half hour/);
  assert.match((await jump('windows/56/7'))[1], /ride home/);
  assert.match((await jump('windows/46/1'))[1], /viewer/);
  await p.keyboard.press('e');
  assert.ok((await state())[4]);
  await p.keyboard.press('F2');
  assert.ok(await p.locator('#stereograph').isHidden());
  await p.locator('#devVolumes').selectOption('The Address in the Sky');
  assert.equal(await p.locator('[data-scene="windows/21/0"]').count(), 0);
  await p.locator('[data-scene="windows/49/0"]').first().click();
  await state();
  await p.keyboard.press('e');
  for (let j = 0; j < 19 && (await state())[3]; j++) await p.keyboard.press('e');
  assert.ok(!(await state())[3]);
  assert.equal(await p.evaluate(() => __game.continuation.active.run.s), 1);
  await p.keyboard.press('BracketRight');
  await state();
  assert.ok(p.url().endsWith('#windows/49/4'), p.url());
  await p.keyboard.press('F2');
  await p.locator('#devVolumes').selectOption('');
  assert.equal((await jump('opening/2'))[1], 'Take the cheese');
  assert.equal((await jump('places/lift'))[1], 'Choose a floor');
  await p.keyboard.press('e');
  await state();
  assert.deepEqual(await p.evaluate(() => __game.dialog.options.map((o) => o[0])), ['rooms', 'garden', 'stay']);
  assert.equal((await jump('places/landing'))[3], false);
  assert.ok(await p.evaluate(() => Math.abs(__game.P.pos.y - 3.158) < 0.028));
  assert.equal((await jump('play/windows-59-0'))[1], 'Turn the linen key');
  assert.equal((await jump('play/windows-60-1'))[1], 'Part the quilt');
  assert.equal((await jump('play/rhythm'))[1], 'Try the keys');
  await p.keyboard.press('e');
  assert.equal((await state())[2], true);
  assert.equal((await jump('play/breaker'))[0], 'rat');
  await p.keyboard.press('e');
  assert.equal((await state())[2], true);
  assert.equal((await jump('opening/1'))[1], 'Talk to Lumen');
  await p.keyboard.press('e');
  assert.equal((await state())[3], true);
  assert.equal((await jump('windows/32/2'))[5], 'windows');
  await p.keyboard.press('e');
  const q = await state();
  assert.ok(q[4] || q[3], String(q));
  assert.equal((await jump('windows/36/2'))[3], false);
  await p.keyboard.press('e');
  await state();
  assert.equal((await jump('annex/48'))[5], 'annex');
  assert.equal((await jump('annex/1'))[5], 'annex');
  assert.match((await jump('paper/1'))[1], /passenger/);
  await p.keyboard.press('p');
  assert.equal(await p.locator('#placeName').innerText(), 'Night Fair');
  await p.keyboard.press('Escape');
  assert.match((await jump('places/tram'))[1], /Take the controls/);
  await p.keyboard.press('e');
  await p.evaluate(() => __game.step(49, 1 / 30, false));
  assert.ok((await state())[4]);
  await p.keyboard.down('w');
  await p.evaluate(() => __game.step(97, 1 / 30, false));
  await p.keyboard.up('w');
  assert.ok(await p.evaluate(() => __game.P.pos.z < 32));
  assert.match((await jump('places/air'))[1], /Launch glider/);
  await p.keyboard.press('e');
  await p.evaluate(() => __game.step(36, 1 / 30, false));
  assert.ok((await state())[4]);
  assert.equal((await jump('paper/27'))[4], false);
  assert.match((await jump('places/tram'))[1], /Take the controls/);
  await p.keyboard.press('Escape');
  await p.locator('#helpTab').click();
  await p.locator('#home').click();
  await state();
  assert.equal(await p.evaluate(() => __game.continuation.indoor), false);
  await p.keyboard.press('p');
  assert.equal(await p.locator('#placeName').innerText(), 'Lighthaven');
  await p.keyboard.press('Escape');
  assert.equal((await jump('chorus/15'))[5], 'chorus');
  await p.keyboard.press('e');
  await state();
  assert.equal((await jump('letters/9'))[5], 'letters');
  await p.keyboard.press('BracketRight');
  assert.match(p.url(), /#letters\/10$/);
  await p.keyboard.press('F2');
  await p.locator('#devSearch').fill('piano');
  await p.locator('[data-scene="play/rhythm"]').click();
  assert.match(p.url(), /#play\/rhythm$/);
  await p.keyboard.press('F2');
  await p.locator('[data-group="windows"]').click();
  await p.locator('#devRoutes').selectOption('2');
  await p.locator('[data-scene="windows/21/0"]').first().click();
  assert.match(p.url(), /#windows\/21\/0@3$/);
  const chosen = await state();
  await p.reload();
  await wait();
  assert.deepEqual(await state(), chosen);
  await p.evaluate(async () => {
    const slot = await import('./story.js');
    const music = await import('./sound.js');
    music.mute(true);
    slot.renameSave(0, 'A rehearsal');
    slot.newGame();
    slot.switchStory(3, 'Another');
    slot.newGame();
    slot.save();
  });
  await intact();
  await p.keyboard.press('F2');
  await p.locator('#devExit').click();
  await wait();
  assert.equal(await p.locator('#devBar').count(), 0);
  assert.equal(await p.evaluate(() => __game.story.slot), 2);
  await intact();
  assert.deepEqual(errors, []);
  console.log(
    'Dev mode passed. Mid-action exits, sky lift, route variants, room jumps, search, deep link reload and four untouched files.',
  );
} finally {
  await browser.close();
}
