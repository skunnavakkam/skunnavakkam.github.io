// Use the same movement, floor and interaction checks as the live campus.
// Each short walk starts from a clear spot. No physics state changes in transit.
import { launch, manualTime, url } from './browser.mjs';
import assert from 'node:assert/strict';

async function campus() {
  const { buildings } = await import('./world.js');
  const { resetPlayer, swapForm, canTransform } = await import('./player.js');
  const { rayColliders } = await import('./engine.js');
  const g = window.__game;
  const { P, cam } = g;
  const { PI, abs, atan2, hypot } = Math;
  const wait = (n) => g.step(n, 1 / 30, false);
  const key = (code, down = true) =>
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }),
    );
  function check(ok, what) {
    if (!ok) throw Error(what + ' as ' + P.form + ' at ' + P.pos.toArray().map((n) => n.toFixed(3)));
  }
  function place(form, x, z, y = 0, yaw = 0) {
    resetPlayer();
    if (form !== P.form) swapForm();
    P.pos.set(x, y, z);
    P.group.position.copy(P.pos);
    P.yaw = P.bearing = P.group.rotation.y = yaw;
    Object.assign(cam, { yaw: yaw - PI, pitch: 0.31, dist: 1.78, d: 1.78 });
    cam.tgt.copy(P.pos);
    wait(y > 0 ? 18 : 6);
  }
  function walk(form, x, z, dx, dz, y = 0, run = false) {
    place(form, x, z, y, atan2(dx, dz));
    check(hypot(x - P.pos.x, z - P.pos.z) < 0.065, 'Blocked approach');
    const d = hypot(dx, dz);
    const progress = () => ((P.pos.x - x) * dx + (P.pos.z - z) * dz) / d;
    key('KeyW');
    if (run) key('ShiftLeft');
    for (let i = 0; i < 32 + d * (run ? 20 : 60) && progress() < d; i++) wait(1);
    key('KeyW', false);
    if (run) key('ShiftLeft', false);
    return progress() >= d - 0.025;
  }
  const on = (y) => P.onGround && abs(P.pos.y - y) < 0.012;
  let doors = 0;
  const openings = new Map();
  for (const b of buildings) {
    if (!b.enter) continue;
    for (const d of b.doors) {
      if (!d.rat) openings.set([d.x, d.z].join(','), [d, b]);
    }
  }
  for (const form of ['cat', 'rat']) {
    for (const [{ x, z }, b] of openings.values()) {
      const eastWest = b.rects.some(([a, , c]) => x === a || x === c);
      for (const side of [1, -1]) {
        const dx = eastWest ? side : 0,
          dz = eastWest ? 0 : side;
        check(walk(form, x - 0.68 * dx, z - 0.68 * dz, dx * 1.31, dz * 1.31, 0, true), b.name + ' door');
        doors++;
      }
    }
    for (const direction of [1, -1]) {
      const through = walk(form, -6.7 - direction * 0.68, 30, direction * 1.31, 0);
      check(through === (form === 'rat'), 'Wrong clearance at the sunroom passage');
    }
    for (const run of [false, true]) {
      for (const [x, z, from, end, to] of [
        [-5.51, 10.45, 0, 13.56, 1.472],
        [-6.63, 13.46, 1.472, 16.63, 2.944],
        [8.87, 30.175, 0, 28.17, 0.707],
      ]) {
        check(walk(form, x, z, 0, end - z, from, run) && on(to), 'Climbing the stairs');
        check(walk(form, x, end, 0, z - end, to, run) && on(from), 'Descending the stairs');
      }
      check(walk(form, -0.62, 22, -1.85, 0, 0, run) && on(0.4), 'Climbing onto the deck');
      check(walk(form, -2.493, 22, 1.83, 0, 0.4, run) && on(0), 'Stepping off the deck');
    }
    check(walk(form, -4.9, 25.082, 0, -3.048) === (form === 'rat'), 'Opening beneath deck');
    check(walk(form, 18.73, 9.23, -1.104, 0) && on(0), 'Aumann desk');
    check(walk(form, 0.34, 29.63, -1.51, 0) && on(0), 'Bayes desk');
    check(walk(form, -21.32, 20.967, 0, -1.23) && on(0), 'Cantor desk');
    check(walk(form, 16.611, 4.634, 0, -2.57) && on(0), 'Registration desk');
    check(walk(form, 18.601, 35.426, 0, 3.5) === (form === 'rat'), 'Picnic benches');
    check(walk(form, 4.24, 0.924, 0, -1.6) === (form === 'rat'), 'Coffee table braces');
    place(form, 3.201, 17.068);
    check(g.near === 'Read the board', 'No board prompt');
    place(form, 1.58, 18.18);
    check(g.near !== 'Read the board', 'Read the board through the wall');
    place(form, -1.901, 13.944, 0.239);
    check(on(0), 'Invisible gazebo corner');
    place(form, -3.38, 13.795, 0.239);
    check(on(0.124), 'Missing gazebo rim');
  }
  for (const [x, z, dx, dz] of [
    [26.9, 8.824, 0, 1.19],
    [-11.99, 3.325, 0, -1.19],
    [-8.955, -1.6, -1.19, 0],
    [-6.535, 14.84, 1.19, 0],
  ])
    check(walk('rat', x, z, dx, dz) && on(0), 'Passing under a bench');
  check(!walk('rat', -2.49, 22, 1.94, 0), 'Climbed through the deck riser');
  place('rat', 26.9, 9.36);
  check(!canTransform(), 'Grew through a bench');
  place('rat', 17.917, 9.222);
  check(canTransform(), 'No room under desk drawers');
  place('rat', -5.51, 11.102, 0.28);
  check(on(0.184), 'Hovering above first stair');
  check(!walk('rat', -9.788, -12, 1.375, 0) && P.pos.x < -8.8, 'Invisible vent boundary');
  for (const [x, z, y] of [
    [-5.673, 21, 0.775],
    [26.9, 9.32, 0.309],
    [16.47, 40.69, 0.402],
    [18.497, 36.22, 0.36],
    [18.497, 36.652, 0.767],
    [-4.484, 32.374, 0.561],
    [-4.507, 32.839, 0],
    [6.348, -1.7, 1.68],
  ]) {
    place('cat', x, z, y + 0.211);
    check(on(y), 'Incorrect surface height, expected ' + y);
  }
  check(rayColliders(11.2, 0.173, 7.817, -1, 0, 0, 1.4) < 0.688, 'Missing leg of coffee table');
  for (const x of [-4.385, -4.504]) {
    place('cat', x, 43.388);
    key('KeyW');
    key('Space');
    key('Space', false);
    wait(28);
    key('KeyW', false);
    wait(17);
    check(P.pos.z > 43.73 && P.pos.y >= 0.56 && P.onGround, 'Roof prevented a jump onto the pod seat');
  }
  return doors;
}

