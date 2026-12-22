// Run the actual public bundle with normal inputs and an empty browser profile.
// *.localhost keeps the public code path while serving only local data.
import assert from 'node:assert/strict';
import { launch, url } from './browser.mjs';
const browser = await launch();
const root = new URL(url);
root.hostname = 'haven.localhost';
const website = root.href;
const errors = [];
const requests = [];
const snapshot = async (p, name) => {
  if (process.env.HAVEN_SHOTS)
    await p.screenshot({ path: process.env.HAVEN_SHOTS + '/' + name + '.jpg', quality: 92 });
};
try {
  for (const variant of ['desktop', 'phone', 'dev', 'unsupported']) {
    const phone = variant === 'phone';
    const p = await browser.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: 1,
    });
    p.on('pageerror', (e) => errors.push(e.stack || String(e)));
    p.on('console', (msg) => {
      if (msg.type() === 'error' && variant !== 'unsupported') errors.push(msg.text().slice(0, 220));
    });
    requests.length = 0;
    p.on('request', (request) => {
      const path = request.url();
      if (path.startsWith(website)) requests.push(path.slice(website.length));
      else if (/^https?:/.test(path)) errors.push('Unexpected request ' + path.slice(0, 120));
    });
    p.on('response', (response) => {
      if (!response.ok() && response.status() !== 304)
        errors.push(response.status() + ' ' + response.url().slice(0, 120));
    });
    if (variant === 'unsupported')
      await p.addInitScript(() => {
        const context = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
          return kind.startsWith('webgl') ? null : context.call(this, kind, ...args);
        };
      });
    await p.goto(website + (variant === 'dev' ? '?dev#play' : ''), { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('body.play,body.at-title,#err:not([hidden])', { timeout: 55000 });
    const err = await p.locator('#err').innerText();
    console.log(
      variant,
      err,
      requests.filter((path) => /\.js(\?|$)/.test(path)),
      errors.slice(0, 3),
    );
    if (variant === 'unsupported') {
      assert.match(err, /WebGL 2/);
      assert.ok(await p.locator('#err button').isVisible());
      await snapshot(p, variant);
      await p.close();
      continue;
    }
    assert.equal(err, '');
    assert.equal(await p.evaluate(() => '__game' in window || '__shot' in window), false);
    const scripts = requests.filter((path) => /\.js(\?|$)/.test(path));
    assert.ok(scripts.some((name) => /^web\/game\.js\?v=/.test(name)));
    assert.ok(scripts.length <= (variant === 'dev' ? 4 : 3));
    assert.equal(
      scripts.some((s) => s.includes('web/dev.js')),
      variant === 'dev',
    );
    assert.equal(requests.filter((s) => s.includes('scene/animals.zip')).length, 1);
    assert.equal(requests.filter((s) => s.includes('assets/scene/')).length, 9);
    assert.ok(!requests.some((s) => s.includes('vorbis.js')), 'unnecessary decoder request');
    assert.equal(await p.locator('#devLink').evaluate((el) => el.hidden), variant !== 'dev');
    if (variant === 'dev') {
      await p.locator('#devPanel').waitFor();
      await snapshot(p, variant);
      await p.locator('[data-scene="play/rhythm"]').first().click();
      await p.locator('#prompt').filter({ hasText: 'Try the keys' }).waitFor();
      await p.keyboard.press('e');
      await p.locator('.piano-listen').waitFor();
      await p.keyboard.press('ArrowRight');
      await p.keyboard.press('ArrowRight');
      await p.locator('.piano-title').filter({ hasText: 'Night Bus' }).waitFor();
      await p.locator('.piano-listen').click();
      await p.locator('.piano-staves .sounding').first().waitFor();
      await snapshot(p, 'piano-sheet');
      await p.locator('.piano-play').click();
      await p.waitForSelector('#events[data-mode="active"] #notes');
      assert.equal(await p.locator('#intent').textContent(), 'Night Bus');
      await p.waitForFunction(() => document.getElementById('amount').textContent.includes('%'));
      await snapshot(p, 'piano-take');
      await p.keyboard.press('Escape');
      await p.locator('#leaveTask').click();
      await p.locator('#events').waitFor({ state: 'hidden' });
      assert.ok(requests.some((path) => path.includes('assets/audio/nightbus.')));
    } else {
      assert.equal(await p.locator('#devBar').count(), 0);
      await p.locator('#loading').waitFor({state:'hidden'});
      assert.ok(await p.locator('#newGame').isVisible());
      assert.equal(await p.locator('#continueGame').isVisible(), false);
      assert.equal(await p.evaluate(()=>localStorage.length),0);
      assert.equal(await p.locator('#loadNumber').textContent(), '100%');
      await snapshot(p, variant + '-title');
      if (phone) await p.locator('#newGame').tap();
      else await p.keyboard.press('Enter');
      await p.waitForSelector('body.play');
      await p.waitForTimeout(530);
      await snapshot(p, variant);
      if (phone) await p.locator('#guide').tap();
      else await p.keyboard.press('q');
      await p.locator('#prompt').waitFor();
      await snapshot(p, variant + '-prompt');
      if (phone) await p.locator('#prompt').tap();
      else await p.keyboard.press('e');
      await p.locator('#dialog').waitFor();
      await p.waitForFunction(() => document.getElementById('say').textContent.length > 2);
      console.log('Talk:', await p.locator('#who').innerText(), await p.locator('#say').innerText());
      await snapshot(p, variant + '-talk');
      for (let i = 0; i < 12 && (await p.locator('#dialog').isVisible()); i++) {
        if (phone) await p.locator('#dialog').tap();
        else await p.keyboard.press('Enter');
      }
      await p.locator('#dialog').waitFor({ state: 'hidden' });
      if (phone) await p.locator('#mini').tap();
      else await p.keyboard.press('m');
      await p.locator('#journal').waitFor();
      await snapshot(p, variant + '-map');
      const walk = p.locator('#mapWalk');
      assert.equal(await walk.innerText(), 'Walk');
      if (phone) await walk.tap();
      else await walk.click();
      await p.locator('#journal').waitFor({ state: 'hidden' });
      await p.locator('#walking').waitFor();
      await p.locator('#prompt').filter({ hasText: 'Read the board' }).waitFor({ timeout: 60000 });
      await p.waitForTimeout(1200);
      await snapshot(p, variant + '-hall');
      if (phone) await p.locator('#mini').tap();
      else await p.keyboard.press('m');
      await p.locator('#journal').waitFor();
      assert.equal(await walk.count(), 0, 'Arrived in the search area');
      if (phone) await p.locator('#filesTab').tap();
      else await p.keyboard.press('p');
      await p.locator('#filesPage').waitFor();
      await p.locator('#journal').waitFor();
      await snapshot(p, variant + '-saves');
      if (phone) await p.locator('#close').tap();
      else await p.keyboard.press('Escape');
      await p.locator('#journal').waitFor({ state: 'hidden' });
      if (phone) await p.locator('#prompt').tap();
      else await p.keyboard.press('e');
      await p.locator('#dialog').waitFor();
      await p.waitForTimeout(1250);
      await snapshot(p, variant + '-board');
      const saved = await p.evaluate(() => ({ ...localStorage }));
      assert.ok(Object.keys(saved).length, 'Autosave missing');
      await p.reload({ waitUntil: 'domcontentloaded' });
      await p.waitForSelector('#continueGame', {timeout:55000});
      assert.ok(await p.locator('#continueInfo').innerText().then(s=>s.includes('File 1')));
      if(phone)await p.locator('#continueGame').tap();
      else await p.keyboard.press('Enter');
      await p.waitForSelector('body.play,#err:not([hidden])', { timeout: 45000 });
      assert.equal(await p.locator('#err').innerText(), '');
      await p.waitForFunction(() => document.getElementById('small').textContent.includes('Resumed file'));
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log('Public web build passed.');
} catch (e) {
  console.error(errors.slice(0, 6));
  throw e;
} finally {
  await browser.close();
}
