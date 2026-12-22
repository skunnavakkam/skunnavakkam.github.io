// Runs on a throwaway local page. Use the real action selector, room
// colliders, story flags and world renders, without a menu or debug unlock.
import { pathToFileURL } from 'node:url';
import { launch, url } from './browser.mjs';

export async function accessTests() {
  const { nearbyGame } = await import('./events/games.js');
  const { scene } = await import('./engine.js');
  const { route, stopWalk } = await import('./paths.js');
  const game = window.__game,
    { P, flags, story } = game;
  const el = (id) => document.getElementById(id);
  const check = (ok, reason) => {
    if (!ok) throw Error(reason);
  };
  const tick = (n = 1, render = false) => game.step(n, 1 / 60, render);
  const spots = {
    ribbon: [-3.914, 8.118],
    echo: [16.711, 4.234],
    pantry: [0.15, 37.312],
    breaker: [-5.058, 22.622],
    rhythm: [1.943, 12.567],
    cups: [2.614, 37.931],
    bowling: [-17.238, 1.245],
    climb: [-23.866, 40.65, 0.3],
  };
  const ids = Object.keys(spots),
    optional = ids.filter((id) => id !== 'breaker' && id !== 'climb');
  const defs = {};
  for (const id of ids) defs[id] = (await import('./events/' + id + '.js'))[id];
  function probe(id, form = defs[id].form || 'cat', at = spots[id]) {
    const [x, z, y = 0] = at;
    return nearbyGame({ pos: { x, y, z }, form, onGround: true });
  }
  function glows() {
    let n = 0;
    scene.traverseVisible((o) => {
      if (o.name !== 'Interaction glow') return;
      check(
        o.material.depthTest && !o.material.depthWrite && o.material.opacity > 0,
        'Glow must respect occlusion',
      );
      n++;
    });
    return n;
  }
  game.reset();
  const available = [];
  function expect(chapter, progress, add = [], remove = []) {
    story.chapter = chapter;
    for (const id of progress) flags[id] = true;
    for (const id of remove) available.splice(available.indexOf(id), 1);
    available.push(...add);
    for (const id of ids) {
      const prompt = probe(id);
      const expected = available.includes(id);
      check(
        !!prompt === expected,
        id + ' at chapter ' + chapter + ' after ' + progress + ' should be ' + (expected ? 'available' : 'locked'),
      );
      if (prompt) check(prompt.label === defs[id].prompt, 'Incorrect action at ' + id);
    }
  }
  expect(0, []);
  expect(0, ['met']);
  expect(0, ['notice'], ['ribbon']);
  expect(1, ['visit'], ['echo', 'pantry']);
  expect(1, ['quorum']);
  expect(2, [], ['breaker']);
  expect(2, ['relay']);
  expect(2, ['paid'], ['rhythm'], ['breaker']);
  expect(2, ['single'], ['cups']);
  expect(2, ['heater', 'pair', 'tested', 'account']);
  expect(3, [], ['bowling']);
  expect(3, ['valve', 'fire']);
  expect(4, [], ['climb']);
  expect(4, ['climb', 'stage'], [], ['climb']);
  expect(5, optional);
  delete flags.met;
  for (const id of ids) check(!probe(id), 'Activity accessible before the introduction: ' + id);
  flags.met = true;
  check(!probe('echo', 'rat', [16.6, 3.66]), 'Bells accessible through the desktop');
  check(!probe('cups', 'cat', [2.61, 39.79]), 'Cups accessible through the Bayes wall');
  check(!probe('rhythm', 'cat', [1.336, 12.425]), 'Keys accessible under the bench');
  function place([x, z, y = 0]) {
    P.pos.set(x, y, z);
    P.vel.set(0, 0, 0);
    P.vy = 0;
    P.onGround = true;
    tick(4);
  }
  function visit(id, early = false) {
    game.reset();
    if (!early) {
      Object.assign(flags, {
        met: true,
        notice: true,
        visit: true,
        quorum: true,
        paid: id !== 'breaker',
        single: true,
        fire: true,
      });
      if (optional.includes(id)) flags.stage = flags.climb = true;
      game.startQuest(id === 'breaker' ? 2 : id === 'climb' ? 4 : 5);
    }
    if (defs[id].form === 'rat') {
      game.action('KeyT');
      tick(42);
    }
    place(spots[id]);
  }
  for (const id of ids) {
    visit(id, true);
    check(!glows() && game.near !== defs[id].prompt, 'Early glow or prompt at ' + id);
    game.action('KeyE');
    check(!game.currentEvent(), 'Entered ' + id + ' before meeting Lumen');
    visit(id);
    tick(1, true);
    check(glows() && game.near === defs[id].prompt && !el('prompt').hidden, 'Missing glow or prompt at ' + id);
    if (defs[id].form) check(!probe(id, P.form === 'cat' ? 'rat' : 'cat'), 'Wrong form at ' + id);
    route.points.push([P.pos.x + 0.88, P.pos.z]);
    tick();
    check(!glows() && game.near !== defs[id].prompt, 'Auto-walking offered ' + id);
    stopWalk();
    place(spots[id]);
    const old = nearbyGame(P);
    check(old, 'Missing action at ' + id);
    flags.met = false;
    old.use();
    check(!game.currentEvent(), 'Stale interaction opened ' + id);
    flags.met = true;
    tick();
    game.action('KeyE');
    check(game.currentEvent() && el('events').dataset.game === id && !glows(), 'Incorrect entry for ' + id);
    el('leaveTask').click();
    check(!game.currentEvent(), 'Could not leave ' + id);
    place([-4.8, 5.3]);
    check(!glows(), 'Glow followed the player away from ' + id);
  }
  visit('cups');
  game.startQuest(2);
  place([3.42, 38.17]);
  check(
    probe('cups', 'cat', [3.42, 38.17]) && game.near?.includes('kettle') && !glows(),
    'Cups highlighted over a story action',
  );
  game.reset();
  tick();
  return 'Verified story timing, reach, forms, action priority, glow and entry at all eight activities';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => {
      throw e;
    });
    await page.goto(url);
    await page.locator('#newGame').click({timeout:55000});
    await page.waitForFunction(() => !!window.__game, null, { timeout: 45000 });
    console.log(await page.evaluate(accessTests));
  } finally {
    await browser.close();
  }
}