// The photo is both high enough to read from the edge and low enough
// to get directly underneath. Only a position with a clear reach works.
async function sight({ form, x, z, yaw, what, label, enabled }) {
  const { resetPlayer, swapForm } = await import('./player.js');
  const { P, cam, continuation, step } = window.__game;
  resetPlayer();
  if (form !== P.form) swapForm();
  P.pos.set(x, 0, z);
  P.yaw = P.bearing = P.group.rotation.y = yaw;
  cam.tgt.copy(P.pos);
  step(16, 1 / 30, false);
  const lamp = continuation.active.run.sites.find((s) => s.at === what)?.obj?.glint;
  if (
    Math.hypot(P.pos.x - x, P.pos.z - z) > 0.03 ||
    (window.__game.near === label) !== enabled ||
    (what === 'cabinet' && lamp?.visible !== enabled)
  )
    throw Error('Unexpected access to ' + what + ' at ' + P.pos.toArray());
}

const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 840, height: 520 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await manualTime(page);
  await page.goto(url);
  await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  const doors = await page.evaluate(campus);
  const visit = async (scene, e, s) => {
    await page.goto(url + '?dev#windows/' + scene);
    await page.waitForFunction(
      ([e, s]) => {
        const r = window.__game?.continuation.active?.run;
        return r?.e === e && r.s === s;
      },
      [e, s],
      { timeout: 60000 },
    );
  };
  await visit('3/1', 2, 1);
  const photo = { what: 'cabinet', label: 'Turn the photograph over', yaw: -Math.PI / 2 };
  await page.evaluate(sight, { ...photo, form: 'rat', x: -20.551, z: 18.971, enabled: false });
  await page.evaluate(sight, { ...photo, form: 'cat', x: -20.571, z: 20.066, enabled: false });
  await page.evaluate(sight, { ...photo, form: 'cat', x: -20.504, z: 20.729, enabled: true });
  await visit('41/5@2', 40, 5);
  const kitchen = { what: 'counter', label: 'Talk to Gilly', yaw: Math.PI / 2, x: 2.755 };
  await page.evaluate(sight, { ...kitchen, form: 'rat', z: 39.627, enabled: false });
  await page.evaluate(sight, { ...kitchen, form: 'cat', z: 39.714, enabled: false });
  await page.evaluate(sight, { ...kitchen, form: 'cat', z: 38.005, enabled: true });
  await visit('57/8', 56, 8);
  await page.evaluate(sight, {
    what: 'deskUnder',
    label: 'Fish out the tooth',
    yaw: -2.762,
    form: 'rat',
    x: 16.784,
    z: 3.39,
    enabled: true,
  });
  assert.deepEqual(errors, []);
  console.log(
    doors +
      ' doorway crossings, both forms on stairs and furniture, the grille, board, pod and sight lines passed.',
  );
} finally {
  await browser.close();
}
