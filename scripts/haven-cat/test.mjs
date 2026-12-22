import assert from 'node:assert/strict';
import { launch, url } from './browser.mjs';
import { installTrials } from './trials.mjs';
import { journey } from './routes.mjs';

const browser = await launch();
const errors = [];

async function open(touch = false) {
  const options = touch
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
    : { viewport: { width: 1280, height: 800 } };
  const page = await browser.newPage(options);
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300));
  });
  await page.goto(url);
  await ready(page);
  return page;
}
async function ready(page) {
  await page.locator('#titleList .chosen').click({timeout:55000});
  await page.waitForFunction(() => !!window.__game, null, { timeout: 45000 });
  assert.equal(await page.locator('#err').isVisible(), false);
  assert.equal(await page.evaluate(() => window.__game.P.form), 'cat');
}
async function interaction(page, touch = false) {
  async function change(form) {
    const [x, y] = await page.evaluate(async () => {
      const { camera, THREE: T } = await import('./engine.js');
      const v = window.__game.P.hit.getWorldPosition(new T.Vector3()).project(camera);
      return [(innerWidth * (1 + v.x)) / 2, (innerHeight * (1 - v.y)) / 2];
    });
    if (touch) {
      await page.touchscreen.tap(x, y);
      await page.touchscreen.tap(x, y);
    } else await page.mouse.dblclick(x, y);
    await page.waitForFunction((f) => window.__game.P.form === f && !window.__game.P.busy, form, {
      timeout: 8000,
    });
  }
  if (touch) {
    await change('rat');
    await change('cat');
    await page.locator('#eyes').tap();
    await page.locator('#mini').tap();
    assert.equal(await page.locator('#helpMe,#clue,#nudge,#gamesList,#level,#startGame').count(), 0);
  } else {
    await page.mouse.dblclick(12, 80);
    assert.equal(await page.evaluate(() => window.__game.P.busy), 0);
    await change('rat');
    await change('cat');
    await page.keyboard.press('v');
    await page.keyboard.press('m');
  }
  assert.ok(await page.evaluate(() => window.__game.P.fp));
  assert.ok(await page.locator('#journal').isVisible());
  await page.keyboard.press('t');
  assert.equal(await page.evaluate(() => window.__game.P.busy), 0);
  await page.locator('#close').click();
  assert.ok(!(await page.locator('#journal').isVisible()));
  console.log(touch ? 'Touch controls passed' : 'Mouse and keyboard controls passed');
}

// Measure paw slip over a complete cycle of the skinned skeleton. A paw in
// ground contact must move backwards through the rig at the speed of travel.
async function gait(page) {
  const results = await page.evaluate(async () => {
    const { THREE: T } = await import('./engine.js');
    const { makeCritter } = await import('./critter.js');
    const c = makeCritter('cat'),
      v = new T.Vector3(),
      results = [];
    for (const [speed, stride] of [
      [0.68, 0.472],
      [1.79, 0.698],
      [3.25, 1.3],
    ]) {
      const n = 144,
        samples = [];
      for (let i = 0; i < 150; i++) c.update(1 / 60, speed, 0, false);
      for (let i = 0; i < n; i++) {
        c.update(stride / speed / n, speed, 0, false);
        c.group.updateMatrixWorld();
        samples.push(c.feet.map((f) => f.getWorldPosition(v).clone()));
      }
      const flight = samples.filter((s) => s.every((f) => f.y > 0.029)).length / n;
      const feet = c.feet.map((f, k) => {
        const y = samples.map((s) => s[k].y),
          floor = Math.min(...y) + 0.003,
          slip = [];
        let strike;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          if (y[i] > floor && y[j] <= floor) strike = i;
          if (y[i] <= floor && y[j] <= floor)
            slip.push(Math.abs(1 + ((samples[j][k].z - samples[i][k].z) * n) / stride));
        }
        slip.sort((a, b) => a - b);
        return { name: f.name, strike, contact: slip.length / n, medianSlip: slip[Math.floor(slip.length / 2)] };
      });
      results.push({ feet, flight, speed });
    }
    return results;
  });
  for (const { feet, speed, flight } of results) {
    assert.equal(feet.length, 4);
    for (const foot of feet) {
      assert.ok(foot.contact > 0.18 && foot.contact < 0.65, foot.name + ' ground contact at ' + speed);
      assert.ok(foot.medianSlip < 0.035, foot.name + ' paw slip at ' + speed);
    }
    if (speed > 3) {
      assert.equal(new Set(feet.map((f) => f.strike)).size, 4);
      assert.ok(flight > 0.2 && flight < 0.45);
    }
  }
  console.log('Walk, trot and gallop passed');
}

try {
  const phone = await open(true);
  await interaction(phone, true);
  await phone.close();
  const desktop = await open();
  await interaction(desktop);
  await gait(desktop);
  await desktop.close();

  const rates = process.argv.slice(2).map(Number);
  for (const hz of rates.length ? rates : [30]) {
    for (const naps of [false, true]) {
      const page = await open();
      if (!naps) await page.evaluate(installTrials);
      const tasks = await page.evaluate(journey, { hz, naps });
      if (naps) assert.equal(tasks.length, 5);
      else {
        for (const flag of [
          'met',
          'notice',
          'visit',
          'cheese1',
          'cheese2',
          'cheese3',
          'quorum',
          'paid',
          'single',
          'heater',
          'pair',
          'tested',
          'account',
          'valve',
          'fire',
          'climb',
          'stage',
        ])
          assert.ok(tasks.includes(flag), flag);
        for (const id of ['ribbon', 'bowling', 'pantry', 'rhythm', 'echo', 'cups'])
          assert.equal(tasks.includes(id), false);
      }
      await page.reload();
      await ready(page);
      const state = await page.evaluate(() => {
        const { story, flags, W } = window.__game;
        return { chapter: story.chapter, flags: Object.keys(flags), lights: W.lightsOn, fire: W.fireOn };
      });
      assert.deepEqual(tasks.sort(), state.flags.sort());
      assert.equal(state.chapter, naps ? 0 : 5);
      if (!naps) assert.ok(state.lights && state.fire);
      await page.close();
      console.log((naps ? 'All five catnaps' : 'All five chapters') + ' and reload passed at ' + hz + ' Hz');
    }
  }
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors.slice(0, 5));
  await browser.close();
}
