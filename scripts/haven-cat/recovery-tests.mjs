// Graphics suspension and two ways a browser can fail to decode a recording.
import assert from 'node:assert/strict';
import { launch, url } from './browser.mjs';
const browser = await launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 989, height: 632 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180));
  });
  await page.goto(url);
  await page.locator('#newGame').click({timeout:55000});
  await page.waitForFunction(() => !!window.__game, null, { timeout: 55000 });
  await page.keyboard.down('w');
  await page.waitForFunction(() => __game.P.speed > 0.45);
  await page.evaluate(() => {
    const canvas = document.getElementById('view');
    window.loss = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    loss.loseContext();
  });
  await page.locator('#restoreGraphics[open]').waitFor();
  await page.keyboard.up('w');
  const position = () => page.evaluate(() => __game.P.pos.toArray());
  const lost = await position();
  await page.keyboard.press('t');
  await page.keyboard.press('Escape');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  assert.deepEqual(await position(), lost);
  assert.ok(await page.locator('#restoreGraphics[open]').isVisible());
  await page.evaluate(() => loss.restoreContext());
  await page.locator('#restoreGraphics').waitFor({ state: 'detached' });
  await page.waitForFunction(() => __game.P.speed < 0.02);
  assert.equal(await page.evaluate(() => __game.P.form), 'cat');
  await page.keyboard.press('q');
  await page.locator('#prompt').waitFor();
  await page.keyboard.press('e');
  await page.locator('#dialog').waitFor();
  const duration = await page.evaluate(async () => {
    const { readRecording } = await import('./recordings.js');
    const ctx = new AudioContext();
    const primary = await readRecording(ctx, 'meow');
    const fallback = await readRecording(ctx, 'meow', undefined, { bytes: new ArrayBuffer(3), ext: '.ogg' });
    const signal = AbortSignal.abort();
    const cancelled = await readRecording(ctx, 'meow', signal);
    await ctx.close();
    return [primary?.duration, fallback?.duration, cancelled];
  });
  assert.ok(duration[0] > 0.6 && Math.abs(duration[0] - duration[1]) < 0.062);
  assert.equal(duration[2], null);
  await page.close();
  console.log('Restored WebGL, resumed play and retried unsupported audio', duration);
  const second = await browser.newPage();
  const files = [];
  second.on('pageerror', (e) => errors.push(e.message));
  second.on('request', (req) => {
    if (req.url().includes('/assets/audio/')) files.push(new URL(req.url()).pathname.split('/').at(-1));
  });
  await second.addInitScript(() => {
    HTMLMediaElement.prototype.canPlayType = () => '';
  });
  await second.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    window.theme = [];
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer?.duration > 40 && this.buffer?.numberOfChannels === 2)
        window.theme.push(this.buffer.duration);
      return start.apply(this, args);
    };
  });
  await second.goto(url + '?release');
  await second.locator('#themeMusic').click({timeout:55000});
  await second.waitForFunction(() => window.theme.length > 0);
  assert.ok(Math.abs((await second.evaluate(() => theme[0])) - 42.345) < 0.03);
  assert.ok(files.includes('nightbus.ogg') && !files.includes('nightbus.mp3'));
  await second.locator('#themeMusic').click();
  await second.locator('#newGame').click({timeout:55000});
  await second.waitForSelector('body.play', { timeout: 55000 });
  assert.equal(await second.evaluate(() => '__game' in window), false);
  await second.keyboard.press('f');
  await second.waitForFunction(() =>
    performance.getEntriesByType('resource').some((e) => new URL(e.name).pathname.endsWith('/garden.mp3')),
  );
  assert.ok(files.includes('meow.mp3') && files.includes('garden.mp3'));
  assert.deepEqual(errors, []);
  console.log('Music worker and MP3 effects passed', files);
} finally {
  await browser.close();
}
