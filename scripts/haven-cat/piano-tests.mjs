// Run against a private local game. Rehearsal mode never changes a campaign.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { installTrials } from './trials.mjs';
import { songs, chart, bookOrder, goal } from '../../static/haven-cat/events/songs.js';

assert.equal(new Set(songs.map((s) => s.id || s.audio)).size, songs.length);
assert.ok(songs.length >= 12);
let density = 0,
  target = 0;
for (const i of bookOrder) {
  const s = songs[i],
    notes = chart(s),
    keys = new Map(),
    simultaneous = new Map();
  const rate = notes.length / (((s.beats - 4) * 60) / s.bpm);
  assert.ok(rate > density && goal(s) >= target, s.title + ' must follow a gentler piece');
  density = rate;
  target = goal(s);
  let prev = 0;
  for (const note of notes) {
    const { beat, time, lane, pitch, length } = note;
    assert.ok(beat >= 4 && beat < s.beats && time >= prev, s.title);
    assert.ok([0, 1, 2, 3].includes(lane));
    assert.ok(Number.isInteger(pitch) && pitch >= 35 && pitch <= 90 && length > 0);
    assert.ok(time - (keys.get(lane) ?? 0) >= 0.2, s.title + ' impossible repeat at beat ' + beat);
    keys.set(lane, time);
    simultaneous.set(beat, 1 + (simultaneous.get(beat) || 0));
    prev = time;
  }
  assert.ok(Math.max(...simultaneous.values()) <= 2);
  for (const n of s.backing || [])
    assert.ok(n.beat >= 4 && n.beat < s.beats && Number.isFinite(n.pitch) && n.gain > 0 && n.length > 0);
  assert.deepEqual(chart(s), notes);
}
assert.ok(density > 8 && target >= 90);
const browser = await launch(),
  errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (!r.ok() && r.status() >= 400) errors.push(r.url());
  });
  await manualTime(p);
  await p.goto(url + '?dev#play/rhythm');
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  const step = (n = 5) => p.evaluate((n) => __game.step(n, 1 / 30, false), n);
  const key = (k) => p.keyboard.press(k);
  const mode = () => p.locator('#events').getAttribute('data-mode');
  const selection = () => p.evaluate(() => __game.currentEvent()?.status.sheet);
  const title = () => p.locator('.piano-print:not([aria-hidden]) .piano-title').textContent();
  const enter = async () => {
    await step(16);
    assert.equal(await p.evaluate(() => __game.near), 'Try the keys');
    await key('e');
    await step(16);
    assert.equal(await mode(), 'sheets');
  };
  const stored = await p.evaluate(() => ({ ...localStorage }));
  await enter();
  assert.equal(await title(), songs[0].title);
  await p.locator('.piano-next').click();
  assert.equal(await title(), songs[bookOrder[2]].title);
  await key('End');
  assert.equal(await title(), songs[bookOrder.at(-1)].title);
  await key('ArrowRight');
  assert.equal(await title(), songs[bookOrder[0]].title);
  await key('ArrowLeft');
  await key('Home');
  assert.equal(await selection(), bookOrder[0]);
  await p.evaluate(async () => {
    const { audio, musicOutput, prepareMusic } = await import('./sound.js');
    await prepareMusic('foley');
    const a = audio();
    const meter = a.createAnalyser();
    meter.fftSize = 2048;
    musicOutput().connect(meter);
    window.peak = () => {
      const data = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(data);
      return Math.max(...data.map(Math.abs));
    };
  });
  await p.locator('.piano-listen').click();
  await p.waitForFunction(() => peak() > 0.002);
  await step();
  assert.ok(await p.locator('.piano-staves .sounding').count());
  await key('ArrowRight');
  await p.waitForFunction(() => peak() < 0.001);
  assert.equal(await p.locator('.piano-listen').getAttribute('aria-pressed'), 'false');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const cdp = await p.context().newCDPSession(p);
  for (const [width, height] of [
    [390, 844],
    [812, 375],
    [320, 568],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await step();
    await p.locator('.piano-next').tap();
    const ok = await p.evaluate(() =>
      Array.from(document.querySelectorAll('#piano-book button, .piano-print')).every((el) => {
        const r = el.getBoundingClientRect();
        return r.x >= 0 && r.y >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
      }),
    );
    assert.ok(ok, 'Outside ' + width + 'x' + height);
    const prior = await selection();
    const box = await p.locator('.piano-stack').boundingBox();
    for (const [type, x] of [
      ['touchStart', 0.7],
      ['touchMove', 0.3],
      ['touchEnd', 0],
    ]) {
      const touchPoints = x ? [{ x: box.x + box.width * x, y: box.y + box.height / 2 }] : [];
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    }
    assert.equal(await selection(), bookOrder[(bookOrder.indexOf(prior) + 1) % songs.length]);
  }
  await key('End');
  await p.locator('.piano-play').tap();
  await step();
  assert.equal(await mode(), 'active');
  assert.ok(await p.locator('#notes').isVisible());
  await key('Escape');
  assert.equal(await mode(), 'paused');
  const frozen = await p.evaluate(() => __game.currentEvent().elapsed);
  await p.waitForTimeout(100);
  assert.equal(await p.evaluate(() => __game.currentEvent().elapsed), frozen);
  await key('Escape');
  await p.waitForFunction((t) => __game.currentEvent().elapsed > t, frozen);
  await key('Escape');
  await p.locator('#changeSheet').click();
  assert.equal(await mode(), 'sheets');
  assert.equal(await selection(), bookOrder.at(-1));
  await key('Escape');
  await enter();
  assert.equal(await selection(), bookOrder.at(-1));
  await p.evaluate(() => {
    let buttons = [];
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [{ connected: true, axes: [0, 0], buttons }],
    });
    window.padTap = (n) => {
      buttons[n] = { pressed: true };
      __game.step(2, 1 / 30, false);
      buttons = [];
      __game.step(2, 1 / 30, false);
    };
    padTap(15);
  });
  assert.equal(await selection(), bookOrder[0]);
  await p.evaluate(() => padTap(0));
  assert.equal(await mode(), 'active');
  await p.evaluate(() => padTap(9));
  assert.equal(await mode(), 'paused');
  await p.evaluate(() => padTap(2));
  assert.equal(await mode(), 'sheets');
  await p.evaluate(() => {
    padTap(1);
    delete navigator.getGamepads;
  });
  await enter();
  await p.evaluate(installTrials);
  for (const [index, id] of bookOrder.entries()) {
    if (index) await enter();
    await p.evaluate((id) => playRound('rhythm', 30, false, false, id), id);
    const accuracy = await p.locator('#amount').textContent();
    assert.equal(accuracy, '100%', songs[id].title);
    console.log(songs[id].title, accuracy, chart(songs[id]).length, 'notes');
  }
  await enter();
  assert.match(await p.locator('.piano-best').innerText(), /Best 100%/i);
  await p.evaluate((id) => playRound('rhythm', 30, false, true, id), bookOrder.at(-1));
  await enter();
  assert.match(await p.locator('.piano-best').innerText(), /Best 100%/i);
  await key('Escape');
  assert.deepEqual(await p.evaluate(() => ({ ...localStorage })), stored);
  assert.deepEqual(errors, []);
  console.log(
    'Passed preview audio, flips, swipes, controller, pause, page memory, all performances and dev-save isolation.',
  );
} finally {
  await browser.close();
}
