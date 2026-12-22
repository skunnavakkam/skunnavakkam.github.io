// The Hundred Steps, run against a disposable profile with GAME_URL set
// to a local checkout. Long dry walks are skipped. The mechanics below
// run against the real controller, area, collisions, prompts and save reader.
import { launch, manualTime, url } from './browser.mjs';
import { dawn } from './windows-tests.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

export async function startHill(p, focus = false) {
  await manualTime(p);
  await p.addInitScript(
    ({ dawn, focus }) => {
      const book = { phase: 5, focus: focus ? 'steps' : 'windows', routes: { windows: { episode: 41 } } };
      if (focus) book.routes.steps = { chapter: 0, away: true };
      localStorage.setItem('haven-cat.lights.v2', JSON.stringify({ ...dawn, edition: 4, book }));
    },
    { dawn, focus },
  );
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await p.evaluate(setup);
}
export async function setup() {
  const g = window.__game,
    { P, cam, continuation, dialog, step } = g;
  const { arrive } = await import('./annex-floor.js');
  const { annexFloor } = await import('./annex-space.js');
  const { stopWalk, walkTo, route } = await import('./paths.js');
  const { swapForm } = await import('./player.js');
  const { readThread, index, act } = await import('./steps-state.js');
  const { X } = await import('./steps-chart.js');
  const { scenes } = await import('./dev-steps.js');
  const { ropes, returns } = await import('./steps-rigging.js');
  const { sin, cos, hypot, atan2 } = Math;
  const log = [];
  const data = () => g.story.book.routes.steps;
  const id = () => data() && act(data());
  const p = () => [P.pos.x - X, P.pos.z, P.pos.y].map((x) => +x.toFixed(3));
  const where = () =>
    [
      id(),
      P.form,
      ...p(),
      g.near,
      dialog.options?.map((o) => o[0]).join('|'),
      annexFloor()?.b?.pull?.progress,
    ].join(' ');
  function ok(pass, why = 'failed') {
    if (!pass)
      throw Error(why + ' @ ' + where() + '\n' + JSON.stringify(data()) + '\n' + log.slice(-7).join('\n'));
  }
  const is = (k) => ok(id() === k, 'Expected ' + k);
  const tick = (n = 1, dt = 1 / 25) => step(n, dt, false);
  const key = (code, down = true) =>
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true, bubbles: true }),
    );
  const tap = (code) => {
    key(code);
    key(code, false);
    tick();
  };
  function chat() {
    for (let i = 0; dialog.open && !dialog.options; i++) {
      ok(i < 90, 'Too many lines');
      const line = dialog.lines[dialog.index][1];
      ok(typeof line === 'string' && line.trim().length, 'Blank line');
      tap('KeyE');
    }
    tick(3);
  }
  function pick(what) {
    const j = dialog.options?.findIndex((o) => o[0] === what);
    ok(j >= 0, 'Missing reply ' + what);
    tap('Digit' + (1 + j));
    chat();
  }
  function use(label, reply) {
    tick(3);
    log.push(where());
    ok(g.near && (!label || new RegExp(label, 'i').test(g.near)), 'Need prompt ' + label);
    tap('KeyE');
    chat();
    if (reply) pick(reply);
    ok(!dialog.open, 'Reply still open');
  }
  function pose(x, z, y, angle = 0, form = P.form) {
    ok(!dialog.open, 'Pose during dialogue');
    if (form !== P.form) swapForm();
    arrive({ clear: stopWalk, P }, x + X, z, angle, y);
    tick(8);
  }
  function at(key, form) {
    const [x, y, z, t, f] = scenes[index[key]].pose;
    pose(x - X, z, y, t, form ?? f);
  }
  function restore(state) {
    g.story.book.focus = 'steps';
    g.story.book.routes.steps = readThread(state);
    continuation.sync();
    tick(9);
  }
  function fixture(key, options = {}) {
    const scene = scenes[typeof key === 'string' ? index[key] : key];
    restore({ ...scene.data, ...options });
  }
  function face(theta) {
    cam.yaw = atan2(sin(theta - Math.PI), cos(theta - Math.PI));
    P.bearing = P.yaw = theta;
  }
  function drive(axis, dist, ops = {}) {
    const [x, z] = p(),
      a = sin(axis),
      b = cos(axis);
    face(axis);
    const displacement = () => (P.pos.x - X - x) * a + (P.pos.z - z) * b;
    key('KeyW');
    if (ops.run) key('ShiftLeft');
    if (ops.jump) tap('Space');
    let n = 0;
    while (!dialog.open && displacement() < dist && n++ < (ops.limit ?? 260)) {
      tick(1, 1 / 32);
    }
    key('KeyW', false);
    if (ops.run) key('ShiftLeft', false);
    if (ops.stop !== false) tick(ops.jump ? 27 : 8);
    return displacement();
  }
  function aim(x, z, opts = {}) {
    const [a, b] = p();
    return drive(atan2(x - a, z - b), hypot(x - a, z - b), opts);
  }
  function pull(name, signal = false) {
    const [x, z, , dx, dz, length] = ropes[name];
    use('line|blind|strain|cord|strap');
    ok(annexFloor().b.pull?.key === name, 'Grip ' + name);
    const n = length + 0.152 - ((P.pos.x - X - x) * dx + (P.pos.z - z) * dz);
    drive(atan2(dx, dz), n, { limit: 147 });
    if (returns[name]) {
      ok(annexFloor().b.pull?.turned, 'Line did not find the pulley');
      const [x, z, , u, v, len] = returns[name];
      drive(atan2(u, v), len + 0.142 - ((P.pos.x - X - x) * u + (P.pos.z - z) * v));
    }
    if (signal) {
      tick(21);
      tap('KeyF');
    }
    chat();
    ok(!annexFloor().b.pull, 'No release');
  }
  function walk(x, z, threshold = 0.61) {
    ok(walkTo(X + x, z), 'No route');
    let n = 0;
    while (route.points.length && n < 3200 && !dialog.open) {
      tick(3, 1 / 14);
      n += 3;
    }
    if (dialog.open) stopWalk();
    tick(6);
    ok(n < 3200, 'Timed out walking');
    ok(hypot(P.pos.x - X - x, P.pos.z - z) < threshold, 'Walk missed destination ' + [x, z]);
  }
  Object.assign(window, {
    hill: {
      g,
      data,
      id,
      p,
      ok,
      is,
      where,
      log,
      pose,
      at,
      fixture,
      restore,
      tick,
      key,
      tap,
      chat,
      pick,
      use,
      face,
      drive,
      aim,
      pull,
      walk,
      scenes,
      index,
      annexFloor,
      X,
    },
  });
}
export async function hook() {
  const { g, ok, pose, annexFloor, tick, use, is, log } = window.hill;
  const { continuation } = g;
  const routes = g.story.book.routes;
  delete routes.steps;
  g.story.book.focus = 'windows';
  function visit(mark) {
    routes.windows.episode = mark;
    continuation.sync();
    pose(27.65 - 1400, 14.32, 0, 1.5, 'cat');
  }
  visit(29);
  ok(!/squirrel/.test(g.near), 'Early invitation');
  visit(30);
  ok(/squirrel/.test(g.near), 'No invitation');
  use('squirrel', 'no');
  ok(!routes.steps && !annexFloor(), 'Refusing the trip');
  use('squirrel', 'yes');
  is('desk');
  ok(annexFloor()?.mapTitle === 'The Hundred Steps', 'Did not arrive');
  // Compare like for like. Advancing the main story also adds campus scenery.
  const n = g.colliders.length;
  continuation.active.goHome();
  tick(4);
  ok(!annexFloor() && g.P.pos.x < 32, 'Go home left a blank scene');
  use('Hundred Steps', 'yes');
  ok(annexFloor() && g.colliders.length === n, 'Area retained extra collisions');
  return log;
}
export function previews() {
  const { g, ok, fixture, data, p, scenes, annexFloor, tick, where, X } = window.hill;
  const n = g.colliders.length;
  const log = [];
  for (const [i, { pose, title }] of scenes.entries()) {
    fixture(i);
    const [x, z, y] = p();
    ok(
      Math.hypot(x + X - pose[0], z - pose[2], y - pose[1]) < 0.06 && pose[4] === g.P.form,
      'Missed saved scene ' + title,
    );
    ok(g.near, 'No interaction in ' + title);
    ok(g.colliders.length === n, 'Duplicated collisions');
    const map = annexFloor();
    ok(map?.b.nodes.get('red').visible === !data().broken, 'Missing red bridge');
    ok(map?.b.nodes.get('spar').visible === data().spar, 'Wrong causeway');
    log.push(where());
  }
  fixture(7);
  g.story.book.focus = 'windows';
  g.continuation.sync();
  tick(6);
  ok(!annexFloor() && g.P.pos.x < 32 && g.colliders.length < n, 'Did not unload the hillside');
  fixture(19);
  ok(g.colliders.length === n, 'Collision leak after reentry');
  return log.length;
}
export function campaign(alternate) {
  const {
    g,
    log,
    id,
    is,
    ok,
    p,
    data,
    pose,
    at,
    restore,
    tick,
    tap,
    chat,
    use,
    aim,
    drive,
    pull,
    walk,
    annexFloor,
  } = window.hill;
  const A = !!alternate,
    pi = Math.PI;
  const initial = g.story.wallet.cash;
  const previous = log.length;
  const waitFor = (fn, message, limit = 375) => {
    let n = 0;
    while (!fn() && n++ < limit && !g.dialog.open) tick(4, 1 / 13);
    chat();
    ok(fn(), message);
  };
  const waitPrompt = (label) => waitFor(() => g.near && new RegExp(label, 'i').test(g.near), 'Awaited ' + label);
  const turn = () => {
    const before = g.P.form;
    tap('KeyT');
    tick(31);
    ok(g.P.form !== before, 'Could not transform');
  };
  const door = (n) => annexFloor().b.nodes.get(n).visible;
  restore({ away: true });
  at('desk');
  use('Anvil');
  is('awning');
  pose(-1.1, 39.074, 0.24, pi, 'cat');
  use('grate');
  at('awning', A ? 'cat' : 'rat');
  if (A) {
    use('Oat');
    is('awning');
    tap('KeyF');
  }
  use('Oat');
  is('sling');
  if (!A) turn();
  use('sling');
  ok(data().load, 'No passenger');
  if (A) {
    turn();
    ok(!data().load && data().drop, 'Passenger did not land safely');
    turn();
    use('sling');
  }
  drive(-pi / 2, 4.575);
  ok(data().load && g.P.pos.y < 1.09, 'Awning descent');
  at('desk');
  use('Anvil');
  is('first');
  at('first');
  use('patch|place', A ? 'watch' : 'apron');
  is('wash');
  ok(data().lookout === A, 'Wrong patch');
  pose(-17.267, 31.101, 3.24, -pi / 2, 'cat');
  turn();
  drive(-pi / 2, 1.699);
  ok(p()[0] < -18.51, 'Laundry hatch');
  at('wash');
  use('Dovetail');
  is('bolt');
  at('bolt', 'rat');
  use('brake');
  if (A) {
    ok(!data().brake, 'No weight required');
    turn();
    tap('KeyF');
    chat();
  } else {
    if (!data().brake) {
      waitFor(() => !data().moving.oat, 'Oat could not reach the pedal');
      use('brake');
    }
    turn();
  }
  ok(data().brake, 'Brake did not lock');
  pose(-20.43, 35.19, 3.326, pi);
  use('cord');
  use('let go');
  is('bolt');
  pull('wash');
  is('cloth');
  at('cloth');
  waitPrompt('strip');
  use('strip', A ? 'view' : 'span');
  is('ivy');
  ok(data().canvas === A, 'Oilcloth misallocated');
  at('ivy');
  use('family');
  is('porch');
  pose(9.112, 37.201, 3.24, pi, 'rat');
  drive(pi, 0.949);
  ok(p()[1] < 36.5, 'Could not go under Ivy Cottage');
  use('nose');
  for (const [x, z] of [
    [8.82, 37.151],
    [7.931, 37.08],
    [6.88, 37.07],
    [6.689, 36.174],
  ]) {
    aim(x, z);
    tick(19);
    if (g.dialog.open) {
      chat();
      break;
    }
  }
  is('view');
  at('view');
  use('pigeon');
  is('shade');
  if (A) {
    at('shade');
    pull('curtain');
  } else {
    for (const x of [16.933, 20.378]) {
      pose(x, 27.21, 6.24, pi, 'rat');
      drive(pi, 0.857);
      use('clip');
    }
  }
  is('span');
  ok(data().curtain, 'Window still uncovered');
  at('span', 'rat');
  use('rail');
  ok(!data().tested, 'Rat weighed as cat');
  turn();
  use('rail');
  at('banks');
  waitPrompt('report');
  use('report');
  is('banks');
  use('plan', A ? 'cross' : 'local');
  is('trail');
  ok(data().exchange === A, 'Wrong bank');
  at('trail');
  use('family');
  ok(data().trail, 'Family did not set out');
  if (A) {
    walk(3.746, 23.859);
    walk(-3.746, 23.859);
    waitFor(() => data().wait, 'The crossing did not hold');
    restore(data());
    ok(data().wait, 'Restoring a file lost the waiting party');
    tap('KeyF');
    ok(data().passed && !data().wait, 'No reply to the cat on the west bank');
  }
  walk(A ? -18.114 : 11.453, A ? 13.144 : 13.674, 2.56);
  waitFor(() => id() === 'cut', 'Could not deliver Tiller');
  if (A) at('cut');
  else pose(11.096, 13.409, 9.326, 0.599);
  waitPrompt('Tiller');
  use('Tiller');
  is('sweep');
  ok(!door('red') && door('wreck'), 'No bridge failure');
  pose(3.083, 18.576, 6.24, -pi / 2, 'cat');
  aim(2.23, 18.575);
  drive(0, 3.101);
  ok(g.P.pos.y < 4.79 && !g.P.swimming, 'Did not descend the rescue steps');
  use(A ? 'Tansy' : 'Knox');
  drive(pi, 3.099);
  aim(3.09, 18.59);
  ok(data().load && g.P.pos.y >= 6.19, 'Could not carry the castaway up the stairs');
  walk(11.45, 13.71);
  use('rug');
  is('ridge');
  if (A) {
    pose(3.012, 1.414, 12.24, -pi / 2, 'rat');
    drive(-pi / 2, 1.11);
    use('east bolt');
    ok(!door('east') && door('west'), 'Premature release');
    aim(-2.074, 1.548);
    use('west bolt');
    ok(!door('west'), 'Incomplete passage');
  } else {
    pose(3.166, 14.061, 9.24, pi / 2);
    pull('right');
    ok(door('spar'), 'No replacement crossing');
  }
  is('count');
  at('count');
  waitPrompt('arrivals');
  use('arrivals');
  is('twine');
  at('twine');
  use('workbench');
  pose(-17.541, 13.947, 9.326, 2.678);
  waitPrompt('stitching');
  use('stitching');
  is('loft');
  at('loft');
  use('hem');
  is('below');
  pose(-3.194, 33.154, 3.24, pi / 2, 'rat');
  aim(-2.259, 33.164);
  aim(-2.253, 36.092);
  ok(!g.P.swimming && g.P.pos.y < 1.814, 'Missed the west stream steps');
  tap('KeyF');
  chat();
  drive(-pi / 2, 1.784);
  ok(p()[0] < -3.52, 'Could not pass through the shutter');
  at('below');
  use('introduce');
  is('compact');
  use('offer', A ? 'seal' : 'blind');
  is('warrant');
  at('warrant');
  use('three places');
  pose(-18.133, 11.452, 9.326, pi);
  use('pegs');
  is('open');
  if (A) at('open');
  else pose(-5.079, 34.181, 1.524, -2.984);
  use('door');
  ok(data().ally, 'Did not engage brake');
  if (A) pose(-3.513, 36.123, 1.524, -pi / 2);
  else pose(-6.037, 34.761, 1.524, pi);
  pull(A ? 'creek' : 'street', true);
  is('pass');
  ok(door('screen') !== A && door('valley') === A, 'Wrong door');
  at('pass');
  use('Doe');
  ok(data().load, 'No little passenger');
  if (A) {
    aim(-4.53, 36.096);
    aim(-2.253, 36.103);
    aim(-2.263, 33.121);
    aim(-3.514, 33.112);
    ok(data().load && g.P.pos.y >= 3.212, 'Could not exit the creek');
    walk(-20.882, 33.791);
  } else {
    aim(-7.36, 34.84);
    aim(-7.317, 38.59);
    ok(data().load && g.P.pos.y < 0.28, 'Could not exit to street');
    walk(-12.393, 46.014);
  }
  use('Dime');
  is('post');
  if (A) at('post');
  else pose(-7.086, 34.692, 1.524, -1.047);
  use('volunteer');
  if (A) {
    pose(-5.653, 32.586, 1.524, 0);
    pull('spare');
  } else {
    pose(-7.106, 38.436, 0.24, pi, 'rat');
    use('splice');
  }
  is('daylight');
  ok(data().retired === A, 'Wrong catch');
  if (A) at('daylight');
  else pose(11.332, 13.625, 9.326, -2.561);
  waitPrompt('check|count');
  use('check|count', A ? 'watch' : 'return');
  is('done');
  ok(data().complete && g.continuation.indoor === A, 'Final return');
  if (A) {
    ok(!g.continuation.active.info().tasks.length, 'Tasks after completion');
    pose(-10.597, 45.936, 0.24, 0.133, 'cat');
    use('Lighthaven', 'home');
    ok(!annexFloor(), 'Did not leave the hill');
  }
  const earned = g.story.wallet.cash - initial;
  ok(earned === 32, 'Wrong payout ' + earned);
  return { earned, actions: log.length - previous, final: g.story.book.focus };
}

