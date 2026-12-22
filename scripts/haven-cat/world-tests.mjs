// Run on an isolated loopback page. Direct positioning is used only to
// start a geometry probe. Motion, contact and landing use the game code.
import { launch, url, manualTime } from './browser.mjs';
import assert from 'node:assert/strict';
import { installTrials } from './trials.mjs';

async function worldTests() {
  const eng = await import('./engine.js');
  const { chapters, destination, searchAreas } = await import('./story.js');
  const { route, walkTo } = await import('./paths.js');
  const { covers } = await import('./shapes.js');
  const { CX, CZ, BED, LEVEL, INNER, LIP } = await import('./basin.js');
  const game = window.__game;
  const { P: hero, cam: lens, W, flags, story, step: tick, action } = game;
  const T = eng.THREE;
  const check = (ok, message) => {
    if (!ok) throw Error(message + ' at ' + hero.pos.toArray());
  };
  const wait = (n) => tick(n, 1 / 30, false);
  function key(code, down = true) {
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  }
  function eyes(yaw, pitch, dist) {
    Object.assign(lens, { yaw, pitch, dist, d: dist });
  }
  function place(x, z, y = 0, yaw = 0) {
    hero.pos.set(x, y, z);
    hero.yaw = yaw;
    hero.stanceHeight = null;
    hero.vel.set(0, 0, 0);
    hero.onGround = true;
    hero.vy = hero.jumpQueue = hero.crouch = hero.coyote = 0;
    hero.loadJump = hero.pounce = null;
    lens.tgt.copy(hero.pos);
    wait(17);
  }
  function change(form) {
    action('KeyT');
    wait(25);
    check(hero.form === form, 'Cannot change into ' + form);
  }
  function rays() {
    const out = [];
    function ray(label, origin, dir, limit, min, max) {
      const hit = eng.rayColliders(...origin, ...dir, limit);
      if (hit < min || hit > max) throw Error(label + ' hit ' + hit + ' expected ' + min + ' - ' + max);
      out.push(label + ' ' + hit.toFixed(3));
    }
    const X = [1, 0, 0],
      Z = [0, 0, 1],
      Y = [0, 1, 0],
      NX = [-1, 0, 0],
      NZ = [0, 0, -1];
    ray('front pillar', [20.5, 0.25, 4.851], NX, 1, 0.337, 0.35);
    ray('clear inn doors', [20.59, 0.26, 6], NX, 1.75, 1.75, 1.75);
    ray('entry gate stone', [31.1, 0.465, 5.2], X, 1, 0.37, 0.39);
    ray('stage speaker', [-23.45, 0.741, 44.19], NX, 1, 0.77, 0.79);
    ray('stage lamp', [-22.46, 0.228, 40.99], NX, 1, 0.42, 0.45);
    ray('daybed tunnel', [-12, 0.087, 46.29], Z, 1.51, 1.51, 1.51);
    ray('daybed back', [-12, 0.754, 46.99], Z, 1, 0.66, 0.68);
    ray('piano support', [1.05, 0.178, 11.724], NX, 0.47, 0.12, 0.14);
    ray('carton', [0.122, 0.093, 36.978], NX, 0.53, 0.07, 0.085);
    ray('gym safety', [-19.912, 0.891, -3.54], Z, 1, 0.48, 0.505);
    ray('gym safety at rat height', [-19.912, 0.171, -3.54], Z, 0.94, 0.94, 0.94);
    ray('treadmill handles', [-15.136, 1.087, 0.57], NX, 0.9, 0.38, 0.41);
    ray('dining chair low tunnel', [5.046, 0.114, 31.13], Z, 0.433, 0.433, 0.433);
    ray('dining chair raised seat', [5.046, 0.12, 31.312], Y, 0.6, 0.21, 0.224);
    ray('dining chair back', [5.046, 0.75, 31.31], NZ, 0.38, 0.168, 0.185);
    ray('wicker leg', [-3.38 + 0.739, 0.206, 15.731], Z, 1, 0.344, 0.412);
    ray('wicker tunnel', [-3.38, 0.206, 15.741], Z, 0.877, 0.877, 0.877);
    ray('under sofa leg', [4.478 + 1.115, 0.086, -1.11], NZ, 0.61, 0.26, 0.285);
    ray('under sofa gap', [4.478, 0.086, -1.11], NZ, 0.96, 0.96, 0.96);

    return out.length;
  }
  function windows() {
    function hop(w, s, offset = 0) {
      const { x, z, nx, nz } = w,
        dx = nx * s,
        dz = nz * s;
      let yaw = Math.atan2(dx, dz);
      key('KeyW', false);
      hero.loadJump = hero.pounce = null;
      hero.crouch = hero.jumpQueue = 0;
      hero.onGround = true;
      hero.vy = 0;
      place(x + dz * offset - dx * 0.88, z - dx * offset - dz * 0.88, 0, yaw);
      eyes(yaw - Math.PI, 0.274, 1.78);
      const from = +(dx * (hero.pos.x - x) + dz * (hero.pos.z - z)).toFixed(3);
      if (Math.abs(from + 0.88) > 0.23 || hero.pos.y > 0.46) return ['blocked', from, +hero.pos.y.toFixed(3)];
      key('KeyW');
      tick(3, 1 / 30, false);
      key('Space');
      key('Space', false);
      let high = 0,
        sill = false,
        cam = 5;
      for (let i = 0; i < 85; i++) {
        tick(1, 1 / 30, false);
        high = Math.max(high, hero.pos.y);
        if (hero.onGround && Math.abs(hero.pos.y - w.sill) < 0.022) sill = true;
        cam = Math.min(cam, lens.d);
      }
      key('KeyW', false);
      tick(4, 1 / 30, false);
      const end = dx * (hero.pos.x - x) + dz * (hero.pos.z - z);
      return [end > 0.486 && sill ? 'pass' : 'fail', ...[end, high, cam].map((t) => +t.toFixed(2)), sill];
    }

    for (const window of W.openWindows)
      for (const sign of [-1, 1]) {
        check(
          [0, -0.268, 0.268].some((offset) => hop(window, sign, offset)[0] === 'pass'),
          'Blocked window in ' + window.room + ' at ' + window.x + ',' + window.z + ' direction ' + sign,
        );
      }
    return W.openWindows.length;
  }
  function tails() {
    const wall = game.colliders.find(
      (c) => c.z1 > 18.7 && c.z2 < 19.3 && c.top > 0.55 && c.bot === 0 && c.x1 < 6.6 && c.x2 > 6.6,
    );
    check(wall, 'Missing sill in Aumann Hall');
    for (const form of ['cat', 'rat']) {
      if (form === 'rat') change(form);
      const body = hero.bodies[form],
        position = new T.Vector3();
      for (const yaw of [0, 0.165, -0.165, 0.4, -0.4, 0.7, -0.7, 0.95, -0.95, 1.25, -1.25]) {
        place(6.642, wall.z2 + 0.071, 0, yaw);
        wait(22);
        for (let i = 0; i < 32; i++) {
          wait(1);
          hero.group.updateMatrixWorld(true);
          for (const b of body.tail.bones) {
            position.setFromMatrixPosition(b.matrixWorld);
            check(!covers(wall, position.x, position.z), form + ' tail in wall at ' + yaw);
          }
        }
      }
    }
  }
  function pond() {
    game.reset();
    place(4, 41.65);
    eyes(-Math.PI, 0.51, 1.59);
    key('KeyW');
    wait(4);
    action('Space');
    let rim = false;
    for (let n = 0; n < 62; n++) {
      wait(1);
      if (hero.onGround && Math.abs(hero.pos.y - LIP) < 0.01) rim = true;
    }
    key('KeyW', false);
    check(rim, 'Missed fountain lip');
    const floating = () => {
      check(hero.swimming && !hero.onGround && hero.inWater && hero.wet > 0, 'Walking on the water');
      check(hero.pos.y > BED && hero.pos.y < LEVEL, 'Incorrect swimming height');
    };
    floating();
    const cat = hero.pos.y;
    change('rat');
    floating();
    check(hero.pos.y > cat + 0.093, 'Rat and cat have the same buoyancy');
    for (const form of ['rat', 'cat']) {
      if (form === 'cat') {
        place(4.14, 43, 0.32);
        change(form);
        floating();
      }
      eyes(0, 0.38, 1.58);
      hero.yaw = Math.PI;
      key('KeyW');
      wait(38);
      action('Space');
      wait(53);
      key('KeyW', false);
      check(!hero.swimming && hero.onGround && hero.pos.z < 42.39, form + ' could not leave the fountain');
    }
    place(CX, CZ - 2.33);
    wait(15);
    const v = new T.Vector3(),
      koi = W.koi,
      swimmer = { pos: new T.Vector3() };
    const meshes = koi.getObjectsByProperty('isSkinnedMesh', true);
    check(meshes.length > 0, 'Koi missing');
    for (let i = 0; i < 810; i++) {
      const t = i / 30;
      if (i === 100) W.callKoi();
      swimmer.inWater = t > 11;
      const a = t < 11 ? -1.48 : -0.92 * t;
      const r = swimmer.inWater ? 0.77 + 0.14 * Math.sin(t) : 1.74;
      swimmer.pos.set(CX + Math.cos(a) * r, 0, CZ + Math.sin(a) * r);
      W.updatePond(1 / 30, t, swimmer);
      if (i % 3) continue;
      // Use the same traversal as a render. SkinnedMesh updates its inverse
      // bind matrix here so bone transforms aren't applied in world space twice.
      W.pool.updateMatrixWorld(true);
      for (const mesh of meshes) {
        mesh.skeleton.update();
        for (let j = 0; j < mesh.geometry.attributes.position.count; j++) {
          mesh.getVertexPosition(j, v).applyMatrix4(mesh.matrixWorld);
          const d = Math.hypot(v.x - CX, v.z - CZ);
          check(d > 0.346 && d < INNER && v.y > BED && v.y < LEVEL, 'Koi left water ' + v.toArray());
        }
      }
    }
  }
  function fires() {
    const burner = () => {
      hero.pos.set(18.5, 0.551, 29.4);
      hero.onGround = true;
      hero.yaw = 1.57;
      hero.vy = 0;
      hero.vel.set(0, 0, 0);
      wait(1);
    };
    W.setFire(false);
    burner();
    check(!hero.soot, 'Cold table burned the cat');
    W.setFire(true);
    burner();
    check(hero.soot > 0 && hero.kick > 0, 'Fire did not burn the cat');
    wait(34);
    place(4.13, 43, 0.265);
    check(hero.wet > 0 && !hero.soot, 'Water did not clean off soot');
  }
  function paths() {
    game.reset();
    const goals = {
      notice: [3.139, 18.411],
      visit: W.spots.quorum,
      quorum: W.spots.quorum,
      paid: [-5.058, 22.622],
      cheese1: W.spots.cheese1,
      cheese2: W.spots.cheese2,
      cheese3: W.spots.cheese3,
      valve: W.spots.valve,
      fire: W.spots.igniter,
      climb: W.spots.stage,
      stage: W.spots.stage,
    };
    for (const [n, ch] of chapters.entries()) {
      story.chapter = n;
      for (const task of ch.tasks) {
        story.selected = task.id;
        check(game.goal === task, 'Cannot select ' + task.id);
        const target = goals[task.id];
        const d = destination(task);
        if (target)
          check(
            Math.hypot(d[0] - target[0], d.at(-1) - target.at(-1)) < task.search,
            task.id + ' outside search area',
          );
        for (const point of searchAreas(task)) {
          action('KeyQ');
          key('ShiftLeft');
          for (let i = 0; i < 2000 && route.points.length; i++) wait(1);
          key('ShiftLeft', false);
          wait(10);
          check(
            Math.hypot(hero.pos.x - point[0], hero.pos.z - point.at(-1)) < 1.16,
            'Could not walk to ' + task.id,
          );
        }
        flags[task.id] = true;
      }
    }
  }
  async function optional() {
    game.reset();
    Object.assign(flags, {
      met: true,
      notice: true,
      quorum: true,
      paid: true,
      tested: true,
      fire: true,
      climb: true,
      stage: true,
    });
    game.startQuest(5);
    for (const [id, x, z, rat] of [
      ['ribbon', -3.914, 8.118],
      ['rhythm', 1.943, 12.567],
      ['echo', 16.711, 4.234],
      ['bowling', -17.238, 1.245],
      ['cups', 2.614, 37.931],
      ['pantry', 0.15, 37.312, true],
    ]) {
      const def = (await import('./events/' + id + '.js'))[id];
      if (rat) change('rat');
      check(walkTo(x, z), 'No route to ' + id);
      key('ShiftLeft');
      for (let i = 0; route.points.length && i < 3000; i++) wait(1);
      key('ShiftLeft', false);
      wait(9);
      check(game.near === def.prompt, 'Cannot use ' + id);
      action('KeyE');
      await window.playRound(id);
      wait(4);
      check(flags[id], id + ' did not complete');
    }
    check(story.wallet.cash === 124, 'Wrong free roam income');
  }
  function power() {
    game.reset();
    const materials = new Set(),
      lights = [];
    eng.scene.traverse((o) => {
      if (o.isPointLight) lights.push(o);
      if (o.material) materials.add(o.material);
    });
    const pendant = Array.from(materials).find((m) => m.name === 'modern_ceiling_globe');
    const desk = Array.from(materials).find((m) => m.userData?.live && m.name === 'desk_lamp_arm_01_light');
    const glass = [
      W.bulbMat,
      pendant,
      desk,
      ...W.globes.map((o) => o.material),
      ...W.lanternCols.map((o) => o.material),
    ];
    check(
      glass.every((m) => m && materials.has(m)),
      'Missing electrical fixture after batching',
    );
    const affected = [...W.lamps, ...W.indoor.filter((l) => l.userData.garden)];
    const independent = W.indoor.filter((l) => !l.userData.garden);
    check(affected.length === W.lamps.length + 5, 'Bayes circuit');
    check(lights.length >= 3 && independent.length > 0, 'Missing indoor lights');
    check(!W.lightsOn, 'Lights already on');
    W.setWall(true);
    for (const k of [0, 2, 3, 5]) {
      game.sky = k;
      game.setSky(k);
      for (const [x, z] of [
        [5.1, 21.2],
        [3.15, 37.54],
        [-18.11, 40.15],
      ]) {
        place(x, z);
        W.setLights(true);
        wait(26);
        check(W.glow.visible && W.wallScreen.material.map === W.T.wallOn, 'Screen or halo not powered');
        check(
          affected.every((l) => l.intensity > 0) && glass.every((m) => m.emissiveIntensity > 0),
          'Dead lights after restore',
        );
        check(
          lights.some((l) => affected.includes(l.userData.source) && l.intensity > 0),
          'Missing local spill',
        );
        W.setLights(false);
        wait(1);
        check(!W.glow.visible && W.wallScreen.material.map === W.T.wallOff, 'Screen or halo lit while off');
        check(
          affected.every((l) => l.intensity === 0) && glass.every((m) => m.emissiveIntensity === 0),
          'Fixture lit while off',
        );
        check(
          lights.every((l) => !l.intensity || !affected.includes(l.userData.source)),
          'Afterglow from a disconnected lamp',
        );
        check(
          independent.every((l) => l.intensity > 0),
          'Garden breaker tripped a separate circuit',
        );
      }
    }
    W.setWall(false);
  }
  function overnight() {
    game.reset();
    Object.assign(flags, { met: true, notice: true, visit: true, quorum: true, paid: true, account: true });
    game.startQuest(3);
    wait(33);
    check(W.night > 0.91, 'Expected night before nap');
    action('KeyG');
    wait(89);
    check(
      !hero.resting && W.night === 0 && flags.sleptUntilMorning && story.chapter === 3,
      'Expected daylight after a nap',
    );
  }
  game.reset();
  const tested = { contacts: rays(), windows: windows() };
  tails();
  pond();
  fires();
  power();
  paths();
  await optional();
  overnight();
  return tested;
}

const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 664 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await manualTime(page);
  await page.goto(url);
  const boot = () => page.waitForFunction(() => !!window.__game, null, { timeout: 45000 });
  await boot();
  await page.evaluate(installTrials);
  const counts = await page.evaluate(worldTests);
  await page.reload();
  await boot();
  assert.deepEqual(
    await page.evaluate(() => [__game.W.night, __game.story.chapter, __game.flags.sleptUntilMorning]),
    [0, 3, true],
  );
  assert.deepEqual(errors, []);
  console.log(
    'Tested scenery, window jumps, tails, swimming, koi, fire, garden and Bayes lights, districts, six optional activities and overnight save.',
    counts,
  );
} finally {
  await browser.close();
}
