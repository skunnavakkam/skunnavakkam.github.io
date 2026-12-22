// Play through in a disposable copy of a morning save. After the gate,
// navigate the entire story on foot using real routes, forms, calls and
// a jump. Keep a copy at the final choice for the other two gardens.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { dawn } from './windows-tests.mjs';

export async function observationWalk() {
  const state = await import('./fieldguide-state.js');
  const beds = await import('./fieldguide-beds.js');
  const nature = await import('./fieldguide-seasonal.js');
  const { side } = await import('./fieldguide-instinct.js');
  const {
    book: gate,
    bookAngle,
    poolRoses: salvia,
    rim,
    evening,
    log,
    smudge,
    lumen,
    rosebushes,
    reeds,
    young,
    lunch,
    verge,
    bask,
    far,
    nook,
    husk,
    oldCoat,
    opening,
    chairs,
    hosts,
    plot,
    range,
    offset,
    shift,
    leafOf,
    face,
  } = await import('./fieldguide-habitat.js');
  const { scene } = await import('./engine.js');
  const { route, stopWalk, walkTo } = await import('./paths.js');
  const { journal, exportSave } = await import('./story.js');
  const g = window.__game,
    { P, cam, dialog, story, continuation } = g;
  const kept = () => story.book.routes.fieldguide;
  const position = () => [P.pos.x, P.pos.z, P.pos.y];
  const where = () => [kept() && state.status(kept()).id, P.form, ...position().map((v) => +v.toFixed(2)), g.near];
  function check(ok, reason) {
    if (!ok) throw Error(reason + ' at ' + where().join(' / '));
  }
  const tick = (n = 1, draw = false) => g.step(n, 1 / 30, draw);
  function key(code, down) {
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  }
  const tap = (code) => {
    key(code, true);
    key(code, false);
    tick(2);
  };
  const seen = new Set();
  const record = () => {
    if (kept()) seen.add(kept().step);
  };
  const wait = (when, n = 590) => {
    for (let i = 0; i < n && !when(); i++) tick();
    return when();
  };
  function talk(digit = 0) {
    let remaining = 70;
    while (dialog.open && remaining-- > 0) {
      if (dialog.options) {
        check(digit > 0 && digit <= dialog.options.length, 'Expected a choice');
        tap('Digit' + digit);
        digit = 0;
      } else tap('KeyE');
    }
    check(!dialog.open, 'Open conversation');
    tick(4);
    record();
  }
  let actions = 0;
  function use(label, digit = 0) {
    check(
      wait(() => g.near?.startsWith(label)),
      'Missing ' + label,
    );
    tap('KeyE');
    actions++;
    if (dialog.open && continuation.active.frame) {
      tick(2, !!(actions % 7 === 0));
      const frame = continuation.active.frame;
      check(
        [...frame.eye.toArray(), ...frame.focus.toArray(), frame.fov].every(Number.isFinite),
        'Portrait invalid',
      );
    }
    talk(digit);
  }
  function form(target) {
    if (P.form !== target) {
      tap('KeyT');
      tick(32);
    }
    check(P.form === target, 'Could not become ' + target);
  }
  function call() {
    tap('KeyF');
    tick(8);
    talk();
  }
  function walk(at, r = 0, yaw = 0) {
    const dest = offset(at, yaw, 0, r);
    check(walkTo(dest[0], dest[1]), 'No route to ' + dest);
    key('ShiftLeft', true);
    wait(() => !route.points.length || dialog.open, 2600);
    key('ShiftLeft', false);
    tick(27);
    check(!route.points.length && range(position(), dest) < 0.398, 'Route cut short for ' + dest);
  }
  function load(raw) {
    story.book.focus = 'fieldguide';
    story.book.routes.fieldguide = state.readThread(raw);
    continuation.sync();
    tick(5);
  }
  function start() {
    stopWalk();
    P.loadJump = P.pounce = null;
    P.crouch = P.jumpQueue = P.coyote = P.bearing = P.speed = P.vy = 0;
    P.onGround = true;
    P.stanceHeight = null;
    P.pos.set(-6.17, 0, 46.43);
    P.vel.set(0, 0, 0);
    P.yaw = 0.89;
    cam.tgt.copy(P.pos);
    cam.yaw = P.yaw - Math.PI;
    tick(41, true);
  }
  const before = story.wallet.cash;
  start();
  use('Meet the illustrator', 2);
  check(!kept() && story.book.focus === 'windows', 'A declined visit changed progress');
  use('Meet the illustrator', 1);
  check(kept().seed > 0 && story.book.focus === 'fieldguide', 'Invitation missing');
  load({ ...kept(), seed: 17 });
  walk(gate, 0.091, bookAngle);
  use('Read between');
  check(kept().step === 0, 'Read the covered page');
  walk(gate, 1.027, bookAngle);
  use('Look at the drawing');
  walk(salvia[0], 1.38, 2.54);
  use('Watch the little');
  call();
  use('Watch the bill');
  walk(salvia[0], 0.81, -0.35);
  use('Ask Pearl');
  walk(salvia[1], 0.626, 2.73);
  const bird = scene.getObjectByName('Field Guide • Sorrel/bird');
  check(
    wait(() => [0, 2].some((i) => range([bird.position.x, bird.position.z], salvia[i]) < 0.24)),
    'No visit',
  );
  use('Mark the south');
  walk(salvia[1], 1.426, 1.769);
  use('See where');
  walk(rim, 0.926, 0.22);
  use('Interview');
  const patch = salvia[kept().signal - 1];
  walk(patch, 0.932, patch[3]);
  use('Watch Sorrel turn');
  use('Ask who took');

  walk(log, 0.68, 1);
  use('Smell the cut');
  walk(evening[0], 1.37, 0.72);
  use('Follow the humming');
  form('rat');
  walk(smudge, 0.421, 0.63);
  use('Examine a flake');
  use('Watch the beak');
  use('Look under');
  walk(log, 0.771, -0.31);
  use('Compare our drawings', 3);
  form('cat');
  P.yaw = face(position(), log);
  tap('Space');
  tick(39);
  check(P.pos.y > 0.31, 'Missed the stump');
  use('Settle in');
  for (let attempt = 0; attempt < 4; attempt++) {
    call();
    if (wait(() => g.near?.startsWith('See the two'), 171)) break;
  }
  use('See the two');
  walk(evening[0], 1.12, 1.34);
  use('Make introductions');
  walk(gate, 0.83, -1.68);
  use('Open the first', 3);
  use('Unfold');
  check(story.wallet.cash === before + 7, 'Reward for one act');

  walk(lumen, 0.924, 3.03);
  use('Ask about');
  const cut = leafOf(rosebushes[0]),
    bite = leafOf(rosebushes[1]);
  walk(bite, 0.56, -1.36);
  use('Study the edge');
  const partial = JSON.stringify(kept());
  journal.follow('windows');
  tick(7);
  check(!g.near?.includes('rose leaf'), 'Inactive prompt');
  journal.follow('fieldguide');
  tick(7);
  check(partial === JSON.stringify(kept()), 'Comparison lost on changing stories');
  walk(cut, 0.619, 2.12);
  use('Study the edge');
  use('Watch the cut');
  walk([25.343, 8.322], 0.786, 0.423);
  use('Follow the green');
  const station = reeds[(kept().seed >> 5) % 3];
  walk(station, 0.816, station[3]);
  use('Settle by');
  use('Study the lining');
  use('Hear Pearl', 2);
  walk(bite, 0.55, -1.79);
  use('Smell the crumbs');
  const target = young[(kept().seed >> 3) & 1];
  walk(target, 0.616, target[3]);
  tick(28);
  use('Part the');
  form('rat');
  walk(offset(target, target[3], 0.022, 0.169, 0.007), 0.277, target[3] + 1.63);
  use('Offer a whisker');
  use('Ask about the other');
  walk([26.03, 8.867], 0.381, 0.274);
  use('Look behind');
  walk([27.665, 8.93], 0.414, 1.19);
  use('Watch the black');
  use('Study the black');
  walk([26.011, 9.733], 0.429, -1.614);
  use('Study the green');
  walk(lunch[0], 0.513, -0.396);
  use('Bend down a primrose');
  use('Look at the new');
  use('Introduce Burr');
  form('cat');
  walk(verge, 0.538, -1.14);
  use('Test the soil');
  walk(far, 0.521, 2.486);
  use('Test the soil');
  use('Take the palm');
  use('Agree on');
  use('Take the first');
  walk(shift(far, -0.2, -0.29), 0.48, 0.275);
  use('Spread a paw');
  walk(verge, 0.63, -0.87);
  use('Compare the two');
  walk(bask, 0.95, 0.11);
  tick(75);
  use('Look behind');
  form('rat');
  walk(bask, 0.79, 0.81);
  use('Watch the display');
  form('cat');
  use('Count again');
  walk(bask, 2.71, 2.32);
  tick(61);
  call();
  use('Watch him dive');
  walk(verge, 0.851, -1);
  use('Look over');
  use('Keep Burr');
  walk(bask, 1.037, -1.14);
  use('Follow his gaze');
  walk(bask, 0.84, side(kept(), false) ? -1.567 : 1.567);
  tick(443);
  walk(far, 0.593, -0.819);
  use('Meet him');
  use('Listen for');
  walk(verge, 0.81, -0.79);
  use('Listen to the other');
  walk(bask, 0.94, 1.33);
  use('See where');
  walk(bask, 0.88, side(kept(), true) ? -1.571 : 1.571);
  tick(447);
  walk(far, 0.537, -0.38);
  use('Meet him');
  use('Watch the ground');
  use('Watch the last');
  form('rat');
  walk(far, 0.324, -0.32);
  use('Listen without');
  use('Look at Pearl');
  walk(lumen, 0.91, 2.994);
  use('Tell Lumen');

  form('cat');
  walk(husk, 0.663, 0.385);
  use('Roll the brown');
  form('rat');
  walk(nook, 0.41, 1.334);
  use('Examine the second');
  walk(nook, 0.239, 1.146);
  use('Look into');
  walk(oldCoat, 0.326, 2.858);
  use('Compare the openings');
  const f = nature.openOrder(kept())[0];
  form('cat');
  walk(opening[1], 1.013, 1.852);
  use('Catch Pearl');
  walk(opening[f], 0.674, 0.923);
  use('Watch this');
  use('Watch the first');
  walk(chairs, 1.17, 0.479);
  use('Catch up');
  use('Sketch the first');
  walk(evening[0], 1.19, 1.37);
  use('Sketch the second');
  form('rat');
  walk(opening[1], 1.41, 1.476);
  use('Sketch the third');
  walk(chairs, 1.228, 1.811);
  use('Compare the three');
  const visitor = nature.frequent(kept());
  walk(shift(chairs, visitor * 0.876, visitor * 0.25), 0.33, 0.611);
  use('Give her');
  walk(evening[0], 0.882, 0.46);
  use('Wait for');
  const host = hosts[nature.hostIndex(kept())];
  walk(host, 1.34, host[3]);
  use('Watch her choose');
  walk(host, 0.431, host[3]);
  use('Look under');
  walk(shift(host, 0.411, -0.168), 0.51, 2.7);
  use('Trace');
  form('cat');
  walk(gate, 0.911, bookAngle);
  use('Turn the');
  walk(lumen, 0.923, 3.03);
  use('Ask who');
  use('Talk about', 3);
  walk(gate, 1.02, bookAngle);
  use('Lay a paw');
  check(story.wallet.cash === before + 28, 'Four acts');
  const gardens = { ...kept() };
  const endings = [];
  for (const n of [1, 2, 3]) {
    if (n > 1) {
      story.wallet.cash = before + 28;
      form('cat');
      load({ ...gardens, seed: n === 2 ? 74 : 28 });
    }
    const b = plot(n);
    walk(b.origin, 0.813, b.theta);
    use('Look in on', 2);
    check(!kept().site, 'A preview picked the garden');
    use('Look in on', 1);
    walk(b.destination, 0.515, b.theta);
    use('Feel the soil');
    walk(beds.departure(b), 0.52, b.theta);
    use('Say hello');
    walk(b.centre, 0.373, b.theta);
    use(n === 1 ? 'Follow the loose' : n === 2 ? 'Look inside the tunnel' : 'Catch the low');
    if (n === 1) {
      const side = beds.windSide(kept());
      walk(offset(b.centre, b.theta, 0.394 * side, 0.294));
      use('Pin the loose');
      check(kept().step === state.stepOf('fix'), 'Wrong side sheltered the leaf');
      walk(offset(b.centre, b.theta, -0.324 * side, 0.294));
      use('Pin the loose');
      form('rat');
      walk(offset(beds.routeMid(b), b.theta, -0.3, 0.02));
      use('Tuck the stem');
    } else if (n === 2) {
      walk(beds.greenStem(b, (beds.emptyReed(kept()) + 2) % 3), 0.318, b.theta);
      use('Test the hollow');
      check(kept().step === state.stepOf('fix') && kept().mistakes === 1, 'Capped stem removed');
      walk(beds.greenStem(b, beds.emptyReed(kept())), 0.318, b.theta);
      use('Test the hollow');
      walk(beds.routeMid(b), 0.416, b.theta);
      use('Lift the bark');
    } else {
      walk(beds.charge(b), 0.392, b.theta);
      use('Watch him take');
      form('rat');
      walk(beds.departure(b), 0.404, b.theta);
      use('Signal when');
    }
    walk(b.centre, 0.933, b.theta);
    use('Follow the crossing');
    tick(347);
    walk(b.destination, 0.684, b.theta - 0.116);
    use('Watch him go');
    use('Listen through');
    walk(b.coat, 0.628, b.theta - 0.24);
    use('Wait for the next');
    use('Watch the case');
    tick(149, true);
    use('Look at the damp');
    use('Listen at the twig');
    walk(b.coat, 1.253, b.theta - 0.21);
    use('Sit with her');
    use('Compare her wings');
    use('Watch the antennae');
    const aim = beds.meal(b, beds.firstChoice(kept()));
    walk(aim, 0.726, b.theta + 0.71);
    use('Wait for her');
    use('Watch her first');
    use('Ask where she');
    form('cat');
    walk(lumen, 0.913, 3.08);
    use('Make the introduction');
    walk(gate, 0.687, bookAngle);
    if (n !== 2) form('rat');
    use('See the finished');
    use('Press');
    use('Open our');
    const outcome = state.info(kept());
    check(outcome.complete && !outcome.tasks.length && kept().site === n, 'Garden ending');
    check(story.wallet.cash === before + 35 && story.book.focus === 'windows', 'Completion reward');
    use('Open our');
    check(story.wallet.cash === before + 35, 'Reopening awarded a duplicate payment');
    const exported = JSON.parse(exportSave()).book.routes.fieldguide;
    check(JSON.stringify(kept()) === JSON.stringify(exported), 'Save differs');
    endings.push([kept().site, kept().firstFlight, kept().print]);
  }
  check(
    seen.size === state.done + 1,
    'Skipped checkpoints ' + state.stages.filter((s, i) => !seen.has(i)).map((s) => s.id),
  );
  return { actions, steps: state.done, endings, saved: { ...kept() } };
}
const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 660 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await manualTime(p);
  await p.addInitScript(
    (s) => {
      if (!localStorage.length) localStorage.setItem('haven-cat.lights.v2', JSON.stringify(s));
    },
    {
      ...dawn,
      edition: 4,
      book: { phase: 5, focus: 'windows', routes: { windows: { episode: 12, stage: 0, seed: 17 } } },
    },
  );
  await p.goto(url);
  await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  const { actions, steps, endings, saved } = await p.evaluate(observationWalk);
  assert.deepEqual(
    endings.map((row) => row[0]),
    [1, 2, 3],
  );
  assert.deepEqual(
    endings.map((row) => row[2]),
    [2, 1, 2],
  );
  await p.reload();
  await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  const resumed = await p.evaluate(() => window.__game.story.book.routes.fieldguide);
  assert.deepEqual(resumed, saved);
  assert.deepEqual(errors, []);
  console.log(
    'Completed ' +
      steps +
      ' checkpoints in ' +
      actions +
      ' actions including all three gardens, both signatures and reload.',
  );
} finally {
  await browser.close();
}
