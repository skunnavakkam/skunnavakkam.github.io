// Actual keyboard and multi-touch gestures in the opening story. Dev links
// shorten travel only. The UI owns every start, timeout, retry and exit.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';

const browser = await launch();
try {
  for (const touch of [false, true]) {
    const page = await browser.newPage(
      touch
        ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
        : { viewport: { width: 1120, height: 695 } },
    );
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack ?? e.message));
    page.setDefaultTimeout(5000);
    await manualTime(page);
    await page.goto(url + '?dev#play/breaker');
    await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
    const cd = touch && (await page.context().newCDPSession(page));
    const contact = (type, ...touchPoints) => cd.send('Input.dispatchTouchEvent', { type, touchPoints });
    const key = (code) => page.keyboard.press(code);
    const tap = (query) => page.locator(query).tap();
    const status = () => page.evaluate(() => __game.currentEvent()?.status);
    const tick = (n = 1, render = false) =>
      page.evaluate(([n, render]) => __game.step(n, 1 / 30, render), [n, render]);
    const mode = async () => {
      const [state, paused] = await page.evaluate(async () => {
        const { eventPaused } = await import('./events/games.js');
        return [document.querySelector('#events').dataset.mode, eventPaused()];
      });
      assert.equal(paused, ['paused', 'miss'].includes(state));
      return state;
    };
    const held = (code) => '#gamePad button[data-action="' + code + '"]';
    const box = async (q, id = 1) => {
      const r = await page.locator(q).boundingBox();
      assert.ok(r && r.width >= 43.9 && r.height >= 43.9, q + ' ' + JSON.stringify(r));
      return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    const phase = (name) =>
      page.evaluate((name) => {
        for (let i = 0; i < 498; i++) {
          __game.step(1, 1 / 30, false);
          if (__game.currentEvent()?.status.phase === name) return;
        }
        throw Error('Waiting for ' + name);
      }, name);
    const strike = async (offset, y) => {
      const [x, py] = await page.evaluate(
        async ([x, y]) => {
          const { THREE } = await import('./engine.js');
          const { group, camera } = __game.currentEvent();
          const p = new THREE.Vector3(x, y, 0).applyMatrix4(group.matrixWorld).project(camera);
          return [((1 + p.x) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2];
        },
        [offset, y],
      );
      await page.touchscreen.tap(x, py);
    };
    const enter = async (name) => {
      await page.evaluate((name) => {
        history.replaceState(null, '', '#play/' + name);
        dispatchEvent(new PopStateEvent('popstate'));
        __game.step(26, 1 / 30, true);
      }, name);
      if (touch) await tap('#prompt');
      else await key('KeyE');
      await tick(16, true);
      assert.equal(await mode(), 'active');
      assert.equal(await page.locator('#events').getAttribute('data-game'), name);
      if (touch) await box('#pauseTask');
    };
    const pause = async () => {
      if (touch) await tap('#pauseTask');
      else await key('Escape');
      assert.equal(await mode(), 'paused');
      const freeze = await status();
      await tick(69);
      assert.deepEqual(await status(), freeze);
    };
    const resume = async () => {
      if (touch) await tap('#again');
      else await key('Space');
      assert.equal(await mode(), 'active');
    };
    const exit = async () => {
      await pause();
      if (touch) {
        await box('#leaveTask');
        await tap('#leaveTask');
      } else {
        await key('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'leaveTask');
        await key('Space');
      }
      await tick(16);
      assert.equal(await page.evaluate(() => __game.currentEvent() === null), true);
      assert.ok(await page.locator('#events').isHidden());
      assert.deepEqual(errors, []);
    };

    await enter('breaker');
    if (touch) await page.touchscreen.tap(166, 391);
    else {
      await key('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'pauseTask');
      await key('Enter');
      assert.equal(await mode(), 'paused');
      await key('ArrowRight');
      await key('ArrowLeft');
      await resume();
      await key('ArrowRight');
      await key('Space');
      assert.equal((await status()).selected, 1);
    }
    assert.equal((await status()).moves, 1);
    await exit();

    await enter('echo');
    await phase('echo');
    const first = (await status()).queue[0];
    if (touch) {
      await page.touchscreen.tap(180, 27);
      assert.equal((await status()).idx, 0);
      assert.equal((await status()).broken, 0);
      await strike((first - 1.5) * 0.227, 0.107);
    } else await key('Key' + 'DFJK'[first]);
    assert.equal((await status()).idx, 1);
    await exit();

    await enter('cups');
    await phase('guess');
    if (touch) {
      await page.touchscreen.tap(196, 24);
      assert.equal((await status()).phase, 'guess');
      await strike(((await status()).slot - 1) * 0.267, 0.074);
    } else await key('Digit' + ((await status()).slot + 1));
    assert.equal((await status()).score, 1);
    await exit();

    await enter('pantry');
    await key('Enter');
    await key('Space');
    await tick(37);
    assert.equal((await status()).seconds, 36);
    const origin = await status();
    if (touch) await contact('touchStart', await box(held('KeyW')));
    else await page.keyboard.down('ArrowUp');
    await tick(14);
    assert.ok((await status()).z < origin.z - 0.31);
    if (touch) await contact('touchMove', await box(held('KeyA')));
    else {
      await page.keyboard.up('ArrowUp');
      await page.keyboard.down('ArrowLeft');
    }
    await tick(9);
    assert.ok((await status()).x < -0.2);
    if (touch) await contact('touchEnd');
    else await page.keyboard.up('ArrowLeft');
    await exit();

    if (touch) {
      await page.setViewportSize({ width: 736, height: 354 });
      await page.waitForTimeout(32);
    }
    for (const name of ['ribbon', 'climb']) {
      await enter(name);
      await key('Enter');
      await key('ArrowDown');
      await tick(17);
      if (name === 'climb') assert.equal((await status()).left, 39);
      const start = (await status()).x;
      if (touch) {
        const right = await box(held('KeyD'));
        await contact('touchStart', right);
        await tick(3);
        await contact('touchStart', right, await box(held('Space'), 2));
      } else {
        await page.keyboard.down('ArrowRight');
        await tick(3);
        await key('Space');
      }
      await tick(7);
      const flight = await status();
      assert.ok(flight.x > start + 0.28 && flight.y > 0.29, name + ' movement with jump');
      if (touch) await contact('touchEnd');
      else await page.keyboard.up('ArrowRight');
      await pause();
      await resume();
      if (name === 'climb') {
        await tick(1200);
        assert.equal(await mode(), 'miss');
        await resume();
        await tick(4);
        assert.equal((await status()).left, 39);
        assert.equal((await status()).x, start);
      }
      await exit();
    }

    await enter('bowling');
    const charge = touch && (await box(held('Space')));
    const press = () => (touch ? contact('touchStart', charge) : page.keyboard.down('Space'));
    const release = () => (touch ? contact('touchEnd') : page.keyboard.up('Space'));
    await press();
    await tick(6);
    assert.equal((await status()).phase, 'charge');
    await page.evaluate(() => dispatchEvent(new Event('blur')));
    await release();
    assert.equal(await mode(), 'paused');
    await resume();
    assert.equal((await status()).phase, 'aim');
    await press();
    await tick(9);
    await release();
    assert.equal((await status()).phase, 'roll');
    await exit();
    await page.evaluate(() => {
      history.replaceState(null, '', '#play/rhythm');
      dispatchEvent(new PopStateEvent('popstate'));
      __game.step(26, 1 / 30, true);
    });
    if (touch) await tap('#prompt');
    else await key('KeyE');
    await tick(12);
    assert.equal(await mode(), 'sheets');
    for (const target of ['changeSheet', 'leaveTask']) {
      if (touch) await tap('.piano-play');
      else await key('KeyE');
      await tick(5);
      assert.equal(await mode(), 'active');
      if (touch) await tap('#pauseTask');
      else await key('Escape');
      assert.equal(await mode(), 'paused');
      if (touch) {
        await box('#' + target);
        await tap('#' + target);
      } else {
        await key(target === 'changeSheet' ? 'ArrowRight' : 'Shift+Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), target);
        await key('Space');
      }
      await tick(12);
      if (target === 'changeSheet') assert.equal(await mode(), 'sheets');
      else assert.ok(await page.locator('#events').isHidden());
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(
      'Controls passed on ' +
        (touch ? 'touch, portrait and landscape' : 'keyboard') +
        '. Contacts, bells, cups, pantry, pages, rig, bowling and sheet music.',
    );
  }
} finally {
  await browser.close();
}
