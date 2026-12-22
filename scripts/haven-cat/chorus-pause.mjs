// Browser controls and real audio scheduling at a pause. Freeze Web Audio
// time between real inputs so a slow test host can't move the note away.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';

const browser = await launch();
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage(
      mobile
        ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
        : { viewport: { width: 1144, height: 688 } },
    );
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await manualTime(page);
    await page.goto(url + '?dev#chorus/18');
    await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
    const key = (code) => page.keyboard.press(code);
    const tap = (q) => page.locator(q).tap();
    await key('KeyH');
    await key('KeyH');
    await page.evaluate(async () => {
      const { audio } = await import('./sound.js');
      const { take } = await import('./chorus-take.js');
      const ctx = audio();
      await ctx.resume();
      const run = take(6);
      const starts = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (at, offset, ...args) {
        const length = this.buffer?.duration;
        if (Math.abs(length - run.song.duration) < 0.02) starts.push({ at, offset });
        return start.call(this, at, offset, ...args);
      };
      let now = 3;
      Object.defineProperties(ctx, {
        currentTime: { get: () => now },
        outputLatency: { value: 0.08 },
        baseLatency: { value: 0.02 },
      });
      window.testBand = {
        starts,
        run,
        advance(d) {
          now += d;
          __game.step(3, 1 / 30, true);
        },
        play(t) {
          const start = starts.at(-1);
          now = start.at + 0.1 + t - start.offset;
          __game.step(3, 1 / 30, true);
        },
      };
      __game.step(24, 1 / 30, true);
    });
    const open = async () => {
      if (mobile) await tap('#prompt');
      else await key('KeyE');
      await page.waitForFunction(() => {
        __game.step(2, 1 / 30, false);
        return testBand.starts.length > 0 && !!document.querySelector('#backRow');
      });
      await page.evaluate(() => __game.step(36, 1 / 30, true));
    };
    const shot = async (name) => {
      if (!process.env.EVENT_SHOTS) return;
      await page.screenshot({
        quality: 92,
        path: process.env.EVENT_SHOTS + (mobile ? 'touch-' : 'keys-') + name + '.jpg',
      });
    };
    const rest = () => page.evaluate(() => __game.cam.device?.paused);
    await open();
    const cd = mobile && (await page.context().newCDPSession(page));
    const tread = page.locator('.br-keys button').first();
    const r = await tread.boundingBox();
    assert.ok(r.width >= 44 && r.height >= 44);
    const at = await page.evaluate(() => {
      const t = testBand.run.hits[0].time + 0.014;
      testBand.play(t);
      return t;
    });
    if (mobile)
      await cd.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ id: 8, x: r.x + r.width / 2, y: r.y + r.height / 2 }],
      });
    else await page.keyboard.down('KeyD');
    await page.evaluate(() => testBand.advance(0.094));
    assert.equal(await page.locator('.br-keys .down').count(), 1);
    await shot('bow');
    await page.evaluate(() => dispatchEvent(new Event('blur')));
    if (mobile) await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await page.keyboard.up('KeyD');
    await page.evaluate(() => testBand.advance(17));
    await key('KeyJ');
    assert.equal(await rest(), true);
    await shot('rest');
    if (mobile) await tap('.br-return');
    else await key('Enter');
    assert.equal(await rest(), false);
    const pickup = await page.evaluate(() => testBand.starts);
    assert.equal(pickup.length, 2);
    assert.ok(Math.abs(pickup[1].offset - (at + 0.094 - 120 / 79)) < 0.005, JSON.stringify(pickup));
    await page.evaluate(() => testBand.advance(0.32));
    await shot('pickup');
    assert.equal(await page.locator('.br-keys .down').count(), 1);
    await page.evaluate(() => testBand.play(testBand.run.hits[1].time));
    assert.equal(await page.locator('.br-keys .down').count(), 0);
    await page.evaluate(() => testBand.advance(0.22));
    await shot('miss');
    if (mobile) {
      await page.setViewportSize({ width: 680, height: 353 });
      await page.waitForTimeout(65);
      await page.evaluate(() => testBand.advance(0.53));
      await tap('.br-pause');
    } else await key('Space');
    assert.equal(await rest(), true);
    await shot('second');
    if (mobile) await tap('.br-leave');
    else {
      await key('Tab');
      assert.ok(await page.evaluate(() => document.activeElement.matches('.br-leave')));
      await key('Enter');
    }
    assert.ok(await page.evaluate(() => !__game.cam.device && !document.querySelector('#backRow')));
    await page.evaluate(() => __game.step(20, 1 / 30, true));
    await open();
    await shot('restart');
    if (mobile) await tap('.br-quit');
    else await key('Escape');
    assert.ok(await page.evaluate(() => !__game.cam.device && !document.body.classList.contains('with-band')));
    assert.deepEqual(errors, []);
    console.log(
      'Back Row hold, blur, two-beat pickup, pause, step away and restart passed on ' +
        (mobile ? 'phone' : 'keyboard') +
        '.',
    );
    await page.close();
  }
} finally {
  await browser.close();
}
