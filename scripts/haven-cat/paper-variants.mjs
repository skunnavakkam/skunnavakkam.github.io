// Exercise saved and alternate approaches to the paper railway. No
// selections in the player’s live browser. Each run has a fresh profile.
import assert from 'node:assert/strict';
import { launch, manualTime, url } from './browser.mjs';
import { dawn } from './windows-tests.mjs';

async function variants() {
  const g = window.__game,
    { P: p, story, continuation, cam } = g;
  const floor = (await import('./annex-space.js')).annexFloor;
  const { scenes } = await import('./dev-paper.js');
  const { end, ids } = await import('./paper-book.js');
  const { readThread } = await import('./paper-state.js');
  const { locate, X, Z, span, circuit, points, lines, offset } = await import('./paper-plan.js');
  const { fork } = await import('./paper-drive.js');
  const { touches } = await import('./shapes.js');
  const { walkTo, route } = await import('./paths.js');
  const { save, journal } = await import('./story.js');
  const state = () => story.book.routes.paper;
  const tick = (n = 1, draw = false) => g.step(n, 1 / 30, draw);
  const key = (code, down = true) =>
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }),
    );
  function check(test, reason) {
    if (!test) throw Error([reason, p.pos.toArray(), p.form, g.near, JSON.stringify(state())].join(' | '));
  }
  function press(code) {
    key(code);
    key(code, false);
    tick(2);
  }
  function start(step, where, extra = {}) {
    story.book.focus = 'paper';
    story.book.routes.paper = readThread({ step, inside: true, perch: where, ...extra });
    continuation.sync();
    tick(12);
    check(floor() && continuation.indoor, 'Not at the fair');
  }
  function use(label) {
    check(g.near === label, 'Missed ' + label);
    press('KeyE');
  }
  const size = g.colliders.length,
    base = floor();
  const waiting = [-2.137, 12.39, 0.089, -1.58, 0];
  // Chapter poses are stable standing ground, in the correct form, in
  // reach of a physical object. The keys must select that same action.
  const results = [];
  for (const { title, data, pose } of scenes) {
    start(data.step, data.perch, data);
    tick(13);
    const [x, y, z, yaw, form] = pose;
    check(Math.hypot(p.pos.x - x, p.pos.y - y, p.pos.z - z) < 0.012 && p.form === form, 'Drifting scene ' + title);
    check(Math.cos(yaw - p.yaw) > 0.999 && g.near && p.onGround, 'Unusable scene ' + title);
    check(floor() === base && g.colliders.length === size, 'Leaked a collider');
    results.push(g.near);
  }
  // The conductor and the player both remain clear of the buildings on
  // the inner and outer arc of every bend. Even the car’s ends count.
  for (const [id, line] of Object.entries(lines)) {
    for (let u = 0; u < line.length; u += 0.064) {
      const loc = locate(id, u);
      for (const b of [-0.761, 0, 0.761]) {
        const [x, z] = offset(loc, 0, b);
        for (const c of base.solids) {
          if (c.moving || c.bot > 1.333 || c.top < 0.059) continue;
          if (!touches(c, X + x, Z + z, c.bot > 0.914 ? 0.231 : 0.433)) continue;
          throw Error('Ride meets scenery on ' + id + ' at ' + [x, z]);
        }
      }
    }
  }
  // Every manual out-and-back using only the physical switch inputs.
  start(end, waiting);
  use('Take the controls');
  tick(36);
  const origin = p.pos.clone(),
    routes = [];
  for (const mask of [8, 0, 1, 3, 4, 9, 11, 12]) {
    const path = circuit(mask),
      seen = ['start'];
    let lever = null;
    key('ShiftLeft');
    key('KeyW');
    for (let i = 0; i < 1380; i++) {
      const s = state(),
        at = fork(s, 4.23);
      const cmd = at ? ((mask >> points.indexOf(at.id)) & 1 ? 'KeyD' : 'KeyA') : null;
      if (cmd !== lever) {
        if (lever) key(lever, false);
        lever = cmd;
        if (lever) key(lever);
      }
      if (seen.at(-1) !== s.line) seen.push(s.line);
      if (s.line === 'fair' && lines.fair.length - s.s < 1.219) break;
      tick();
      check(p.onGround && Math.abs(p.pos.y - 0.932) < 0.002, 'Driver fell');
    }
    key('KeyW', false);
    key('ShiftLeft', false);
    if (lever) key(lever, false);
    tick(61);
    check(path.join() === seen.join() && p.pos.distanceTo(origin) < 0.011, 'Wrong siding');
    routes.push(seen);
  }
  press('KeyE');
  tick(11);
  // Both agreements work in rehearsal. Someone standing in the lane
  // brings the car to a stop. Stepping aside should release it.
  for (const wager of ['market', 'hall']) {
    start(ids.rehearse, waiting, { wager, rig: 'bag' });
    use('Send the empty car');
    tick(16);
    const [x, z] = offset(base.rail.location, 0, 2.142);
    p.pos.set(x + X, 0, z + Z);
    tick(101);
    const s = state().s;
    check(state().sent && Math.abs(base.rail.speed) < 0.001 && s > 0, 'No stop for pedestrian');
    tick(53);
    check(state().s === s, 'Demonstration crept forward');
    check(walkTo(X + x + 1.78, Z + z), 'Cannot cross');
    for (let i = 0; i < 173 && route.points.length; i++) tick();
    tick(585);
    check(base.story.id === 'recount' && base.rail.station === wager, 'Rehearsal');
  }
  // A completed Car Seven ride as a spectator. The vehicle is allowed
  // to run out of sight and no ride control can steal the walking keys.
  start(ids.send, waiting, { wager: 'hall', rig: 'bag', front: false });
  use('Pull the release');
  tick(180);
  check(state().sent && !cam.device && state().rider === null, 'Forced to ride');
  check(walkTo(X - 7.79, Z + 13.339), 'Walk away from station');
  tick(4519);
  check(base.story.id === 'endRun' && base.rail.station === 'depot', 'Lost the spectator');
  // If the previous position is occupied, the entrance is always safe.
  start(ids.clutch, [7.81, -9.047, 0, 0, 1]);
  check(span(base.pos, [-3, 20.28]) < 0.08 && p.form === 'cat', 'Invalid perch');
  start(ids.tour, waiting, { wager: 'hall', rig: 'bag', word: 'quiet', rider: 'rat', visit: 3 });
  tick(228, true);
  check(base.rail.driving && state().sent && p.form === 'rat' && p.onGround, 'No driver after restore');
  check(journal.page.title && g.near === 'Stand on the roof', 'No control');
  const data = readThread(state());
  save();
  return { results, routes, data, goal: base.rail.goal, place: base.pos.slice(0, 3) };
}

