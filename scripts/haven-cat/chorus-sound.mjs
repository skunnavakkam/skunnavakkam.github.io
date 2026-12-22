// A short real-time rehearsal. Nothing here overrides AudioContext time,
// changes the device mixer outside this fresh context, or skips audio.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
const browser = await launch();
const problems = [];
const fetched = [];
try {
  const page = await browser.newPage({ viewport: { width: 1160, height: 743 } });
  await manualTime(page);
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') problems.push(e.text().slice(0, 200));
  });
  page.on('request', (req) => {
    if (req.url().includes('/audio/chorus-')) fetched.push(req.url().split('/').at(-1));
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await page.keyboard.press('KeyH');
  await page.keyboard.press('KeyH');
  await page.evaluate(async () => {
    const { story, flags, startQuest, P, cam, step, continuation: cont } = __game;
    const { readBook } = await import('./after-state.js');
    const { take } = await import('./chorus-take.js');
    const { audio, musicOutput, setLevel } = await import('./sound.js');
    const { homes, positions } = await import('./chorus-places.js');
    const { readThread } = await import('./chorus-state.js');
    const a = audio();
    await a.resume();
    const source = AudioBufferSourceNode.prototype.start;
    const starts = [];
    AudioBufferSourceNode.prototype.start = function (...args) {
      starts.push({ at: args[0], offset: args[1], hold: args[2], length: this.buffer?.duration, loop: this.loop });
      source.apply(this, args);
    };
    const trace = a.createAnalyser();
    trace.fftSize = 4096;
    musicOutput().connect(trace);
    function level() {
      const data = new Float32Array(trace.fftSize);
      trace.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((s, n) => s + n * n, 0) / data.length);
    }
    function land(spot) {
      const [x, y, z, yaw] = positions[spot];
      P.pos.set(x + Math.sin(yaw) * 0.587, y, z + Math.cos(yaw) * 0.587);
      P.vel.set(0, 0, 0);
      P.vy = 0;
      P.onGround = true;
      P.busy = 0;
      P.stanceHeight = null;
      P.yaw = yaw + Math.PI;
      cam.yaw = yaw;
      cam.tgt.copy(P.pos);
      step(21, 1 / 45, true);
      return __game.near;
    }
    function resume(index) {
      story.book = readBook({
        focus: 'chorus',
        routes: {
          windows: { episode: 40 },
          chorus: readThread({ begun: true, sleeves: Array.from({ length: index }, () => ({})) }),
        },
      });
      cont.sync();
      step(3, 1 / 45, false);
    }
    Object.assign(flags, {
      met: true,
      notice: true,
      paid: true,
      visit: true,
      stage: true,
      fire: true,
      climb: true,
      gavecheese1: true,
      gavecheese2: true,
      gavecheese3: true,
    });
    startQuest(5);
    resume(17);
    const june = take(6);
    window.live = {
      level,
      setLevel,
      starts,
      a,
      land,
      resume,
      first: june.hits[0].time,
      rig: homes[6],
      active: () => !!(cam.device && document.querySelector('#backRow')),
      session: () => starts.find((n) => Math.abs(n.length - june.song.duration) < 0.01),
      step,
      highlight: () => document.querySelectorAll('#backRow .down').length,
    };
  });
  assert.equal(fetched.length, 0, 'No eager song files');
  assert.equal(await page.evaluate(() => live.land(live.rig)), 'Draw out the long notes');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(
    () => {
      live.step(1, 1 / 45, false);
      return live.session()?.at > 0;
    },
    null,
    { timeout: 5100 },
  );
  assert.equal(await page.evaluate(() => live.active()), true);
  await page.waitForFunction(() => live.level() > 0.007, null, { timeout: 1600 });
  const playing = await page.evaluate(() => live.level());
  await page.evaluate(() => live.setLevel('music', 0));
  await page.waitForTimeout(350);
  assert.ok(await page.evaluate(() => live.level() < 0.0003), 'Music did not respect the level control');
  await page.evaluate(() => live.setLevel('music', 71));
  await page.waitForFunction(() => live.level() > 0.007, null, { timeout: 1350 });
  // Play a real sustained note and lose browser focus before releasing it.
  await page.waitForFunction(
    () => {
      live.step(1, 1 / 60, false);
      const latency = Math.min(0.24, (live.a.baseLatency || 0) + (live.a.outputLatency || 0));
      return live.a.currentTime >= live.session().at + live.first + latency - 0.022;
    },
    null,
    { timeout: 3600 },
  );
  await page.keyboard.down('KeyD');
  const status = await page.evaluate(() => {
    live.step(4, 1 / 45, true);
    return {
      held: live.highlight(),
      actual: live.starts.some((n) => Math.abs(n.length - 91) < 0.01 && n.hold > 2.5),
      age: live.a.currentTime - live.session().at - live.first,
    };
  });
  assert.deepEqual([status.held, status.actual], [1, true]);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('KeyD');
  assert.ok(await page.locator('.br-return').isVisible());
  await page.waitForTimeout(480);
  assert.ok(await page.evaluate(() => live.level() < 0.002), 'Undamped music after blur');
  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => {
      live.step(1, 1 / 45, false);
      return live.highlight() === 0;
    },
    null,
    { timeout: 3300 },
  );
  assert.ok(
    await page.evaluate(() => live.starts.filter((n) => Math.abs(n.length - 59.2405) < 0.02).length === 2),
  );
  await page.keyboard.press('KeyP');
  assert.equal(await page.evaluate(() => live.active()), false);
  assert.ok(await page.locator('#filesPage').isVisible());
  await page.keyboard.press('Escape');
  await page.evaluate(() => live.step(3, 1 / 45, false));
  await page.keyboard.press('KeyE');
  assert.equal(await page.evaluate(() => live.active()), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => live.active()), false);
  // Free play supports editing, auditioning, and focus changes.
  await page.evaluate(() => {
    live.resume(22);
    return live.land('coals');
  });
  await page.keyboard.press('KeyE');
  for (const k of 'DFJK') await page.keyboard.press('Key' + k);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => live.level() > 0.006);
  await page.keyboard.press('Backspace');
  for (const k of 'KDFJK') await page.keyboard.press('Key' + k);
  assert.ok(await page.locator('.br-tools button').last().isEnabled());
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.locator('.br-return').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => live.active()), false);
  // The two nearby stage stands must never start a fetch loop.
  await page.evaluate(() => {
    live.resume(24);
    live.land('stageM');
    live.step(180, 1 / 45, false);
  });
  await page.waitForTimeout(334);
  assert.ok(fetched.length < 7, 'Repeated fetching ' + fetched);
  // Let an actual note come back from the wheel, including the backing
  // splice at 20s when the longer check is requested.
  assert.equal(await page.evaluate(() => live.land('wheel')), 'Play a round with Ozzie');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(() => {
    live.step(1, 1 / 45, false);
    return live.starts.some((s) => s.loop && Math.abs(s.length - 20) < 0.022);
  });
  const before = await page.evaluate(() => live.starts.length);
  for (const key of ['KeyF', 'KeyD', 'KeyK']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(311);
  }
  await page.waitForFunction(
    (limit) => {
      live.step(1, 1 / 45, false);
      const start = live.starts.find((s) => s.loop && Math.abs(s.length - 20) < 0.022);
      return live.a.currentTime >= start.at + limit;
    },
    process.env.CHORUS_LONG ? 21.39 : 6.36,
    { polling: 26, timeout: 26000 },
  );
  assert.equal(await page.evaluate(() => live.active()), true);
  assert.ok(
    (await page.evaluate(
      (n) => live.starts.slice(n).filter((s) => Math.abs(s.length - 91) < 0.017).length,
      before,
    )) >= 6,
  );
  await page.keyboard.press('Escape');
  assert.deepEqual(problems, []);
  console.log(
    'Live Web Audio OK · RMS',
    playing.toFixed(4),
    '· first note',
    Math.round(status.age * 1000),
    'ms after scheduled onset ·',
    fetched,
  );
} finally {
  await browser.close();
}
