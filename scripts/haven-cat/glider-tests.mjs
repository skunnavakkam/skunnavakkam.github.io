import { launch, url, manualTime } from './browser.mjs';
import assert from 'node:assert/strict';
const b = await launch();
try {
  for (const touch of [false, true]) {
    const p = await b.newPage({
      viewport: touch ? { width: 390, height: 812 } : { width: 1120, height: 705 },
      hasTouch: touch,
      isMobile: touch,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await manualTime(p);
    await p.goto(url + '?dev#places/air');
    await p.waitForFunction(() => !!window.__game, null, { timeout: 70000 });
    const tick = (n) =>
      p.evaluate((n) => {
        const g = __game;
        g.step(n, 1 / 30, false);
        return [
          document.body.dataset.flight,
          g.near,
          !!g.cam.device,
          g.P.yaw,
          g.P.pos.y,
          g.P.form,
          document.querySelector('#wingStatus').innerText,
        ];
      }, n);
    const photo = async (name) => {
      if (!process.env.WING_SHOTS) return;
      await p.evaluate(() => __game.step(1, 1 / 30, true));
      await p.screenshot({ path: process.env.WING_SHOTS + name + '.jpg', quality: 91 });
    };
    const use = async (key, selector) => (touch ? p.locator(selector).tap() : p.keyboard.press(key));
    const start = await tick(30);
    console.log(start);
    assert.equal(start[0], 'runway');
    await photo(touch ? 'phone' : 'deck');
    await use('Space', '#prompt');
    const go = await tick(2);
    assert.equal(go[0], 'glide');
    await use('e', '#prompt');
    await p.keyboard.press('Space');
    const rise = await tick(21);
    assert.equal(rise[0], 'glide');
    console.log('rise', rise);
    await photo(touch ? 'phoneFlight' : 'air');
    await p.keyboard.down('d');
    const turn = await tick(11);
    await p.keyboard.up('d');
    assert.ok(turn[3] < rise[3] - 0.21);
    assert.ok(await p.locator('#wingR').evaluate((k) => k.classList.contains('held')));
    await p.keyboard.down('s');
    assert.equal((await tick(7))[6], 'Slowing down');
    await p.keyboard.up('s');
    await p.keyboard.down('w');
    assert.equal((await tick(12))[6], 'Diving');
    await p.keyboard.up('w');
    await use('e', '#prompt');
    const folded = await tick(5);
    assert.ok(!folded[2]);
    assert.equal(await p.locator('#windKeys').isVisible(), false);
    const free = await tick(5);
    assert.equal(free[0], 'open');
    assert.equal(free[1], 'Open glider');
    await photo(touch ? 'phoneRoof' : 'roof');
    await use('e', '#prompt');
    assert.equal((await tick(16))[0], 'glide');
    await use('r', '.dRunway');
    await tick(16);
    // Leave the launch area, then make an ordinary jump from the roof.
    await p.keyboard.down('s');
    const back = await tick(69);
    await p.keyboard.up('s');
    await tick(9);
    assert.ok(back[0] !== 'runway' && back[4] > 3.2, 'Expected the roof ' + back);
    await use('Space', '#leap');
    const early = await tick(5);
    assert.ok(
      early[0] === 'open' && (await p.evaluate(() => __game.P.vy > 1.45)),
      'Lost early deployment ' + early,
    );
    await use('Space', '#leap');
    assert.equal((await tick(8))[0], 'glide');
    await use('r', '.dRunway');
    assert.equal((await tick(18))[0], 'runway');
    await p.keyboard.down('s');
    await tick(69);
    await p.keyboard.up('s');
    await tick(12);
    await use('Space', '#leap');
    const peak = await tick(10);
    assert.equal(peak[0], 'open');
    const speed = await p.evaluate(() => __game.P.vy);
    assert.ok(Math.abs(speed) < 0.465, 'Expected top of jump, got velocity ' + speed);
    await use('Space', '#leap');
    assert.equal((await tick(8))[0], 'glide');
    await use('r', '.dRunway');
    await tick(18);
    if (touch) {
      await p.setViewportSize({ width: 844, height: 390 });
      await photo('wide');
    }
    await use('e', '#leap');
    assert.equal((await tick(11))[0], 'glide');
    await photo(touch ? 'wideFlight' : 'air2');
    assert.equal((await tick(244))[2], false);
    assert.equal(await p.locator('#windKeys').isVisible(), false);
    if (!touch) assert.equal(await p.locator('#keyStrip').isVisible(), true);
    await photo(touch ? 'wideGround' : 'ground');
    await use('r', '.dRunway');
    assert.equal((await tick(22))[0], 'runway');
    await use('t', '#magic');
    assert.equal((await tick(26))[5], 'rat');
    await use('Space', '#prompt');
    const high = await tick(59);
    console.log('light passenger', high);
    assert.ok(high[4] > 6.1 && high[2]);
    await use('r', '.dRunway');
    assert.equal((await tick(11))[0], 'runway');
    await p.evaluate(() => {
      history.pushState(null, '', '#places/tram');
      dispatchEvent(new PopStateEvent('popstate'));
    });
    assert.ok(!(await tick(17))[0]);
    assert.equal(await p.locator('.dRunway').isVisible(), false);
    assert.equal(await p.locator('#leap').getAttribute('aria-label'), 'Jump');
    assert.equal(await p.locator('#prompt kbd').innerText(), 'E');
    assert.deepEqual(errors, []);
    await p.close();
  }
  console.log(
    'Flight passed on keyboard and touch, including two launch inputs, repeated presses, steering, both forms, replays, folding and opening in midair, rising double jump, deployment at the apex, automatic landing, scene changes and restoring the HUD.',
  );
} finally {
  await b.close();
}