export function jumps() {
  const { pose, g, p, drive, fixture, aim, ok } = window.hill;
  const half = Math.PI / 2;
  fixture('awning');
  pose(5.211, 39.486, 0.24, half, 'cat');
  for (const [x, h] of [
    [6.04, 0.826],
    [6.98, 1.358],
    [7.821, 1.948],
    [8.792, 2.425],
  ]) {
    drive(half, x - p()[0], { jump: true, limit: 39 });
    ok(g.P.onGround && Math.abs(g.P.pos.y - h) < 0.012, 'Garage jump');
  }
  aim(10.044, 39.411);
  ok(g.near?.includes('Oat'), 'Arrived out of reach');
  drive(Math.PI, 1.921, { jump: true, limit: 67 });
  ok(g.P.onGround && Math.abs(g.P.pos.y - 3.24) < 0.01, 'Awning exit');
  fixture('loft');
  pose(17.217, 3.458, 12.326, -half, 'cat');
  for (const [x, z, y] of [
    [15.836, 3.531, 12.874],
    [15.842, 2.305, 13.388],
    [15.842, 0.983, 13.918],
    [15.842, -0.302, 14.457],
    [17.03, -0.321, 14.701],
  ]) {
    aim(x, z, { jump: true, limit: 50 });
    ok(g.P.onGround && Math.abs(g.P.pos.y - y) < 0.015, 'Loft jump');
  }
  aim(19.219, -0.677);
  ok(g.near?.includes('hem'), 'Could not reach the drying rack');
  return 10;
}
export async function water() {
  const { pose, g, fixture, tap, tick, ok, face } = window.hill;
  const { ledge, waterline } = await import('./steps-stone.js');
  let n = 0;
  for (const high of [false, true]) {
    fixture(high ? 'sweep' : 'sling');
    for (const form of ['cat', 'rat'])
      for (let i = 1; i <= 4; i++) {
        const { x, z, start } = ledge(i);
        const a = (Math.sign(x) * Math.PI) / 2;
        pose(x - Math.sign(x) * 0.804, z, waterline(z, high), a, form);
        tick(20);
        ok(g.P.swimming, 'Glen water missing');
        face(a);
        tap('Space');
        tick(25);
        ok(
          g.P.onGround && !g.P.swimming && Math.abs(g.P.pos.y - start) < 0.015,
          'Did not recover from channel ' + i,
        );
        n++;
      }
  }
  return n;
}
export function discoveries() {
  const { g, p, data, pose, restore, fixture, use, at, tick, drive, ok, is, annexFloor } = window.hill;
  const pi = Math.PI;
  fixture('desk');
  pose(-4.311, 33.211, 1.524, pi / 2, 'rat');
  use('strips');
  ok(data().snug, 'Lost early discovery');
  fixture('twine', { snug: true, traces: 0 });
  pose(-17.284, 13.987, 9.326, pi, 'cat');
  use('stitch');
  is('loft');
  pose(-4.311, 33.211, 1.524, pi / 2, 'rat');
  use('wraps');
  is('below');
  fixture('twine', { traces: 0 });
  pose(12.242, 36.407, 3.557, pi, 'cat');
  ok(!g.near, 'Ribbon appeared through the porch');
  pose(12.242, 36.392, 3.24, pi, 'rat');
  use('thread');
  pose(-17.451, 11.596, 9.326, pi, 'cat');
  use('binding');
  ok(data().traces === 10, 'Alternative trail');
  fixture('bolt', { brake: true });
  pose(-20.43, 35.19, 3.326, pi, 'cat');
  use('cord');
  drive(pi / 2, 1.043);
  ok(!annexFloor().b.pull, 'Sideways pull released the pin');
  is('bolt');
  fixture('wash');
  pose(-21.142, 36.326, 3.24, pi, 'cat');
  drive(pi, 0.963, { limit: 51 });
  ok(g.P.pos.z > 35.993, 'Cat went through the laundry door');
  fixture('ridge', { canvas: true });
  pose(3.088, 1.417, 12.24, -pi / 2, 'cat');
  drive(-pi / 2, 1.11, { limit: 63 });
  ok(!g.near && p()[0] > 2.535, 'Cat could reach a gate catch from outside');
  fixture('porch');
  at('shade');
  ok(!g.near, 'Blind offered too early');
  fixture('sling');
  use('sling');
  const held = structuredClone(data());
  restore(held);
  ok(data().load, 'Save lost the passenger');
  g.continuation.active.goHome();
  tick(4);
  ok(!annexFloor() && !data().load && data().drop, 'Passenger teleported home');
  restore({ ...data(), away: true });
  at('sling');
  use('sling');
  ok(data().load, 'Passenger could not be collected again');
  drive(0, 1.811);
  tick(32);
  ok(!data().load && data().drop?.[2] > 2.37, 'Falling lost the last dry landing');
  restore(data());
  pose(...data().drop, 'cat');
  use('sling');
  fixture('ridge', { canvas: false });
  pose(-3.166, 14.061, 9.24, -pi / 2, 'cat');
  window.hill.pull('left');
  is('count');
  ok(data().spar, 'West bank handle');
  pose(-2.039, 1.525, 12.24, 0.229, 'rat');
  use('west bolt');
  is('count');
  // Player-led discovery outside the journal stays a local act.
  pose(2.055, 1.523, 12.24, 1.11, 'rat');
  use('east bolt');
  is('count');
  ok(data().west && data().east && data().spar, 'Second crossing');
  fixture('porch');
  use('nose');
  tick(6);
  const before = data().moving.joey;
  restore(data());
  ok(before && data().moving.joey[0] === before[0], 'Joey moved between files');
}
// The older stone arch is a longer route, and a party that goes there
// should get through without being called from the bank of the red one.
export function detour() {
  const { g, fixture, use, walk, tick, data, ok, chat, is } = window.hill;
  fixture('trail', { exchange: true });
  use('family');
  for (const [x, z] of [
    [4.337, 29.627],
    [-4.031, 29.561],
    [-20.854, 28.887],
    [-20.937, 20.618],
    [-7.223, 18.634],
    [-7.211, 10.94],
    [-18.113, 13.589],
  ]) {
    walk(x, z, 2.585);
    for (let i = 0; i < 72 && data().moving.tiller && !data().wait && !g.dialog.open; i++) {
      const [tx, tz] = data().moving.tiller;
      if (Math.hypot(tx - x, tz - z) < 1.484) break;
      tick(4, 1 / 15);
    }
    ok(!data().wait, 'Forced diversion');
    if (g.dialog.open) break;
  }
  chat();
  is('cut');
}
export async function testHill() {
  const browser = await launch();
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 754, height: 449 } });
    p.on('pageerror', (e) => errors.push(e.stack ?? String(e)));
    await startHill(p);
    await p.evaluate(hook);
    assert.equal(await p.evaluate(previews), 28);
    assert.equal(await p.evaluate(jumps), 10);
    assert.equal(await p.evaluate(water), 16);
    await p.evaluate(discoveries);
    await p.evaluate(detour);
    for (const branch of [false, true]) {
      const report = await p.evaluate(campaign, branch);
      assert.ok(report.actions >= 40);
      assert.equal(report.earned, 32);
      assert.equal(report.final, 'windows');
    }
    assert.deepEqual(errors, []);
    console.log('The Hundred Steps passed both routes, saves, 28 scenes, 10 jumps and 16 river exits.');
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await testHill();