async function resumed() {
  const g = window.__game;
  const { annexFloor } = await import('./annex-space.js');
  const { journal } = await import('./story.js');
  const a = annexFloor(),
    s = g.story.book.routes.paper;
  const state = { first: a.pos.slice(0, 3), driver: g.P.form, goal: a.rail.goal, visit: s.visit, s: s.s };
  g.step(4830, 1 / 30, false);
  const end = a.story.id;
  journal.follow('windows');
  g.step(16, 1 / 30, false);
  const gone =
    annexFloor() === null &&
    !g.continuation.indoor &&
    !g.cam.device &&
    g.P.pos.x < 30 &&
    !g.colliders.some((c) => a.solids.includes(c));
  journal.follow('paper');
  g.step(9, 1 / 30, false);
  return { ...state, end, gone, back: a === annexFloor() && a.story.id === 'endRun' };
}

const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: 940, height: 630 } });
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
      book: {
        phase: 5,
        focus: 'paper',
        routes: { windows: { episode: 30, stage: 0, seed: 17 }, paper: { inside: true } },
      },
    },
  );
  await p.goto(url);
  await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  const { results, routes, data, goal, place } = await p.evaluate(variants);
  assert.equal(routes.length, 8);
  assert.equal(results.length, 28);
  await p.reload();
  await p.waitForFunction(() => window.__game, null, { timeout: 90000 });
  const state = await p.evaluate(resumed);
  assert.equal(state.driver, 'rat');
  assert.equal(state.goal, goal);
  assert.equal(state.visit, data.visit);
  assert.ok(Math.abs(state.s - data.s) < 0.001);
  assert.ok(state.first.every((x, i) => Math.abs(x - place[i]) < 0.024));
  assert.equal(state.end, 'endRun');
  assert.ok(state.gone && state.back);
  assert.deepEqual(errors, []);
  console.log(
    'All ' +
      results.length +
      ' chapter poses, ' +
      routes.length +
      ' control routes, two rehearsals, a spectator, a cold reload during the ride and both world changes passed.',
  );
} finally {
  await browser.close();
}
